import React, { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { Download, Trash2, Upload } from "lucide-react";
import {
  MAX_IMAGE_FILE_BYTES,
  compressImageFile,
  convertImageFile,
  cropImageFile,
  loadImageFile,
  resizeImageFile,
  triggerBlobDownload,
  type CropRectPercent,
  type ExportImageFormat,
  type ProcessedImageResult,
} from "../../lib/imageUtils";
import { formatBytes } from "../../lib/textUtils";
import { useLanguage } from "../../contexts/LanguageContext";
import { useAuth } from "../../contexts/AuthContext";

function useRevokeResults(results: ProcessedImageResult[]) {
  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.url));
    };
  }, [results]);
}

function ImageDropzone({
  multiple,
  onFiles,
  onReject,
  hint,
}: {
  multiple: boolean;
  onFiles: (files: File[]) => void;
  onReject?: (message: string) => void;
  hint: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const accepted: File[] = [];
    const rejectedReasons: string[] = [];

    for (const f of Array.from(list)) {
      if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) {
        rejectedReasons.push(`Unsupported format: ${f.name} (only PNG, JPG, and WEBP are allowed).`);
        continue;
      }
      if (f.size === 0) {
        rejectedReasons.push(`Empty file skipped: ${f.name}.`);
        continue;
      }
      if (f.size > MAX_IMAGE_FILE_BYTES) {
        rejectedReasons.push(`File exceeds 25 MB limit: ${f.name}.`);
        continue;
      }
      accepted.push(f);
    }

    if (rejectedReasons.length > 0 && onReject) {
      onReject(rejectedReasons[0]);
    }
    if (accepted.length > 0) onFiles(accepted);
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
        handleList(e.dataTransfer.files);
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
      <p className="text-sm font-medium text-white">{hint}</p>
      <p className="text-xs text-[#64748B] mt-1">PNG, JPG, WEBP · Max 25 MB per file</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleList(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function CompressImageTool() {
  const { t, lang } = useLanguage();
  const { batchLimit, recordHistory } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<ExportImageFormat>("image/webp");
  const [quality, setQuality] = useState(0.75);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ProcessedImageResult[]>([]);
  useRevokeResults(results);

  const addFiles = (incoming: File[]) => {
    setError(null);
    const merged = [...files, ...incoming];
    if (merged.length > batchLimit) {
      setError(`${t.common.batchLimitReached} (${batchLimit}).`);
      setFiles(merged.slice(0, batchLimit));
      return;
    }
    setFiles(merged);
  };

  const runCompress = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const out: ProcessedImageResult[] = [];
      for (const f of files) {
        out.push(await compressImageFile(f, format, quality));
      }
      setResults(out);
      const totalNew = out.reduce((a, b) => a + b.newSize, 0);
      void recordHistory({
        toolSlug: "compress-image",
        category: "image",
        summary: `Compressed ${out.length} image(s) to ${format.split("/")[1].toUpperCase()}`,
        fileCount: out.length,
        sizeBytes: totalNew,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compression failed.");
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    try {
      setError(null);
      const zip = new JSZip();
      const used = new Map<string, number>();
      results.forEach((r) => {
        const count = used.get(r.filename) ?? 0;
        used.set(r.filename, count + 1);
        const safeName = count === 0 ? r.filename : `${count + 1}_${r.filename}`;
        zip.file(safeName, r.blob);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      triggerBlobDownload(blob, "toolora-compressed-images.zip");
    } catch {
      setError("Failed to generate ZIP archive.");
    }
  };

  return (
    <div className="space-y-6">
      <ImageDropzone multiple onFiles={addFiles} onReject={setError} hint={t.common.dropHint} />

      {error && (
        <p role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4">
        <div>
          <label htmlFor="ci-fmt" className="block text-xs text-[#94A3B8] mb-1.5">
            {lang === "ar" ? "الصيغة الناتجة" : lang === "fr" ? "Format de sortie" : "Output format"}
          </label>
          <select
            id="ci-fmt"
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportImageFormat)}
            className="w-full rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="image/webp">WEBP (smallest size)</option>
            <option value="image/jpeg">JPG (compatible)</option>
            <option value="image/png">PNG (lossless)</option>
          </select>
        </div>
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="ci-qual" className="text-[#94A3B8]">
              {lang === "ar" ? "الجودة" : lang === "fr" ? "Qualité" : "Quality"}
            </label>
            <span className="font-mono tabular-nums text-[#A78BFA]">{Math.round(quality * 100)}%</span>
          </div>
          <input
            id="ci-qual"
            type="range"
            min={0.15}
            max={0.98}
            step={0.01}
            value={quality}
            disabled={format === "image/png"}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full disabled:opacity-40"
          />
        </div>
      </div>

      {files.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#94A3B8]">
            {files.length} / {batchLimit} file(s) queued
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setResults([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-rose-300"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.common.clearFiles}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={runCompress}
              className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium transition-colors"
            >
              {busy ? t.common.processing : lang === "ar" ? "ضغط الصور" : lang === "fr" ? "Compresser" : "Compress images"}
            </button>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-3 border-t border-[#1E263B] pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Results</h3>
            {results.length > 1 && (
              <button
                type="button"
                onClick={downloadZip}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                {t.common.downloadAll}
              </button>
            )}
          </div>
          <div className="divide-y divide-[#1E263B] rounded-xl border border-[#1E263B] bg-[#0B0F1A]">
            {results.map((r, idx) => {
              const delta = r.originalSize > 0 ? Math.round((1 - r.newSize / r.originalSize) * 100) : 0;
              return (
                <div key={`${r.filename}-${idx}`} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <img
                    src={r.url}
                    alt={r.filename}
                    className="w-16 h-16 rounded-lg object-cover border border-[#1E263B] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{r.filename}</p>
                    <p className="text-xs text-[#94A3B8] tabular-nums mt-0.5">
                      {formatBytes(r.originalSize)} → <span className="text-white">{formatBytes(r.newSize)}</span>
                      <span className="mx-2 text-[#475569]">·</span>
                      <span className={delta >= 0 ? "text-emerald-400" : "text-amber-400"}>
                        {delta >= 0 ? `-${delta}%` : `+${Math.abs(delta)}%`}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(r.blob, r.filename)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#334155] hover:border-[#7C3AED] text-xs font-medium text-white whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t.common.download}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function ResizeImageTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<ExportImageFormat>("image/png");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedImageResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleSelect = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    try {
      const info = await loadImageFile(f);
      setFile(f);
      setOrigW(info.width);
      setOrigH(info.height);
      setWidth(info.width);
      setHeight(info.height);
      setPreviewUrl(info.objectUrl);
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this image.");
    }
  };

  const clampDim = (val: number) => (Number.isFinite(val) ? Math.max(1, Math.min(10000, Math.round(val))) : 1);

  const onWidthChange = (val: number) => {
    const next = clampDim(val);
    setWidth(next);
    if (lockRatio && origW > 0) {
      setHeight(clampDim((next / origW) * origH));
    }
  };

  const onHeightChange = (val: number) => {
    const next = clampDim(val);
    setHeight(next);
    if (lockRatio && origH > 0) {
      setWidth(clampDim((next / origH) * origW));
    }
  };

  const applyScalePct = (pct: number) => {
    if (!origW || !origH) return;
    setWidth(clampDim((origW * pct) / 100));
    setHeight(clampDim((origH * pct) / 100));
  };

  const runResize = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const res = await resizeImageFile(file, width, height, format, 0.9);
      setResult(res);
      void recordHistory({
        toolSlug: "resize-image",
        category: "image",
        summary: `Resized image to ${res.width}x${res.height}`,
        fileCount: 1,
        sizeBytes: res.newSize,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to resize image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <ImageDropzone multiple={false} onFiles={handleSelect} onReject={setError} hint={t.common.dropHint} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {previewUrl && (
              <div className="w-full md:w-56 shrink-0 rounded-xl overflow-hidden border border-[#1E263B] bg-[#0B0F1A]">
                <img src={previewUrl} alt={file.name} className="w-full h-44 object-contain" />
                <div className="px-3 py-2 border-t border-[#1E263B] text-xs text-[#94A3B8] tabular-nums">
                  {origW} × {origH} px · {formatBytes(file.size)}
                </div>
              </div>
            )}

            <div className="flex-1 w-full space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ri-w" className="block text-xs text-[#94A3B8] mb-1">Width (px)</label>
                  <input
                    id="ri-w"
                    type="number"
                    min={1}
                    max={10000}
                    value={width}
                    onChange={(e) => onWidthChange(Number(e.target.value))}
                    className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="ri-h" className="block text-xs text-[#94A3B8] mb-1">Height (px)</label>
                  <input
                    id="ri-h"
                    type="number"
                    min={1}
                    max={10000}
                    value={height}
                    onChange={(e) => onHeightChange(Number(e.target.value))}
                    className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lockRatio}
                    onChange={(e) => setLockRatio(e.target.checked)}
                    className="accent-[#7C3AED]"
                  />
                  {lang === "ar" ? "قفل نسبة الأبعاد" : lang === "fr" ? "Verrouiller les proportions" : "Lock aspect ratio"}
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[25, 50, 75, 100, 150].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => applyScalePct(pct)}
                      className="px-2.5 py-1 rounded-md bg-[#0B0F1A] border border-[#1E263B] text-xs text-[#CBD5E1] hover:border-[#7C3AED] tabular-nums"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Output format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as ExportImageFormat)}
                  className="rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white"
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WEBP</option>
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={runResize}
                  className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
                >
                  {busy ? t.common.processing : lang === "ar" ? "تطبيق الحجم" : lang === "fr" ? "Redimensionner" : "Resize image"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setResult(null);
                    setPreviewUrl(null);
                    setError(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
                >
                  {t.common.clearFiles}
                </button>
              </div>
            </div>
          </div>

          {result && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white truncate max-w-md">{result.filename}</p>
                <p className="text-xs text-[#94A3B8] tabular-nums mt-0.5">
                  {result.width} × {result.height} px · {formatBytes(result.newSize)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(result.blob, result.filename)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                {t.common.download}
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}
    </div>
  );
}

export function ConvertImageTool() {
  const { t, lang } = useLanguage();
  const { batchLimit, recordHistory } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [target, setTarget] = useState<ExportImageFormat>("image/png");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [results, setResults] = useState<ProcessedImageResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useRevokeResults(results);

  const addFiles = (incoming: File[]) => {
    setError(null);
    const merged = [...files, ...incoming];
    if (merged.length > batchLimit) {
      setError(`${t.common.batchLimitReached} (${batchLimit}).`);
      setFiles(merged.slice(0, batchLimit));
      return;
    }
    setFiles(merged);
  };

  const runConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const out: ProcessedImageResult[] = [];
      for (const f of files) {
        out.push(await convertImageFile(f, target, 0.92, bgColor));
      }
      setResults(out);
      void recordHistory({
        toolSlug: "convert-image",
        category: "image",
        summary: `Converted ${out.length} image(s) to ${target.split("/")[1].toUpperCase()}`,
        fileCount: out.length,
        sizeBytes: out.reduce((a, b) => a + b.newSize, 0),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <ImageDropzone multiple onFiles={addFiles} onReject={setError} hint={t.common.dropHint} />
      {error && (
        <p role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4">
        <div>
          <label htmlFor="cv-target" className="block text-xs text-[#94A3B8] mb-1">
            {lang === "ar" ? "تحويل إلى" : lang === "fr" ? "Convertir en" : "Convert to"}
          </label>
          <select
            id="cv-target"
            value={target}
            onChange={(e) => setTarget(e.target.value as ExportImageFormat)}
            className="rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WEBP</option>
          </select>
        </div>
        {target === "image/jpeg" && (
          <div>
            <label htmlFor="cv-bg" className="block text-xs text-[#94A3B8] mb-1">
              JPG background fill
            </label>
            <input
              id="cv-bg"
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-12 h-9 rounded bg-[#070911] border border-[#1E263B] cursor-pointer"
            />
          </div>
        )}
        <div className="flex-1" />
        {files.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setResults([]);
                setError(null);
              }}
              className="px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
            >
              {t.common.clearFiles}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={runConvert}
              className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
            >
              {busy ? t.common.processing : `Convert ${files.length} file(s)`}
            </button>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="divide-y divide-[#1E263B] rounded-xl border border-[#1E263B] bg-[#0B0F1A]">
          {results.map((r, idx) => (
            <div key={`${r.filename}-${idx}`} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img src={r.url} alt={r.filename} className="w-12 h-12 rounded object-cover border border-[#1E263B]" />
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{r.filename}</p>
                  <p className="text-xs text-[#94A3B8] tabular-nums">{formatBytes(r.newSize)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(r.blob, r.filename)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#334155] hover:border-[#7C3AED] text-xs text-white shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {t.common.download}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const ASPECT_PRESETS: { label: string; ratio: number | null }[] = [
  { label: "Free", ratio: null },
  { label: "1:1", ratio: 1 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "16:9", ratio: 16 / 9 },
  { label: "9:16", ratio: 9 / 16 },
];

export function CropImageTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [aspect, setAspect] = useState<number | null>(null);
  const [crop, setCrop] = useState<CropRectPercent>({ x: 10, y: 10, width: 80, height: 80 });
  const [result, setResult] = useState<ProcessedImageResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; orig: CropRectPercent } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleSelect = async (incoming: File[]) => {
    const f = incoming[0];
    if (!f) return;
    setError(null);
    try {
      const info = await loadImageFile(f);
      setFile(f);
      setPreviewUrl(info.objectUrl);
      setNatW(info.width);
      setNatH(info.height);
      setCrop({ x: 10, y: 10, width: 80, height: 80 });
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this image.");
    }
  };

  const applyAspect = (ratio: number | null) => {
    setAspect(ratio);
    if (!ratio || !natW || !natH) return;
    const imgRatio = natW / natH;
    let width = 80;
    let height = (width * imgRatio) / ratio;
    if (height > 90) {
      height = 85;
      width = (height * ratio) / imgRatio;
    }
    width = Math.min(100, Math.max(10, width));
    height = Math.min(100, Math.max(10, height));
    setCrop({
      x: Math.round((100 - width) / 2),
      y: Math.round((100 - height) / 2),
      width: Math.round(width),
      height: Math.round(height),
    });
  };

  const onPointerDownBox = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, orig: { ...crop } };
  };

  const onPointerMoveBox = (e: React.PointerEvent) => {
    if (!dragRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dxPct = ((e.clientX - dragRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    const nextX = Math.max(0, Math.min(100 - dragRef.current.orig.width, dragRef.current.orig.x + dxPct));
    const nextY = Math.max(0, Math.min(100 - dragRef.current.orig.height, dragRef.current.orig.y + dyPct));
    setCrop((prev) => ({ ...prev, x: nextX, y: nextY }));
  };

  const onPointerUpBox = () => {
    dragRef.current = null;
  };

  const runCrop = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const outputMime: ExportImageFormat =
        file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
      const out = await cropImageFile(file, crop, outputMime);
      setResult(out);
      void recordHistory({
        toolSlug: "crop-image",
        category: "image",
        summary: `Cropped image to ${out.width}x${out.height}`,
        fileCount: 1,
        sizeBytes: out.newSize,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to crop image.");
    } finally {
      setBusy(false);
    }
  };

  const pxW = Math.round((crop.width / 100) * natW);
  const pxH = Math.round((crop.height / 100) * natH);

  return (
    <div className="space-y-6">
      {!file ? (
        <ImageDropzone multiple={false} onFiles={handleSelect} onReject={setError} hint={t.common.dropHint} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {ASPECT_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyAspect(p.ratio)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    aspect === p.ratio
                      ? "bg-[#7C3AED] text-white"
                      : "bg-[#0B0F1A] border border-[#1E263B] text-[#CBD5E1] hover:border-[#475569]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono tabular-nums text-[#A78BFA]">
              {pxW} × {pxH} px
            </span>
          </div>

          <div
            ref={stageRef}
            className="relative max-w-2xl mx-auto rounded-xl overflow-hidden border border-[#1E263B] bg-[#0B0F1A] select-none touch-none"
          >
            {previewUrl && (
              <img src={previewUrl} alt={file.name} draggable={false} className="w-full block max-h-[420px] object-contain" />
            )}
            <div
              onPointerDown={onPointerDownBox}
              onPointerMove={onPointerMoveBox}
              onPointerUp={onPointerUpBox}
              onPointerCancel={onPointerUpBox}
              style={{
                left: `${crop.x}%`,
                top: `${crop.y}%`,
                width: `${crop.width}%`,
                height: `${crop.height}%`,
              }}
              className="absolute border-2 border-[#A78BFA] bg-[#7C3AED]/15 shadow-[0_0_0_9999px_rgba(7,9,17,0.62)] cursor-move"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-xs">
            <label className="space-y-1">
              <span className="text-[#94A3B8]">Left ({Math.round(crop.x)}%)</span>
              <input
                type="range"
                min={0}
                max={Math.max(0, 100 - crop.width)}
                value={crop.x}
                onChange={(e) => setCrop((p) => ({ ...p, x: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#94A3B8]">Top ({Math.round(crop.y)}%)</span>
              <input
                type="range"
                min={0}
                max={Math.max(0, 100 - crop.height)}
                value={crop.y}
                onChange={(e) => setCrop((p) => ({ ...p, y: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#94A3B8]">Width ({Math.round(crop.width)}%)</span>
              <input
                type="range"
                min={10}
                max={Math.max(10, 100 - crop.x)}
                value={crop.width}
                onChange={(e) => {
                  const nextW = Number(e.target.value);
                  if (aspect && natW && natH) {
                    const nextH = Math.min(100 - crop.y, (nextW * (natW / natH)) / aspect);
                    setCrop((p) => ({ ...p, width: nextW, height: Math.max(10, nextH) }));
                  } else {
                    setCrop((p) => ({ ...p, width: nextW }));
                  }
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#94A3B8]">Height ({Math.round(crop.height)}%)</span>
              <input
                type="range"
                min={10}
                max={Math.max(10, 100 - crop.y)}
                value={crop.height}
                onChange={(e) => setCrop((p) => ({ ...p, height: Number(e.target.value) }))}
                className="w-full"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPreviewUrl(null);
                setResult(null);
                setError(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
            >
              {t.common.clearFiles}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={runCrop}
              className="px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
            >
              {busy ? t.common.processing : lang === "ar" ? "تطبيق القص" : lang === "fr" ? "Recadrer l'image" : "Apply crop"}
            </button>
          </div>

          {result && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img src={result.url} alt={result.filename} className="w-16 h-16 rounded object-cover border border-[#1E263B] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate max-w-md">{result.filename}</p>
                  <p className="text-xs text-[#94A3B8] tabular-nums">{result.width} × {result.height} px · {formatBytes(result.newSize)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(result.blob, result.filename)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {t.common.download}
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}
    </div>
  );
}
