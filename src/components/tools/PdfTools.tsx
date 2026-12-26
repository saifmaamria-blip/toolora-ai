import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Download, FileText, Trash2, Upload } from "lucide-react";
import {
  compressPdfFile,
  extractPdfPages,
  getPdfPageCount,
  imagesToPdf,
  mergePdfFiles,
  parsePageRanges,
  parsePageSelection,
  renderPdfThumbnails,
  splitPdfByGroups,
  zipPdfOutputs,
  type CompressionMode,
  type OrientationOption,
  type PageSizeOption,
  type PdfThumbnail,
  type SplitPdfOutput,
} from "../../lib/pdfUtils";
import { triggerBlobDownload } from "../../lib/imageUtils";
import { formatBytes } from "../../lib/textUtils";
import { useLanguage } from "../../contexts/LanguageContext";
import { useAuth } from "../../contexts/AuthContext";

function PdfDropzone({
  multiple,
  accept = "application/pdf,.pdf",
  onFiles,
  label,
  sublabel = "PDF",
}: {
  multiple: boolean;
  accept?: string;
  onFiles: (files: File[]) => void;
  label: string;
  sublabel?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handle = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`rounded-xl border border-dashed p-8 text-center cursor-pointer transition-colors ${
        dragging
          ? "border-[#8B5CF6] bg-[#7C3AED]/10"
          : "border-[#2A3550] bg-[#0B0F1A] hover:border-[#7C3AED]/70"
      }`}
    >
      <Upload className="w-7 h-7 text-[#A78BFA] mx-auto mb-3" />
      <p className="text-sm font-medium text-white">{label}</p>
      <p className="text-xs text-[#64748B] mt-1">{sublabel}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function MergePdfTool() {
  const { t, lang } = useLanguage();
  const { batchLimit, recordHistory } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  const addFiles = (incoming: File[]) => {
    setError(null);
    const pdfs = incoming.filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (pdfs.length === 0) {
      setError("Please select valid PDF files.");
      return;
    }
    const merged = [...files, ...pdfs];
    if (merged.length > batchLimit) {
      setError(`${t.common.batchLimitReached} (${batchLimit}).`);
      setFiles(merged.slice(0, batchLimit));
    } else {
      setFiles(merged);
    }
    setOutputBlob(null);
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
    setOutputBlob(null);
  };

  const runMerge = async () => {
    if (files.length < 2) {
      setError("Add at least 2 PDF files to merge.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const blob = await mergePdfFiles(files);
      setOutputBlob(blob);
      void recordHistory({
        toolSlug: "merge-pdf",
        category: "pdf",
        summary: `Merged ${files.length} PDF files`,
        fileCount: files.length,
        sizeBytes: blob.size,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to merge PDFs.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PdfDropzone multiple onFiles={addFiles} label={t.common.dropHint} />
      {error && <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">{error}</p>}

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="divide-y divide-[#1E263B] rounded-xl border border-[#1E263B] bg-[#0B0F1A]">
            {files.map((f, idx) => (
              <div key={`${f.name}-${idx}`} className="p-3.5 flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-[#64748B] tabular-nums">{formatBytes(f.size)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={t.common.moveUp}
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    className="p-1.5 rounded hover:bg-[#1E263B] text-[#94A3B8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.common.moveDown}
                    disabled={idx === files.length - 1}
                    onClick={() => move(idx, 1)}
                    className="p-1.5 rounded hover:bg-[#1E263B] text-[#94A3B8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.common.remove}
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded hover:bg-rose-500/10 text-[#94A3B8] hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#94A3B8]">{files.length} / {batchLimit} PDFs selected</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFiles([]);
                  setOutputBlob(null);
                  setError(null);
                }}
                className="px-4 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
              >
                {t.common.clearFiles}
              </button>
              <button
                type="button"
                disabled={busy || files.length < 2}
                onClick={runMerge}
                className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
              >
                {busy ? t.common.processing : lang === "ar" ? "دمج ملفات PDF" : lang === "fr" ? "Fusionner PDF" : "Merge PDF"}
              </button>
            </div>
          </div>
        </div>
      )}

      {outputBlob && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white">toolora-merged.pdf</p>
            <p className="text-xs text-[#94A3B8] tabular-nums">{formatBytes(outputBlob.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(outputBlob, "toolora-merged.pdf")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.download}
          </button>
        </div>
      )}
    </div>
  );
}

export function SplitPdfTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<"ranges" | "every">("ranges");
  const [ranges, setRanges] = useState("1-1");
  const [everyN, setEveryN] = useState(1);
  const [outputs, setOutputs] = useState<SplitPdfOutput[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectFile = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    setOutputs([]);
    try {
      const count = await getPdfPageCount(f);
      setFile(f);
      setPageCount(count);
      setRanges(count > 1 ? `1-${Math.ceil(count / 2)}, ${Math.ceil(count / 2) + 1}-${count}` : "1");
    } catch {
      setError("Could not read this PDF file. Please ensure it is a valid PDF.");
    }
  };

  const runSplit = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      let groups: number[][] = [];
      if (mode === "ranges") {
        groups = parsePageRanges(ranges, pageCount);
      } else {
        const step = Math.max(1, Math.min(pageCount, everyN));
        for (let i = 0; i < pageCount; i += step) {
          const g: number[] = [];
          for (let j = i; j < Math.min(pageCount, i + step); j++) g.push(j);
          groups.push(g);
        }
      }
      const out = await splitPdfByGroups(file, groups);
      setOutputs(out);
      void recordHistory({
        toolSlug: "split-pdf",
        category: "pdf",
        summary: `Split PDF into ${out.length} parts`,
        fileCount: out.length,
        sizeBytes: out.reduce((a, b) => a + b.blob.size, 0),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to split PDF.");
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    try {
      setError(null);
      const blob = await zipPdfOutputs(outputs);
      triggerBlobDownload(blob, "toolora-split-pdfs.zip");
    } catch {
      setError("Failed to generate ZIP archive.");
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <PdfDropzone multiple={false} onFiles={selectFile} label={t.common.dropHint} />
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-5 h-5 text-[#A78BFA] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{file.name}</p>
                <p className="text-xs text-[#94A3B8] tabular-nums">{pageCount} pages · {formatBytes(file.size)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setOutputs([]);
                setError(null);
              }}
              className="text-xs text-[#94A3B8] hover:text-rose-300"
            >
              {t.common.clearFiles}
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("ranges")}
              className={`px-4 py-2 rounded-lg text-xs font-medium ${mode === "ranges" ? "bg-[#7C3AED] text-white" : "bg-[#0B0F1A] border border-[#1E263B] text-[#CBD5E1]"}`}
            >
              By page ranges
            </button>
            <button
              type="button"
              onClick={() => setMode("every")}
              className={`px-4 py-2 rounded-lg text-xs font-medium ${mode === "every" ? "bg-[#7C3AED] text-white" : "bg-[#0B0F1A] border border-[#1E263B] text-[#CBD5E1]"}`}
            >
              Every N pages
            </button>
          </div>

          {mode === "ranges" ? (
            <div>
              <label htmlFor="sp-ranges" className="block text-xs text-[#94A3B8] mb-1.5">
                Page ranges (comma-separated, e.g. 1-2, 3-5, 6)
              </label>
              <input
                id="sp-ranges"
                value={ranges}
                onChange={(e) => setRanges(e.target.value)}
                className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2.5 text-sm text-white font-mono"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="sp-every" className="block text-xs text-[#94A3B8] mb-1.5">
                Pages per split PDF
              </label>
              <input
                id="sp-every"
                type="number"
                min={1}
                max={Math.max(1, pageCount)}
                value={everyN}
                onChange={(e) => setEveryN(Number(e.target.value))}
                className="w-36 rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2.5 text-sm text-white tabular-nums"
              />
            </div>
          )}

          {error && <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">{error}</p>}

          <button
            type="button"
            disabled={busy}
            onClick={runSplit}
            className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
          >
            {busy ? t.common.processing : lang === "ar" ? "تقسيم ملف PDF" : lang === "fr" ? "Diviser le PDF" : "Split PDF"}
          </button>

          {outputs.length > 0 && (
            <div className="space-y-3 border-t border-[#1E263B] pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">{outputs.length} output files</h3>
                {outputs.length > 1 && (
                  <button
                    type="button"
                    onClick={downloadZip}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t.common.downloadAll}
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#1E263B] rounded-xl border border-[#1E263B] bg-[#0B0F1A]">
                {outputs.map((item) => (
                  <div key={item.filename} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{item.filename}</p>
                      <p className="text-xs text-[#94A3B8] tabular-nums">{item.pageLabel} · {formatBytes(item.blob.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(item.blob, item.filename)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#334155] hover:border-[#7C3AED] text-xs text-white"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.common.download}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CompressPdfTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<CompressionMode>("balanced");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runCompress = async () => {
    if (!file) return;
    setBusy(true);
    setProgress(5);
    setError(null);
    setOutputBlob(null);
    try {
      const blob = await compressPdfFile(file, mode, setProgress);
      setOutputBlob(blob);
      void recordHistory({
        toolSlug: "compress-pdf",
        category: "pdf",
        summary: `Compressed PDF (${mode} mode)`,
        fileCount: 1,
        sizeBytes: blob.size,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compression failed.");
    } finally {
      setBusy(false);
    }
  };

  const savingsPct =
    file && outputBlob && file.size > 0
      ? Math.round((1 - outputBlob.size / file.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {!file ? (
        <PdfDropzone
          multiple={false}
          onFiles={(list) => {
            setFile(list[0]);
            setOutputBlob(null);
            setError(null);
            setProgress(0);
          }}
          label={t.common.dropHint}
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-5 h-5 text-[#A78BFA]" />
              <div className="min-w-0">
                <p className="text-sm text-white truncate">{file.name}</p>
                <p className="text-xs text-[#94A3B8] tabular-nums">{formatBytes(file.size)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setOutputBlob(null);
                setProgress(0);
              }}
              className="text-xs text-[#94A3B8] hover:text-rose-300"
            >
              {t.common.clearFiles}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { id: "lossless" as const, title: "Lossless Optimize", desc: "Keeps selectable vector text intact while optimizing structure." },
              { id: "balanced" as const, title: "Balanced", desc: "Good visual crispness with smaller file size for scanned PDFs." },
              { id: "strong" as const, title: "Strong", desc: "Maximum file reduction optimized for email attachments." },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`text-start p-4 rounded-xl border transition-colors ${
                  mode === opt.id
                    ? "border-[#7C3AED] bg-[#7C3AED]/10"
                    : "border-[#1E263B] bg-[#0B0F1A] hover:border-[#334155]"
                }`}
              >
                <p className="text-sm font-semibold text-white">{opt.title}</p>
                <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">{opt.desc}</p>
              </button>
            ))}
          </div>

          {error && <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">{error}</p>}

          {busy && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#94A3B8]">
                <span>{t.common.processing}</span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#121829] overflow-hidden">
                <div
                  className="h-full bg-[#7C3AED] transition-transform duration-150 origin-left rtl:origin-right"
                  style={{ transform: `scaleX(${progress / 100})` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={runCompress}
            className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
          >
            {busy ? t.common.processing : lang === "ar" ? "ضغط ملف PDF" : lang === "fr" ? "Compresser PDF" : "Compress PDF"}
          </button>

          {outputBlob && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">compressed_{file.name}</p>
                <p className="text-xs text-[#94A3B8] tabular-nums mt-0.5">
                  {formatBytes(file.size)} → <span className="text-white">{formatBytes(outputBlob.size)}</span>
                  <span className="mx-2">·</span>
                  <span className={savingsPct >= 0 ? "text-emerald-400" : "text-amber-400"}>
                    {savingsPct >= 0 ? `-${savingsPct}%` : "Already optimized"}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(outputBlob, `compressed_${file.name}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                {t.common.download}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ImagesToPdfTool() {
  const { t, lang } = useLanguage();
  const { batchLimit, recordHistory } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
  const [orientation, setOrientation] = useState<OrientationOption>("portrait");
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (incoming: File[]) => {
    setError(null);
    const imgs = incoming.filter((f) => ["image/png", "image/jpeg", "image/webp"].includes(f.type));
    if (imgs.length === 0) {
      setError("Only PNG, JPG, and WEBP images are supported.");
      return;
    }
    const merged = [...files, ...imgs];
    if (merged.length > batchLimit) {
      setError(`${t.common.batchLimitReached} (${batchLimit}).`);
      setFiles(merged.slice(0, batchLimit));
    } else {
      setFiles(merged);
    }
    setOutputBlob(null);
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
    setOutputBlob(null);
  };

  const runConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await imagesToPdf(files, pageSize, orientation, margin);
      setOutputBlob(blob);
      void recordHistory({
        toolSlug: "images-to-pdf",
        category: "pdf",
        summary: `Created PDF from ${files.length} image(s)`,
        fileCount: files.length,
        sizeBytes: blob.size,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to build PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PdfDropzone
        multiple
        accept="image/png,image/jpeg,image/webp"
        onFiles={addFiles}
        label={t.common.dropHint}
        sublabel="PNG, JPG, WEBP"
      />
      {error && <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4">
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Page size</label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
            className="w-full rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
            <option value="fit">Fit to image</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Orientation</label>
          <select
            value={orientation}
            disabled={pageSize === "fit"}
            onChange={(e) => setOrientation(e.target.value as OrientationOption)}
            className="w-full rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white disabled:opacity-40"
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Margin ({margin}pt)</label>
          <input
            type="range"
            min={0}
            max={72}
            step={4}
            value={margin}
            onChange={(e) => setMargin(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="divide-y divide-[#1E263B] rounded-xl border border-[#1E263B] bg-[#0B0F1A]">
            {files.map((f, idx) => (
              <div key={`${f.name}-${idx}`} className="p-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{f.name}</p>
                  <p className="text-xs text-[#64748B] tabular-nums">{formatBytes(f.size)}</p>
                </div>
                <button type="button" aria-label={t.common.moveUp} disabled={idx === 0} onClick={() => move(idx, -1)} className="p-1.5 text-[#94A3B8] hover:text-white disabled:opacity-30">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" aria-label={t.common.moveDown} disabled={idx === files.length - 1} onClick={() => move(idx, 1)} className="p-1.5 text-[#94A3B8] hover:text-white disabled:opacity-30">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button type="button" aria-label={t.common.remove} onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))} className="p-1.5 text-[#94A3B8] hover:text-rose-300">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setOutputBlob(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
            >
              {t.common.clearFiles}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={runConvert}
              className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium"
            >
              {busy ? t.common.processing : lang === "ar" ? "إنشاء ملف PDF" : lang === "fr" ? "Créer le PDF" : "Create PDF"}
            </button>
          </div>
        </div>
      )}

      {outputBlob && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white">toolora-images.pdf</p>
            <p className="text-xs text-[#94A3B8] tabular-nums">{formatBytes(outputBlob.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(outputBlob, "toolora-images.pdf")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.download}
          </button>
        </div>
      )}
    </div>
  );
}

export function ExtractPdfPagesTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [thumbnails, setThumbnails] = useState<PdfThumbnail[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [rangeText, setRangeText] = useState("");
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [busy, setBusy] = useState(false);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectFile = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setFile(f);
    setError(null);
    setOutputBlob(null);
    setLoadingThumbs(true);
    try {
      const { totalPages: total, thumbnails: thumbs } = await renderPdfThumbnails(f, 24);
      setTotalPages(total);
      setThumbnails(thumbs);
      setSelected(new Set([1]));
      setRangeText("1");
    } catch {
      setError("Unable to render PDF previews. Ensure this is a valid PDF file.");
      setFile(null);
    } finally {
      setLoadingThumbs(false);
    }
  };

  const togglePage = (pageNum: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(pageNum)) next.delete(pageNum);
      else next.add(pageNum);
      const sorted = Array.from(next).sort((a, b) => a - b);
      setRangeText(sorted.join(", "));
      return next;
    });
  };

  const applyRangeText = (val: string) => {
    setRangeText(val);
    if (!val.trim() || totalPages === 0) {
      setSelected(new Set());
      return;
    }
    try {
      const indices = parsePageSelection(val, totalPages);
      setSelected(new Set(indices.map((i) => i + 1)));
      setError(null);
    } catch {
      // Allow typing partial range without flashing errors immediately
    }
  };

  const runExtract = async () => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const indices = Array.from(selected)
        .map((p) => p - 1)
        .sort((a, b) => a - b);
      const blob = await extractPdfPages(file, indices);
      setOutputBlob(blob);
      void recordHistory({
        toolSlug: "extract-pdf-pages",
        category: "pdf",
        summary: `Extracted ${indices.length} page(s) from PDF`,
        fileCount: 1,
        sizeBytes: blob.size,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Extraction failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <PdfDropzone multiple={false} onFiles={selectFile} label={t.common.dropHint} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{file.name}</p>
              <p className="text-xs text-[#94A3B8] tabular-nums">{totalPages} pages · {selected.size} selected</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setThumbnails([]);
                setSelected(new Set());
                setOutputBlob(null);
              }}
              className="text-xs text-[#94A3B8] hover:text-rose-300"
            >
              {t.common.clearFiles}
            </button>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="ex-range" className="block text-xs text-[#94A3B8] mb-1">
                Pages to extract (e.g. 1, 3-5)
              </label>
              <input
                id="ex-range"
                value={rangeText}
                onChange={(e) => applyRangeText(e.target.value)}
                className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const all = new Set(Array.from({ length: totalPages }, (_, i) => i + 1));
                setSelected(all);
                setRangeText(totalPages > 1 ? `1-${totalPages}` : "1");
              }}
              className="px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-white"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => {
                setSelected(new Set());
                setRangeText("");
              }}
              className="px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-white"
            >
              Clear
            </button>
          </div>

          {loadingThumbs ? (
            <div className="py-12 text-center text-sm text-[#94A3B8]">Rendering page previews locally...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {thumbnails.map((thumb) => {
                const isSel = selected.has(thumb.pageNumber);
                return (
                  <button
                    key={thumb.pageNumber}
                    type="button"
                    onClick={() => togglePage(thumb.pageNumber)}
                    className={`group relative rounded-lg overflow-hidden border transition-all p-1.5 ${
                      isSel
                        ? "border-[#7C3AED] bg-[#7C3AED]/15"
                        : "border-[#1E263B] bg-[#0B0F1A] hover:border-[#334155]"
                    }`}
                  >
                    <img
                      src={thumb.dataUrl}
                      alt={`Page ${thumb.pageNumber}`}
                      className="w-full rounded bg-white aspect-[3/4] object-contain"
                    />
                    <div className="flex items-center justify-between mt-1.5 px-1 text-xs">
                      <span className="font-mono tabular-nums text-[#CBD5E1]">P.{thumb.pageNumber}</span>
                      {isSel && <Check className="w-3.5 h-3.5 text-[#A78BFA]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {totalPages > 24 && (
            <p className="text-xs text-[#94A3B8]">
              Showing first 24 page thumbnails. Use the range box above to select any page from 1 to {totalPages}.
            </p>
          )}

          {error && <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">{error}</p>}

          <button
            type="button"
            disabled={busy || selected.size === 0}
            onClick={runExtract}
            className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
          >
            {busy ? t.common.processing : lang === "ar" ? `استخراج ${selected.size} صفحة` : lang === "fr" ? `Extraire ${selected.size} page(s)` : `Extract ${selected.size} page(s)`}
          </button>

          {outputBlob && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">extracted_{file.name}</p>
                <p className="text-xs text-[#94A3B8] tabular-nums">{formatBytes(outputBlob.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(outputBlob, `extracted_${file.name}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                {t.common.download}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
