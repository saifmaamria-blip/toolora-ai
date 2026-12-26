import { PDFDocument, PageSizes } from "pdf-lib";
import JSZip from "jszip";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Bundle worker via Vite URL import so PDF rendering works offline and in production with zero CDN dependency
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function getPdfPageCount(file: File): Promise<number> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

function pdfBytesToBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: "application/pdf" });
}

export async function mergePdfFiles(files: File[]): Promise<Blob> {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const indices = doc.getPageIndices();
    const copied = await merged.copyPages(doc, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
  }
  const saved = await merged.save({ useObjectStreams: true });
  return pdfBytesToBlob(saved);
}

export function parsePageRanges(input: string, maxPages: number): number[][] {
  const parts = input
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const groups: number[][] = [];

  for (const part of parts) {
    if (part.includes("-")) {
      const [startRaw, endRaw] = part.split("-").map((x) => Number.parseInt(x.trim(), 10));
      if (!Number.isFinite(startRaw) || !Number.isFinite(endRaw)) {
        throw new Error(`Invalid page range: "${part}"`);
      }
      const start = Math.max(1, Math.min(maxPages, startRaw));
      const end = Math.max(1, Math.min(maxPages, endRaw));
      const range: number[] = [];
      if (start <= end) {
        for (let i = start; i <= end; i++) range.push(i - 1);
      } else {
        for (let i = start; i >= end; i--) range.push(i - 1);
      }
      groups.push(range);
    } else {
      const num = Number.parseInt(part, 10);
      if (!Number.isFinite(num) || num < 1 || num > maxPages) {
        throw new Error(`Page "${part}" is out of range (1–${maxPages}).`);
      }
      groups.push([num - 1]);
    }
  }
  if (groups.length === 0) {
    throw new Error("Enter at least one valid page or range.");
  }
  return groups;
}

export function parsePageSelection(input: string, maxPages: number): number[] {
  const groups = parsePageRanges(input, maxPages);
  const seen = new Set<number>();
  for (const group of groups) {
    for (const idx of group) seen.add(idx);
  }
  return Array.from(seen).sort((a, b) => a - b);
}

export interface SplitPdfOutput {
  filename: string;
  blob: Blob;
  pageLabel: string;
}

export async function splitPdfByGroups(file: File, groups: number[][]): Promise<SplitPdfOutput[]> {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const baseName = file.name.replace(/\.pdf$/i, "");
  const outputs: SplitPdfOutput[] = [];

  for (let i = 0; i < groups.length; i++) {
    const indices = groups[i];
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    for (const p of copied) out.addPage(p);
    const saved = await out.save({ useObjectStreams: true });
    const first = indices[0] + 1;
    const last = indices[indices.length - 1] + 1;
    const pageLabel = indices.length === 1 ? `Page ${first}` : `Pages ${first}-${last}`;
    outputs.push({
      filename: `${baseName}_part${i + 1}_${first === last ? first : `${first}-${last}`}.pdf`,
      blob: pdfBytesToBlob(saved),
      pageLabel,
    });
  }
  return outputs;
}

export async function zipPdfOutputs(outputs: SplitPdfOutput[]): Promise<Blob> {
  const zip = new JSZip();
  for (const item of outputs) {
    zip.file(item.filename, item.blob);
  }
  return await zip.generateAsync({ type: "blob" });
}

export async function extractPdfPages(file: File, zeroBasedIndices: number[]): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const valid = zeroBasedIndices.filter((i) => i >= 0 && i < src.getPageCount());
  if (valid.length === 0) throw new Error("Select at least one page to extract.");
  const copied = await out.copyPages(src, valid);
  for (const p of copied) out.addPage(p);
  const saved = await out.save({ useObjectStreams: true });
  return pdfBytesToBlob(saved);
}

export type CompressionMode = "lossless" | "balanced" | "strong";

export async function compressPdfFile(
  file: File,
  mode: CompressionMode,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();

  if (mode === "lossless") {
    onProgress?.(40);
    const doc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    doc.setProducer("Toolora AI");
    doc.setCreator("Toolora AI");
    onProgress?.(85);
    const saved = await doc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50,
    });
    onProgress?.(100);
    return pdfBytesToBlob(saved);
  }

  // Raster compression using pdfjs-dist -> JPEG -> pdf-lib
  const scale = mode === "strong" ? 1.05 : 1.45;
  const quality = mode === "strong" ? 0.5 : 0.72;

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
  const pdf = await loadingTask.promise;
  const outDoc = await PDFDocument.create();
  const total = pdf.numPages;

  try {
    for (let pageNum = 1; pageNum <= total; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const originalViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(renderViewport.width));
      canvas.height = Math.max(1, Math.floor(renderViewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable for PDF compression.");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

      const jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
      canvas.width = 0;
      canvas.height = 0;
      const jpegBytes = await fetch(jpegDataUrl).then((r) => r.arrayBuffer());
      const embedded = await outDoc.embedJpg(jpegBytes);

      const outPage = outDoc.addPage([originalViewport.width, originalViewport.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: originalViewport.width,
        height: originalViewport.height,
      });

      onProgress?.(Math.round((pageNum / total) * 100));
    }
  } finally {
    await loadingTask.destroy();
  }

  const saved = await outDoc.save({ useObjectStreams: true });
  return pdfBytesToBlob(saved);
}

export interface PdfThumbnail {
  pageNumber: number;
  dataUrl: string;
}

export async function renderPdfThumbnails(
  file: File,
  maxPreviewPages = 24
): Promise<{ totalPages: number; thumbnails: PdfThumbnail[] }> {
  const bytes = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const count = Math.min(totalPages, maxPreviewPages);
  const thumbnails: PdfThumbnail[] = [];

  try {
    for (let i = 1; i <= count; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 0.35 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      thumbnails.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL("image/jpeg", 0.75),
      });
      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    await loadingTask.destroy();
  }

  return { totalPages, thumbnails };
}

export type PageSizeOption = "a4" | "letter" | "fit";
export type OrientationOption = "portrait" | "landscape";

async function imageFileToPngOrJpgBytes(file: File): Promise<{ bytes: Uint8Array; isPng: boolean }> {
  if (file.type === "image/jpeg") {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isPng: false };
  }
  if (file.type === "image/png") {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isPng: true };
  }
  // Normalize WEBP or other browser-decodable formats to PNG via Canvas
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode image ${file.name}`));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Image conversion failed"))), "image/png");
    });
    return { bytes: new Uint8Array(await blob.arrayBuffer()), isPng: true };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function imagesToPdf(
  files: File[],
  pageSize: PageSizeOption,
  orientation: OrientationOption,
  marginPt: number
): Promise<Blob> {
  const doc = await PDFDocument.create();

  for (const file of files) {
    const { bytes, isPng } = await imageFileToPngOrJpgBytes(file);
    const embedded = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    const imgDims = embedded.scale(1);

    if (pageSize === "fit") {
      const page = doc.addPage([imgDims.width + marginPt * 2, imgDims.height + marginPt * 2]);
      page.drawImage(embedded, {
        x: marginPt,
        y: marginPt,
        width: imgDims.width,
        height: imgDims.height,
      });
    } else {
      const base = pageSize === "letter" ? PageSizes.Letter : PageSizes.A4;
      const [pw, ph] = orientation === "landscape" ? [base[1], base[0]] : [base[0], base[1]];
      const page = doc.addPage([pw, ph]);
      const availW = Math.max(10, pw - marginPt * 2);
      const availH = Math.max(10, ph - marginPt * 2);
      const ratio = Math.min(availW / imgDims.width, availH / imgDims.height);
      const drawW = imgDims.width * ratio;
      const drawH = imgDims.height * ratio;
      page.drawImage(embedded, {
        x: (pw - drawW) / 2,
        y: (ph - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  const saved = await doc.save({ useObjectStreams: true });
  return pdfBytesToBlob(saved);
}
