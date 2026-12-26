export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  bytesUtf8: number;
  codePoints: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  topKeywords: { word: string; count: number; density: number }[];
}

const STOP_WORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "her", "was", "one", "our", "out",
  "with", "that", "this", "from", "have", "been", "they", "will", "would", "there", "their", "what",
  "about", "which", "when", "make", "like", "just", "into", "your", "some", "them", "than", "then",
  "les", "des", "une", "est", "dans", "pour", "par", "plus", "sur", "que", "qui", "pas", "avec",
  "من", "في", "على", "إلى", "عن", "مع", "هذا", "هذه", "التي", "الذي", "كان", "أن", "لا", "ما",
]);

export function analyzeText(input: string): TextStats {
  const trimmed = input.trim();
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s+/g, "").length;
  const bytesUtf8 = new TextEncoder().encode(input).length;
  const codePoints = Array.from(input).length;
  const lines = input.length === 0 ? 0 : input.split(/\r\n|\r|\n/).length;

  const wordsArr = trimmed
    ? trimmed.split(/[\s\u200B]+/).filter((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length > 0)
    : [];
  const words = wordsArr.length;

  const sentences = trimmed
    ? trimmed.split(/[.!?؟。]+/).filter((s) => s.trim().length > 0).length
    : 0;

  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
    : 0;

  const readingTimeMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 225));
  const speakingTimeMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 135));

  const counts = new Map<string, number>();
  for (const raw of wordsArr) {
    const clean = raw.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
    counts.set(clean, (counts.get(clean) ?? 0) + 1);
  }

  const topKeywords = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({
      word,
      count,
      density: words > 0 ? Math.round((count / words) * 1000) / 10 : 0,
    }));

  return {
    words,
    characters,
    charactersNoSpaces,
    bytesUtf8,
    codePoints,
    sentences,
    paragraphs,
    lines,
    readingTimeMinutes,
    speakingTimeMinutes,
    topKeywords,
  };
}

export type CaseMode =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "alternating"
  | "inverse";

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function convertCase(input: string, mode: CaseMode): string {
  switch (mode) {
    case "upper":
      return input.toUpperCase();
    case "lower":
      return input.toLowerCase();
    case "title":
      return input
        .toLowerCase()
        .replace(/(^|[^\p{L}\p{N}])(\p{L})/gu, (_m, prefix: string, ch: string) => prefix + ch.toUpperCase());
    case "sentence":
      return input
        .toLowerCase()
        .replace(/(^\s*\p{L}|[.!?؟]\s+\p{L})/gu, (match) => match.toUpperCase());
    case "camel": {
      const words = splitWords(input);
      return words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join("");
    }
    case "pascal":
      return splitWords(input)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join("");
    case "snake":
      return splitWords(input).map((w) => w.toLowerCase()).join("_");
    case "kebab":
      return splitWords(input).map((w) => w.toLowerCase()).join("-");
    case "constant":
      return splitWords(input).map((w) => w.toUpperCase()).join("_");
    case "alternating":
      return Array.from(input)
        .map((ch, idx) => (idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
        .join("");
    case "inverse":
      return Array.from(input)
        .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
        .join("");
  }
}

export function stripHtmlTags(input: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(input, "text/html");
  return doc.body.textContent ?? "";
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? Math.round(val) : val.toFixed(1)} ${units[idx]}`;
}
