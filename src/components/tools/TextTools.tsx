import { useMemo, useState } from "react";
import { Check, Copy, Download, Trash2 } from "lucide-react";
import {
  analyzeText,
  convertCase,
  downloadTextFile,
  stripHtmlTags,
  type CaseMode,
} from "../../lib/textUtils";
import { useLanguage } from "../../contexts/LanguageContext";
import { useAuth } from "../../contexts/AuthContext";

function useCopyState() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copy };
}

export function WordCounterTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [text, setText] = useState("");
  const { copied, copy } = useCopyState();
  const stats = useMemo(() => analyzeText(text), [text]);

  const handleDownload = () => {
    if (!text.trim()) return;
    downloadTextFile("toolora-text.txt", text);
    void recordHistory({
      toolSlug: "word-counter",
      category: "text",
      summary: `Analyzed ${stats.words} words (${stats.characters} chars)`,
      fileCount: 1,
      sizeBytes: stats.bytesUtf8,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: lang === "ar" ? "الكلمات" : lang === "fr" ? "Mots" : "Words", value: stats.words },
          { label: lang === "ar" ? "الأحرف" : lang === "fr" ? "Caractères" : "Characters", value: stats.characters },
          { label: lang === "ar" ? "الجمل" : lang === "fr" ? "Phrases" : "Sentences", value: stats.sentences },
          { label: lang === "ar" ? "الفقرات" : lang === "fr" ? "Paragraphes" : "Paragraphs", value: stats.paragraphs },
          {
            label: lang === "ar" ? "وقت القراءة" : lang === "fr" ? "Lecture" : "Reading time",
            value: stats.readingTimeMinutes === 0 ? "0 min" : `${stats.readingTimeMinutes} min`,
          },
          {
            label: lang === "ar" ? "وقت التحدث" : lang === "fr" ? "Parole" : "Speaking time",
            value: stats.speakingTimeMinutes === 0 ? "0 min" : `${stats.speakingTimeMinutes} min`,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4"
          >
            <p className="text-xs text-[#94A3B8] mb-1 truncate">{metric.label}</p>
            <p className="text-2xl font-semibold text-white tabular-nums">{metric.value}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <label htmlFor="wc-input" className="text-xs font-medium text-[#CBD5E1]">
            {lang === "ar" ? "النص" : lang === "fr" ? "Votre texte" : "Text input"}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copy(text)}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-[#334155] disabled:opacity-40 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? t.common.copied : t.common.copy}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-[#334155] disabled:opacity-40 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              .txt
            </button>
            <button
              type="button"
              onClick={() => setText("")}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-rose-300 hover:border-rose-500/40 disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.common.clearText}
            </button>
          </div>
        </div>
        <textarea
          id="wc-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder={
            lang === "ar"
              ? "اكتب أو الصق نصك هنا لحساب الكلمات والفقرات وكثافة الكلمات المفتاحية..."
              : lang === "fr"
                ? "Saisissez ou collez votre texte ici pour analyser les mots et la densité..."
                : "Type or paste your article, essay, or notes here for instant metrics..."
          }
          className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-[#F8FAFC] placeholder-[#64748B] leading-relaxed focus:border-[#7C3AED] transition-colors resize-y"
        />
      </div>

      {stats.topKeywords.length > 0 && (
        <div className="border-t border-[#1E263B] pt-5">
          <h3 className="text-sm font-semibold text-white mb-3">
            {lang === "ar" ? "أكثر الكلمات تكراراً" : lang === "fr" ? "Mots-clés fréquents" : "Top keywords"}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1E263B] text-xs text-[#94A3B8]">
                  <th className="py-2 text-start font-medium">{lang === "ar" ? "الكلمة" : lang === "fr" ? "Mot" : "Keyword"}</th>
                  <th className="py-2 text-end font-medium">{lang === "ar" ? "التكرار" : lang === "fr" ? "Occurrences" : "Count"}</th>
                  <th className="py-2 text-end font-medium">{lang === "ar" ? "الكثافة" : lang === "fr" ? "Densité" : "Density"}</th>
                </tr>
              </thead>
              <tbody>
                {stats.topKeywords.map((kw) => (
                  <tr key={kw.word} className="border-b border-[#1E263B]/60 hover:bg-[#121829]/60">
                    <td className="py-2 text-[#E2E8F0]">{kw.word}</td>
                    <td className="py-2 text-end font-mono tabular-nums text-[#CBD5E1]">{kw.count}</td>
                    <td className="py-2 text-end font-mono tabular-nums text-[#A78BFA]">{kw.density}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function CharacterCounterTool() {
  const { t, lang } = useLanguage();
  const [text, setText] = useState("");
  const { copied, copy } = useCopyState();
  const stats = useMemo(() => analyzeText(text), [text]);

  const limits = [
    { label: "SEO Title Tag", max: 60 },
    { label: "Meta Description", max: 160 },
    { label: "SMS Segment", max: 160 },
    { label: "X / Twitter Post", max: 280 },
    { label: "LinkedIn Post", max: 3000 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: lang === "ar" ? "إجمالي الأحرف" : lang === "fr" ? "Total caractères" : "Total characters", value: stats.characters },
          { label: lang === "ar" ? "بدون مسافات" : lang === "fr" ? "Sans espaces" : "Without spaces", value: stats.charactersNoSpaces },
          { label: "UTF-8 Bytes", value: stats.bytesUtf8 },
          { label: lang === "ar" ? "الأسطر" : lang === "fr" ? "Lignes" : "Lines", value: stats.lines },
        ].map((m) => (
          <div key={m.label} className="rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4">
            <p className="text-xs text-[#94A3B8] mb-1">{m.label}</p>
            <p className="text-2xl font-semibold text-white tabular-nums">{m.value}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label htmlFor="cc-input" className="text-xs font-medium text-[#CBD5E1]">
            {lang === "ar" ? "أدخل النص" : lang === "fr" ? "Saisissez votre texte" : "Copy to measure"}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copy(text)}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? t.common.copied : t.common.copy}
            </button>
            <button
              type="button"
              onClick={() => setText("")}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-rose-300 disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.common.clearText}
            </button>
          </div>
        </div>
        <textarea
          id="cc-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          placeholder={
            lang === "ar"
              ? "اكتب عنواناً أو وصفاً تعريفياً أو منشوراً للتحقق من طوله..."
              : lang === "fr"
                ? "Entrez un titre, une méta-description ou un post..."
                : "Write your headline, meta description, SMS, or social post..."
          }
          className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-[#F8FAFC] placeholder-[#64748B] leading-relaxed focus:border-[#7C3AED] transition-colors resize-y"
        />
      </div>

      <div className="space-y-3 border-t border-[#1E263B] pt-5">
        <h3 className="text-sm font-semibold text-white">
          {lang === "ar" ? "حدود المنصات الشائعة" : lang === "fr" ? "Limites des plateformes" : "Platform limits"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {limits.map((lim) => {
            const pct = Math.min(100, Math.round((stats.characters / lim.max) * 100));
            const over = stats.characters > lim.max;
            return (
              <div key={lim.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#CBD5E1] font-medium">{lim.label}</span>
                  <span className={`font-mono tabular-nums ${over ? "text-rose-400" : "text-[#94A3B8]"}`}>
                    {stats.characters} / {lim.max} {over ? (lang === "ar" ? "(تجاوز)" : "(Over)") : ""}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#121829] overflow-hidden">
                  <div
                    className={`h-full transition-transform duration-150 origin-left rtl:origin-right ${over ? "bg-rose-500" : pct > 85 ? "bg-amber-500" : "bg-[#7C3AED]"}`}
                    style={{ transform: `scaleX(${Math.max(0, Math.min(1, stats.characters / lim.max))})` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const CASE_OPTIONS: { mode: CaseMode; label: string }[] = [
  { mode: "upper", label: "UPPERCASE" },
  { mode: "lower", label: "lowercase" },
  { mode: "title", label: "Title Case" },
  { mode: "sentence", label: "Sentence case" },
  { mode: "camel", label: "camelCase" },
  { mode: "pascal", label: "PascalCase" },
  { mode: "snake", label: "snake_case" },
  { mode: "kebab", label: "kebab-case" },
  { mode: "constant", label: "CONSTANT_CASE" },
  { mode: "alternating", label: "aLtErNaTiNg" },
  { mode: "inverse", label: "iNVERSE cASE" },
];

export function CaseConverterTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<CaseMode>("title");
  const { copied, copy } = useCopyState();

  const output = useMemo(() => (input ? convertCase(input, mode) : ""), [input, mode]);

  const handleDownload = () => {
    if (!output) return;
    downloadTextFile(`toolora-${mode}.txt`, output);
    void recordHistory({
      toolSlug: "case-converter",
      category: "text",
      summary: `Converted text to ${mode}`,
      fileCount: 1,
      sizeBytes: new TextEncoder().encode(output).length,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CASE_OPTIONS.map((opt) => (
          <button
            key={opt.mode}
            type="button"
            onClick={() => setMode(opt.mode)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === opt.mode
                ? "bg-[#7C3AED] text-white"
                : "bg-[#0B0F1A] border border-[#1E263B] text-[#CBD5E1] hover:border-[#475569] hover:text-white"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="case-in" className="text-xs font-medium text-[#CBD5E1]">
              {lang === "ar" ? "النص الأصلي" : lang === "fr" ? "Texte source" : "Input text"}
            </label>
            <button
              type="button"
              onClick={() => setInput("")}
              disabled={!input}
              className="text-xs text-[#94A3B8] hover:text-rose-300 disabled:opacity-40"
            >
              {t.common.clearText}
            </button>
          </div>
          <textarea
            id="case-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder="paste or type text here to convert casing..."
            className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-[#F8FAFC] placeholder-[#64748B] leading-relaxed focus:border-[#7C3AED] resize-y"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="case-out" className="text-xs font-medium text-[#CBD5E1]">
              {lang === "ar" ? "النتيجة" : lang === "fr" ? "Résultat" : "Converted output"}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copy(output)}
                disabled={!output}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] hover:text-white disabled:opacity-40"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t.common.copied : t.common.copy}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!output}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                .txt
              </button>
            </div>
          </div>
          <textarea
            id="case-out"
            readOnly
            value={output}
            rows={8}
            placeholder={lang === "ar" ? "ستظهر النتيجة هنا..." : lang === "fr" ? "Le résultat s'affichera ici..." : "Converted output appears live..."}
            className="w-full rounded-xl bg-[#0D1220] border border-[#1E263B] p-4 text-sm text-white placeholder-[#475569] leading-relaxed resize-y"
          />
        </div>
      </div>
    </div>
  );
}

export function TextFormatterTool() {
  const { t, lang } = useLanguage();
  const { recordHistory } = useAuth();
  const [text, setText] = useState("");
  const [findStr, setFindStr] = useState("");
  const [replaceStr, setReplaceStr] = useState("");
  const [useRegex, setUseRegex] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { copied, copy } = useCopyState();

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2200);
  };

  const applyTransform = (label: string, fn: (val: string) => string) => {
    if (!text) return;
    setText((prev) => fn(prev));
    flash(label);
    void recordHistory({
      toolSlug: "text-formatter",
      category: "text",
      summary: `Applied format: ${label}`,
      fileCount: 1,
      sizeBytes: new TextEncoder().encode(text).length,
    });
  };

  const handleFindReplace = () => {
    if (!text || !findStr) return;
    try {
      if (useRegex) {
        const re = new RegExp(findStr, "g");
        const next = text.replace(re, replaceStr);
        setText(next);
        flash("Regex replace applied");
      } else {
        setText(text.split(findStr).join(replaceStr));
        flash("Replace all applied");
      }
    } catch {
      flash("Invalid regular expression");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Trim spaces", fn: (v: string) => v.split("\n").map((l) => l.trim().replace(/[ \t]+/g, " ")).join("\n") },
          { label: "Remove empty lines", fn: (v: string) => v.split("\n").filter((l) => l.trim().length > 0).join("\n") },
          { label: "Remove duplicate lines", fn: (v: string) => Array.from(new Set(v.split("\n"))).join("\n") },
          { label: "Sort lines A–Z", fn: (v: string) => v.split("\n").sort((a, b) => a.localeCompare(b)).join("\n") },
          { label: "Sort lines Z–A", fn: (v: string) => v.split("\n").sort((a, b) => b.localeCompare(a)).join("\n") },
          { label: "Sort by length", fn: (v: string) => v.split("\n").sort((a, b) => a.length - b.length).join("\n") },
          { label: "Strip HTML tags", fn: (v: string) => stripHtmlTags(v) },
          { label: "Add line numbers", fn: (v: string) => v.split("\n").map((l, i) => `${i + 1}. ${l}`).join("\n") },
          { label: "Normalize quotes", fn: (v: string) => v.replace(/[“”]/g, '"').replace(/[‘’]/g, "'") },
        ].map((action) => (
          <button
            key={action.label}
            type="button"
            disabled={!text}
            onClick={() => applyTransform(action.label, action.fn)}
            className="px-3.5 py-2 rounded-lg bg-[#0B0F1A] border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-[#7C3AED] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            {action.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-4">
          <label htmlFor="tf-find" className="block text-xs text-[#94A3B8] mb-1">
            {lang === "ar" ? "بحث عن" : lang === "fr" ? "Rechercher" : "Find"}
          </label>
          <input
            id="tf-find"
            value={findStr}
            onChange={(e) => setFindStr(e.target.value)}
            placeholder="term or regex"
            className="w-full rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white placeholder-[#475569]"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="tf-replace" className="block text-xs text-[#94A3B8] mb-1">
            {lang === "ar" ? "استبدال بـ" : lang === "fr" ? "Remplacer par" : "Replace with"}
          </label>
          <input
            id="tf-replace"
            value={replaceStr}
            onChange={(e) => setReplaceStr(e.target.value)}
            placeholder="replacement"
            className="w-full rounded-lg bg-[#070911] border border-[#1E263B] px-3 py-2 text-sm text-white placeholder-[#475569]"
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2 pb-2">
          <input
            id="tf-regex"
            type="checkbox"
            checked={useRegex}
            onChange={(e) => setUseRegex(e.target.checked)}
            className="rounded border-[#334155] bg-[#070911] accent-[#7C3AED]"
          />
          <label htmlFor="tf-regex" className="text-xs text-[#CBD5E1] cursor-pointer">
            Regex
          </label>
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            disabled={!text || !findStr}
            onClick={handleFindReplace}
            className="w-full py-2 px-4 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-40 text-white text-xs font-medium transition-colors"
          >
            {lang === "ar" ? "استبدال" : lang === "fr" ? "Appliquer" : "Replace all"}
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-[#94A3B8]">
            {notice ? <span className="text-[#A78BFA]">{notice}</span> : `${text.split("\n").filter(Boolean).length} non-empty lines`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copy(text)}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? t.common.copied : t.common.copy}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile("toolora-formatted.txt", text)}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              .txt
            </button>
            <button
              type="button"
              onClick={() => setText("")}
              disabled={!text}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1] hover:text-rose-300 disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.common.clearText}
            </button>
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Paste raw text, HTML snippets, or lists to clean, sort, or deduplicate..."
          className="w-full rounded-xl bg-[#0B0F1A] border border-[#1E263B] p-4 text-sm text-[#F8FAFC] placeholder-[#64748B] font-mono leading-relaxed focus:border-[#7C3AED] resize-y"
        />
      </div>
    </div>
  );
}
