import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Copy, Download, Loader2, Trash2, Upload } from "lucide-react";
import { fileToBase64 } from "../../lib/imageUtils";
import { downloadTextFile } from "../../lib/textUtils";
import { useLanguage } from "../../contexts/LanguageContext";
import { useAuth } from "../../contexts/AuthContext";
import type { ServerQuotaSnapshot } from "../../types";

async function callAiEndpoint(
  payload: Record<string, unknown>,
  token: string | null,
  onQuota?: (snapshot: ServerQuotaSnapshot) => void
): Promise<string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch("/api/ai/process", {
    method: "POST",
    headers,
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    result?: string;
    error?: string;
    quota?: ServerQuotaSnapshot;
  };
  if (data.quota && onQuota) {
    onQuota(data.quota);
  }
  if (!res.ok) {
    throw new Error(data.error || "The AI request failed. Please try again.");
  }
  if (!data.result) {
    throw new Error("The AI returned an empty response.");
  }
  return data.result;
}

function AiQuotaHeader() {
  const { aiUsageToday, dailyAiLimit, planTier, user, refreshServerQuota } = useAuth();
  const { t } = useLanguage();
  useEffect(() => {
    void refreshServerQuota();
  }, [refreshServerQuota]);
  const remaining = Math.max(0, dailyAiLimit - aiUsageToday);
  const tierLabel = !user ? "Guest" : planTier === "premium" ? t.common.premium : t.common.free;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8] pb-3 border-b border-[#1E263B]">
      <span>
        {t.common.quotaNote}:{" "}
        <span className="font-mono tabular-nums text-white">
          {aiUsageToday} / {dailyAiLimit}
        </span>{" "}
        ({remaining} left · {tierLabel})
      </span>
      <span className="text-[#64748B]">{t.common.aiProcessing}</span>
    </div>
  );
}

function OutputPanel({ text, filename }: { text: string; filename: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  if (!text) return null;

  const isArabicOutput = /[\u0600-\u06FF]/.test(text);

  return (
    <div className="rounded-xl border border-[#1E263B] bg-[#0B0F1A] p-4 space-y-3 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#A78BFA]">Output</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                setCopyError(false);
                await navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              } catch {
                setCopyError(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-white"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.common.copied : copyError ? "Copy blocked" : t.common.copy}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(filename, text)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-white"
          >
            <Download className="w-3.5 h-3.5" />
            .txt
          </button>
        </div>
      </div>
      <div
        dir={isArabicOutput ? "rtl" : "ltr"}
        className="text-sm text-[#F8FAFC] leading-relaxed whitespace-pre-wrap select-text"
      >
        {text}
      </div>
    </div>
  );
}

export function AiSummarizeTool() {
  const { lang, t } = useLanguage();
  const { getAuthToken, applyServerQuota, recordHistory } = useAuth();
  const [text, setText] = useState("");
  const [length, setLength] = useState("balanced");
  const [format, setFormat] = useState("bullets");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!text.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const token = await getAuthToken();
      const result = await callAiEndpoint(
        {
          task: "summarize",
          text,
          options: { length, format, uiLanguage: lang },
        },
        token,
        applyServerQuota
      );
      setOutput(result);
      void recordHistory({
        toolSlug: "ai-summarize",
        category: "ai",
        summary: `Summarized ${text.trim().split(/\s+/).length} words (${length})`,
        fileCount: 1,
        sizeBytes: new TextEncoder().encode(text).length,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Summarization failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <AiQuotaHeader />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="sum-len" className="block text-xs text-[#94A3B8] mb-1">Summary length</label>
          <select
            id="sum-len"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="concise">Concise</option>
            <option value="balanced">Balanced</option>
            <option value="detailed">Detailed</option>
          </select>
        </div>
        <div>
          <label htmlFor="sum-fmt" className="block text-xs text-[#94A3B8] mb-1">Format</label>
          <select
            id="sum-fmt"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="bullets">Bullet points</option>
            <option value="paragraph">Paragraph</option>
            <option value="takeaways">Thesis & key takeaways</option>
          </select>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        maxLength={30000}
        placeholder="Paste the article, report, transcript, or notes you want summarized..."
        className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-white placeholder-[#64748B] leading-relaxed focus:border-[#7C3AED] resize-y"
      />

      {error && (
        <div role="alert" className="flex items-start gap-2.5 text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#64748B] tabular-nums">{text.length} / 30,000 chars</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!text && !output}
            onClick={() => {
              setText("");
              setOutput("");
              setError(null);
            }}
            className="px-4 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300 disabled:opacity-40"
          >
            {t.common.clearText}
          </button>
          <button
            type="button"
            disabled={busy || !text.trim()}
            onClick={run}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {busy ? t.common.processing : lang === "ar" ? "تلخيص النص" : lang === "fr" ? "Résumer" : "Summarize text"}
          </button>
        </div>
      </div>

      <OutputPanel text={output} filename="toolora-summary.txt" />
    </div>
  );
}

const LANGUAGES = [
  "English",
  "Arabic",
  "French",
  "Spanish",
  "German",
  "Italian",
  "Portuguese",
  "Chinese (Simplified)",
  "Japanese",
  "Korean",
  "Turkish",
  "Hindi",
];

export function AiTranslateTool() {
  const { lang, t } = useLanguage();
  const { getAuthToken, applyServerQuota, recordHistory } = useAuth();
  const [text, setText] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("Auto-detect");
  const [targetLanguage, setTargetLanguage] = useState(lang === "ar" ? "English" : "Arabic");
  const [tone, setTone] = useState("natural");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!text.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const token = await getAuthToken();
      const result = await callAiEndpoint(
        {
          task: "translate",
          text,
          options: { sourceLanguage, targetLanguage, tone, uiLanguage: lang },
        },
        token,
        applyServerQuota
      );
      setOutput(result);
      void recordHistory({
        toolSlug: "ai-translate",
        category: "ai",
        summary: `Translated text to ${targetLanguage}`,
        fileCount: 1,
        sizeBytes: new TextEncoder().encode(text).length,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Translation failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <AiQuotaHeader />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Source language</label>
          <select
            value={sourceLanguage}
            onChange={(e) => setSourceLanguage(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="Auto-detect">Auto-detect</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Target language</label>
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#94A3B8] mb-1">Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full rounded-lg bg-[#0B0F1A] border border-[#1E263B] px-3 py-2 text-sm text-white"
          >
            <option value="natural">Natural</option>
            <option value="formal">Formal</option>
            <option value="casual">Casual</option>
            <option value="technical">Technical</option>
          </select>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        maxLength={30000}
        placeholder="Enter text to translate..."
        className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-white placeholder-[#64748B] leading-relaxed focus:border-[#7C3AED] resize-y"
      />

      {error && (
        <div role="alert" className="flex items-start gap-2.5 text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setText("");
            setOutput("");
            setError(null);
          }}
          className="px-4 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
        >
          {t.common.clearText}
        </button>
        <button
          type="button"
          disabled={busy || !text.trim()}
          onClick={run}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {busy ? t.common.processing : lang === "ar" ? "ترجمة النص" : lang === "fr" ? "Traduire" : "Translate"}
        </button>
      </div>

      <OutputPanel text={output} filename={`toolora-translation-${targetLanguage.toLowerCase().replace(/\s+/g, "-")}.txt`} />
    </div>
  );
}

export function AiRewriteTool() {
  const { lang, t } = useLanguage();
  const { getAuthToken, applyServerQuota, recordHistory } = useAuth();
  const [text, setText] = useState("");
  const [mode, setMode] = useState("professional");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const modes = [
    { id: "professional", label: "Professional" },
    { id: "concise", label: "Concise" },
    { id: "simple", label: "Clear & simple" },
    { id: "friendly", label: "Friendly" },
    { id: "academic", label: "Academic" },
    { id: "expand", label: "Expand" },
  ];

  const run = async () => {
    if (!text.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const token = await getAuthToken();
      const result = await callAiEndpoint(
        {
          task: "rewrite",
          text,
          options: { mode, uiLanguage: lang },
        },
        token,
        applyServerQuota
      );
      setOutput(result);
      void recordHistory({
        toolSlug: "ai-rewrite",
        category: "ai",
        summary: `Rewrote text (${mode} mode)`,
        fileCount: 1,
        sizeBytes: new TextEncoder().encode(text).length,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rewriting failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <AiQuotaHeader />
      <div className="flex flex-wrap gap-2">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              mode === m.id
                ? "bg-[#7C3AED] text-white"
                : "bg-[#0B0F1A] border border-[#1E263B] text-[#CBD5E1] hover:border-[#475569]"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        maxLength={30000}
        placeholder="Paste the email, paragraph, or draft you want rewritten..."
        className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-white placeholder-[#64748B] leading-relaxed focus:border-[#7C3AED] resize-y"
      />

      {error && (
        <div role="alert" className="flex items-start gap-2.5 text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setText("");
            setOutput("");
            setError(null);
          }}
          className="px-4 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
        >
          {t.common.clearText}
        </button>
        <button
          type="button"
          disabled={busy || !text.trim()}
          onClick={run}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          {busy ? t.common.processing : lang === "ar" ? "إعادة الصياغة" : lang === "fr" ? "Réécrire" : "Rewrite text"}
        </button>
      </div>

      <OutputPanel text={output} filename="toolora-rewritten.txt" />
    </div>
  );
}

export function AiOcrTool() {
  const { lang, t } = useLanguage();
  const { getAuthToken, applyServerQuota, recordHistory } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [languageHint, setLanguageHint] = useState("Auto-detect");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = (incoming: File | undefined) => {
    if (!incoming) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(incoming.type)) {
      setError("Only PNG, JPG, and WEBP images are supported for OCR.");
      return;
    }
    if (incoming.size === 0) {
      setError("The selected image file is empty.");
      return;
    }
    if (incoming.size > 7 * 1024 * 1024) {
      setError("Please choose an image smaller than 7 MB.");
      return;
    }
    setFile(incoming);
    setPreviewUrl(URL.createObjectURL(incoming));
    setOutput("");
    setError(null);
  };

  const run = async () => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const { base64, mimeType } = await fileToBase64(file);
      const token = await getAuthToken();
      const result = await callAiEndpoint(
        {
          task: "ocr",
          imageBase64: base64,
          imageMimeType: mimeType,
          options: { languageHint, uiLanguage: lang },
        },
        token,
        applyServerQuota
      );
      setOutput(result);
      void recordHistory({
        toolSlug: "ai-ocr",
        category: "ai",
        summary: `Extracted text via OCR (${file.name})`,
        fileCount: 1,
        sizeBytes: file.size,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "OCR extraction failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <AiQuotaHeader />

      {!file ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files[0]);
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
          className="rounded-xl border border-dashed border-[#2A3550] bg-[#0B0F1A] hover:border-[#7C3AED] p-10 text-center cursor-pointer transition-colors"
        >
          <Upload className="w-7 h-7 text-[#A78BFA] mx-auto mb-3" />
          <p className="text-sm font-medium text-white">{t.common.dropHint}</p>
          <p className="text-xs text-[#64748B] mt-1">PNG, JPG, WEBP · Max 7 MB</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4">
            {previewUrl && (
              <img
                src={previewUrl}
                alt={file.name}
                className="w-full sm:w-48 h-36 object-contain rounded-lg border border-[#1E263B] bg-[#070911]"
              />
            )}
            <div className="flex-1 space-y-3 w-full">
              <div>
                <p className="text-sm font-medium text-white truncate">{file.name}</p>
                <p className="text-xs text-[#94A3B8]">Ephemeral image analysis — never stored permanently.</p>
              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Language hint</label>
                <select
                  value={languageHint}
                  onChange={(e) => setLanguageHint(e.target.value)}
                  className="rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white"
                >
                  <option value="Auto-detect">Auto-detect</option>
                  <option value="English">English</option>
                  <option value="Arabic">Arabic</option>
                  <option value="French">French</option>
                  <option value="Spanish">Spanish</option>
                  <option value="German">German</option>
                  <option value="Chinese">Chinese</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={run}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-sm font-medium"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                  {busy ? t.common.processing : lang === "ar" ? "استخراج النص" : lang === "fr" ? "Extraire le texte" : "Extract text"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreviewUrl(null);
                    setOutput("");
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] hover:text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t.common.clearFiles}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2.5 text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <OutputPanel text={output} filename="toolora-ocr-text.txt" />
    </div>
  );
}
