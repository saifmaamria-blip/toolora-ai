import React, { useState } from "react";
import { ArrowLeft, Bookmark, ChevronDown, Lock, ShieldCheck } from "lucide-react";
import type { ToolDefinition } from "../types";
import { CATEGORY_LABELS, TOOLS } from "../data/tools";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { ToolIcon } from "./ToolIcon";
import { AdSlot } from "./AdSlot";

interface ToolPageShellProps {
  tool: ToolDefinition;
  children: React.ReactNode;
  onNavigateHome: () => void;
  onNavigateTool: (slug: string) => void;
  onNavigatePricing: () => void;
}

export function ToolPageShell({
  tool,
  children,
  onNavigateHome,
  onNavigateTool,
  onNavigatePricing,
}: ToolPageShellProps) {
  const { lang, t } = useLanguage();
  const { isFavorite, toggleFavorite, planTier } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const fav = isFavorite(tool.slug);

  const related = TOOLS.filter(
    (other) => other.slug !== tool.slug && other.category === tool.category
  ).slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {t.common.backToTools}
          <span aria-hidden="true" className="mx-1 text-[#475569]">/</span>
          <span className="text-[#CBD5E1]">{CATEGORY_LABELS[tool.category][lang]}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#121829] border border-[#1E263B] flex items-center justify-center text-[#A78BFA] shrink-0">
                <ToolIcon name={tool.iconName} className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                {tool.title[lang]}
              </h1>
            </div>
            <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
              {tool.shortDescription[lang]}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8] pt-1">
              <span className="inline-flex items-center gap-1.5">
                {tool.processing === "local" ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#A78BFA]" />
                )}
                {tool.processing === "local" ? t.common.localProcessing : t.common.aiProcessing}
              </span>
              <span aria-hidden="true" className="text-[#475569]">·</span>
              <span>{planTier === "premium" ? tool.premiumLimitNote[lang] : tool.freeLimitNote[lang]}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(tool.slug, tool.category)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 self-start ${
              fav
                ? "border-[#7C3AED] bg-[#7C3AED]/15 text-[#DDD6FE]"
                : "border-[#1E263B] bg-[#0D111D] text-[#CBD5E1] hover:border-[#475569] hover:text-white"
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${fav ? "fill-current text-[#A78BFA]" : ""}`} />
            {fav ? t.common.favorited : t.common.addFavorite}
          </button>
        </div>
      </div>

      {/* Main Tool Workspace */}
      <section className="rounded-2xl bg-[#0D111D] border border-[#1E263B] p-5 sm:p-7">
        {children}
      </section>

      {/* Reserved Ad Space (hidden on Premium) */}
      <AdSlot slotId={`tool-${tool.slug}`} onViewPricing={onNavigatePricing} />

      {/* Instructions & FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2 border-t border-[#1E263B]">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-lg font-semibold text-white">{t.common.instructions}</h2>
          <ol className="space-y-3">
            {tool.instructions.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-[#CBD5E1] leading-relaxed">
                <span className="font-mono tabular-nums text-xs text-[#A78BFA] mt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step[lang]}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-semibold text-white">{t.common.faqs}</h2>
          <div className="divide-y divide-[#1E263B] border-y border-[#1E263B]">
            {tool.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-start text-sm font-medium text-white hover:text-[#DDD6FE] transition-colors"
                  >
                    <span>{faq.question[lang]}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#94A3B8] shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#94A3B8] leading-relaxed">
                      {faq.answer[lang]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="text-lg font-semibold text-white">{t.common.relatedTools}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onNavigateTool(item.slug)}
                className="text-start rounded-xl bg-[#0D111D] border border-[#1E263B] hover:border-[#7C3AED]/60 p-5 transition-colors group"
              >
                <ToolIcon name={item.iconName} className="w-5 h-5 text-[#A78BFA] mb-3" />
                <h3 className="text-sm font-semibold text-white group-hover:text-[#DDD6FE] transition-colors">
                  {item.title[lang]}
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1.5 line-clamp-2 leading-relaxed">
                  {item.shortDescription[lang]}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
