export type ExportImageFormat = "image/jpeg" | "image/png" | "image/webp";

export const MAX_IMAGE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB client safety cap
export const MAX_IMAGE_DIMENSION = 10000;
export const MAX_IMAGE_PIXELS = 40_000_000; // 40 MP canvas memory safety cap

export interface LoadedImageInfo {
  width: number;
  height: number;
  element: HTMLImageElement;
  objectUrl: string;
}

export interface ProcessedImageResult {
  blob: Blob;
  url: string;
  filename: string;
  width: number;
  height: number;
  originalSize: number;
  newSize: number;
}

export function getExtensionFromMime(mime: ExportImageFormat): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

// Preserves Arabic, French, and general Unicode characters while stripping filesystem-unsafe characters.
export function sanitizeImageBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^./\\]+$/, "");
  const cleaned = withoutExt
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_")
    .replace(/^\.+/, "")
    .trim();
  return cleaned || "image";
}

export function replaceFileExtension(name: string, ext: string): string {
  const base = sanitizeImageBaseName(name);
  const safeExt = ext.replace(/^[.]+/, "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "");
  return `${base}.${safeExt}`;
}

function validateCanvasDimensions(width: number, height: number): void {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1 ||
    width > MAX_IMAGE_DIMENSION ||
    height > MAX_IMAGE_DIMENSION
  ) {
    throw new Error(`Image dimensions must be between 1 and ${MAX_IMAGE_DIMENSION} pixels.`);
  }
  if (width * height > MAX_IMAGE_PIXELS) {
    throw new Error("Image resolution exceeds the safe browser memory limit (40 megapixels).");
  }
}

export function loadImageFile(file: File): Promise<LoadedImageInfo> {
  if (file.size === 0) {
    return Promise.reject(new Error(`Selected file is empty: ${file.name}`));
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return Promise.reject(new Error(`File exceeds the 25 MB browser processing limit: ${file.name}`));
  }
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth < 1 || img.naturalHeight < 1) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(`Unable to read image dimensions: ${file.name}`));
        return;
      }
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        element: img,
        objectUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to decode image: ${file.name}. Ensure it is a valid PNG, JPG, or WEBP file.`));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: ExportImageFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Failed to export processed image."));
        else resolve(blob);
      },
      mime,
      mime === "image/png" ? undefined : quality
    );
  });
}

export async function compressImageFile(
  file: File,
  format: ExportImageFormat,
  quality: number,
  bgFill = "#ffffff"
): Promise<ProcessedImageResult> {
  const info = await loadImageFile(file);
  try {
    validateCanvasDimensions(info.width, info.height);
    const canvas = document.createElement("canvas");
    canvas.width = info.width;
    canvas.height = info.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (format === "image/jpeg") {
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(info.element, 0, 0);
    const blob = await canvasToBlob(canvas, format, quality);
    const ext = getExtensionFromMime(format);
    return {
      blob,
      url: URL.createObjectURL(blob),
      filename: replaceFileExtension(file.name, `compressed.${ext}`),
      width: info.width,
      height: info.height,
      originalSize: file.size,
      newSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(info.objectUrl);
  }
}

export async function resizeImageFile(
  file: File,
  targetWidth: number,
  targetHeight: number,
  format: ExportImageFormat,
  quality: number
): Promise<ProcessedImageResult> {
  const info = await loadImageFile(file);
  try {
    const w = Math.max(1, Math.min(MAX_IMAGE_DIMENSION, Math.round(targetWidth)));
    const h = Math.max(1, Math.min(MAX_IMAGE_DIMENSION, Math.round(targetHeight)));
    validateCanvasDimensions(w, h);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(info.element, 0, 0, w, h);
    const blob = await canvasToBlob(canvas, format, quality);
    const ext = getExtensionFromMime(format);
    return {
      blob,
      url: URL.createObjectURL(blob),
      filename: replaceFileExtension(file.name, `${w}x${h}.${ext}`),
      width: w,
      height: h,
      originalSize: file.size,
      newSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(info.objectUrl);
  }
}

export async function convertImageFile(
  file: File,
  targetFormat: ExportImageFormat,
  quality: number,
  bgColor = "#ffffff"
): Promise<ProcessedImageResult> {
  const info = await loadImageFile(file);
  try {
    validateCanvasDimensions(info.width, info.height);
    const canvas = document.createElement("canvas");
    canvas.width = info.width;
    canvas.height = info.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (targetFormat === "image/jpeg") {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(info.element, 0, 0);
    const blob = await canvasToBlob(canvas, targetFormat, quality);
    const ext = getExtensionFromMime(targetFormat);
    return {
      blob,
      url: URL.createObjectURL(blob),
      filename: replaceFileExtension(file.name, ext),
      width: info.width,
      height: info.height,
      originalSize: file.size,
      newSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(info.objectUrl);
  }
}

export interface CropRectPercent {
  x: number; // 0..100
  y: number; // 0..100
  width: number; // 1..100
  height: number; // 1..100
}

export async function cropImageFile(
  file: File,
  crop: CropRectPercent,
  format: ExportImageFormat,
  quality = 0.92
): Promise<ProcessedImageResult> {
  const info = await loadImageFile(file);
  try {
    const sx = Math.max(0, Math.min(info.width - 1, Math.round((crop.x / 100) * info.width)));
    const sy = Math.max(0, Math.min(info.height - 1, Math.round((crop.y / 100) * info.height)));
    const sw = Math.max(1, Math.min(info.width - sx, Math.round((crop.width / 100) * info.width)));
    const sh = Math.max(1, Math.min(info.height - sy, Math.round((crop.height / 100) * info.height)));
    validateCanvasDimensions(sw, sh);

    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sw, sh);
    }
    ctx.drawImage(info.element, sx, sy, sw, sh, 0, 0, sw, sh);
    const blob = await canvasToBlob(canvas, format, quality);
    const ext = getExtensionFromMime(format);
    return {
      blob,
      url: URL.createObjectURL(blob),
      filename: replaceFileExtension(file.name, `cropped.${ext}`),
      width: sw,
      height: sh,
      originalSize: file.size,
      newSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(info.objectUrl);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      if (comma === -1) reject(new Error("Could not encode image file."));
      else resolve({ base64: result.slice(comma + 1), mimeType: file.type || "image/png" });
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}
