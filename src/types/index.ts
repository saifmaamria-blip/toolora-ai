export type Language = "en" | "ar" | "fr";

export type ToolCategory = "pdf" | "image" | "ai" | "text";

export type PlanTier = "free" | "premium";

export type ProcessingLocation = "local" | "ai";

export type LocalizedString = {
  en: string;
  ar: string;
  fr: string;
};

export interface ToolFaq {
  question: LocalizedString;
  answer: LocalizedString;
}

export interface ToolDefinition {
  slug: string;
  category: ToolCategory;
  processing: ProcessingLocation;
  title: LocalizedString;
  shortDescription: LocalizedString;
  seoTitle: LocalizedString;
  seoDescription: LocalizedString;
  instructions: LocalizedString[];
  faqs: ToolFaq[];
  freeLimitNote: LocalizedString;
  premiumLimitNote: LocalizedString;
  iconName:
    | "Layers"
    | "Scissors"
    | "Minimize2"
    | "ImagePlus"
    | "FileOutput"
    | "SlidersHorizontal"
    | "Maximize2"
    | "RefreshCw"
    | "Crop"
    | "AlignLeft"
    | "Languages"
    | "PenLine"
    | "ScanText"
    | "FileText"
    | "Hash"
    | "CaseSensitive"
    | "Wand2";
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  preferredLanguage: Language;
  planTier: PlanTier;
  aiUsageCount: number;
  aiUsageDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FavoriteItem {
  toolSlug: string;
  category: ToolCategory;
  createdAt?: unknown;
}

export interface HistoryEntry {
  id: string;
  toolSlug: string;
  category: ToolCategory;
  summary: string;
  fileCount: number;
  sizeBytes: number;
  createdAt?: { seconds?: number; toDate?: () => Date } | null;
}

export type AppRoute =
  | { view: "home" }
  | { view: "tool"; slug: string }
  | { view: "dashboard" }
  | { view: "pricing" }
  | { view: "about" }
  | { view: "contact" }
  | { view: "privacy" }
  | { view: "terms" }
  | { view: "not-found"; path: string };

export interface ServerQuotaSnapshot {
  tier: "guest" | PlanTier;
  used: number;
  limit: number;
  remaining: number;
  resetAt: string;
  isGuest: boolean;
}

export const GUEST_DAILY_AI_LIMIT = 5;
export const FREE_DAILY_AI_LIMIT = 15;
export const PREMIUM_DAILY_AI_LIMIT = 250;
export const FREE_BATCH_LIMIT = 3;
export const PREMIUM_BATCH_LIMIT = 10;
