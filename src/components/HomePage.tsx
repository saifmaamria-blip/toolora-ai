import { useMemo, useState } from "react";
import { ArrowRight, Bookmark, Globe, Lock, Search, ShieldCheck } from "lucide-react";
import type { ToolCategory } from "../types";
import { CATEGORY_LABELS, TOOLS } from "../data/tools";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { ToolIcon } from "./ToolIcon";
import { AdSlot } from "./AdSlot";

const HERO_IMG = "/src/assets/images/hero_toolora_workspace_1798305244265.jpg";
const PDF_IMG = "/src/assets/images/showcase_pdf_engine_1798305244093.jpg";
const IMG_IMG = "/src/assets/images/showcase_image_studio_1798305246598.jpg";
const AI_IMG = "/src/assets/images/showcase_ai_linguistics_1798305244145.jpg";

interface HomePageProps {
  onOpenTool: (slug: string) => void;
  onNavigatePricing: () => void;
}

export function HomePage({ onOpenTool, onNavigatePricing }: HomePageProps) {
  const { lang, setLang, t } = useLanguage();
  const { isFavorite, toggleFavorite } = useAuth();
  const [filter, setFilter] = useState<"all" | ToolCategory>("all");
  const [query, setQuery] = useState("");

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (filter !== "all" && tool.category !== filter) return false;
      if (!q) return true;
      return (
        tool.title.en.toLowerCase().includes(q) ||
        tool.title.ar.toLowerCase().includes(q) ||
        tool.title.fr.toLowerCase().includes(q) ||
        tool.shortDescription[lang].toLowerCase().includes(q) ||
        tool.slug.includes(q)
      );
    });
  }, [filter, query, lang]);

  const scrollToTools = (cat?: "all" | ToolCategory) => {
    if (cat) setFilter(cat);
    document.getElementById("tools-directory")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#1E263B]/70">
        <div className="absolute inset-0 z-0">
          <img
            src={HERO_IMG}
            alt="Toolora AI architectural dark glass planes"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070911] via-[#070911]/75 to-[#070911]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070911]/95 via-[#070911]/60 to-transparent rtl:bg-gradient-to-l" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#A78BFA] font-medium">
              <span>{t.hero.eyebrow}</span>
              <span aria-hidden="true" className="text-[#475569]">·</span>
              <div className="inline-flex items-center gap-1.5 text-[#CBD5E1]">
                <Globe className="w-3.5 h-3.5" />
                {(["en", "ar", "fr"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2 py-0.5 rounded text-xs transition-colors ${
                      lang === code ? "bg-[#7C3AED] text-white" : "hover:text-white text-[#94A3B8]"
                    }`}
                  >
                    {code === "en" ? "EN" : code === "ar" ? "العربية" : "FR"}
                  </button>
                ))}
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight leading-[1.08]">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollToTools("all")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => onOpenTool("ai-summarize")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#334155] bg-[#0D111D]/80 hover:border-[#8B5CF6] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.ctaSecondary}
              </button>
            </div>
          </div>

          {/* Live Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-14 pt-8 border-t border-[#1E263B]/80 max-w-3xl">
            <div>
              <p className="text-2xl font-semibold text-white tabular-nums">17</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">Live utilities</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white tabular-nums">13</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">Browser-local tools</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white tabular-nums">4</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">Gemini AI tools</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white tabular-nums">3</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">EN · AR (RTL) · FR</p>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Interactive Tool Directory */}
      <section id="tools-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              {t.nav.tools}
            </h2>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0D111D] border border-[#1E263B]">
              {(["all", "pdf", "image", "ai", "text"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === cat
                      ? "bg-[#7C3AED] text-white"
                      : "text-[#94A3B8] hover:text-white"
                  }`}
                >
                  {t.categories[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#64748B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full rounded-xl bg-[#0D111D] border border-[#1E263B] ps-10 pe-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#7C3AED]"
            />
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="rounded-xl border border-[#1E263B] bg-[#0D111D] py-16 text-center text-sm text-[#94A3B8]">
            {t.common.noResults}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTools.map((tool) => {
              const fav = isFavorite(tool.slug);
              return (
                <div
                  key={tool.slug}
                  className="group rounded-xl bg-[#0D111D] border border-[#1E263B] hover:border-[#7C3AED]/70 p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#121829] border border-[#1E263B] flex items-center justify-center text-[#A78BFA] shrink-0">
                        <ToolIcon name={tool.iconName} className="w-5 h-5" />
                      </div>
                      <button
                        type="button"
                        aria-label={fav ? t.common.favorited : t.common.addFavorite}
                        onClick={() => void toggleFavorite(tool.slug, tool.category)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#A78BFA] transition-colors"
                      >
                        <Bookmark className={`w-4 h-4 ${fav ? "fill-[#A78BFA] text-[#A78BFA]" : ""}`} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTool(tool.slug)}
                      className="text-start block w-full space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#64748B]">
                        <span>{CATEGORY_LABELS[tool.category][lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tool.processing === "local" ? "Local" : "Gemini AI"}</span>
                      </div>
                      <h3 className="text-base font-semibold text-white group-hover:text-[#DDD6FE] transition-colors">
                        {tool.title[lang]}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                        {tool.shortDescription[lang]}
                      </p>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTool(tool.slug)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] group-hover:text-white transition-colors pt-2 border-t border-[#1E263B]/70"
                  >
                    <span>{lang === "ar" ? "فتح الأداة" : lang === "fr" ? "Ouvrir l'outil" : "Open tool"}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <AdSlot slotId="home-below-tools" onViewPricing={onNavigatePricing} />
      </section>

      {/* Visual Pillar Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
          {t.pillars.title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {[
            {
              img: PDF_IMG,
              alt: "Layered frosted navy glass sheets representing PDF processing",
              title: t.pillars.pdfTitle,
              desc: t.pillars.pdfDesc,
              cat: "pdf" as const,
            },
            {
              img: IMG_IMG,
              alt: "Precision matte black prism and optical ring representing image studio",
              title: t.pillars.imageTitle,
              desc: t.pillars.imageDesc,
              cat: "image" as const,
            },
            {
              img: AI_IMG,
              alt: "Curved anodized aluminum ribbon representing AI linguistics",
              title: t.pillars.aiTitle,
              desc: t.pillars.aiDesc,
              cat: "ai" as const,
            },
          ].map((pillar) => (
            <button
              key={pillar.cat}
              type="button"
              onClick={() => scrollToTools(pillar.cat)}
              className="text-start rounded-2xl overflow-hidden bg-[#0D111D] border border-[#1E263B] hover:border-[#7C3AED]/60 flex flex-col transition-colors group"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B0F1A]">
                <img
                  src={pillar.img}
                  alt={pillar.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-white">{pillar.title}</h3>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{pillar.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] pt-2">
                  {CATEGORY_LABELS[pillar.cat][lang]}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Privacy & Architecture Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#0D111D] border border-[#1E263B] p-8 sm:p-12 space-y-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              {t.homePrivacy.title}
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
              {t.homePrivacy.desc}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#1E263B]">
            <div className="space-y-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">{t.homePrivacy.item1Title}</h3>
              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">{t.homePrivacy.item1Desc}</p>
            </div>
            <div className="space-y-2">
              <Lock className="w-5 h-5 text-[#A78BFA]" />
              <h3 className="text-sm font-semibold text-white">{t.homePrivacy.item2Title}</h3>
              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">{t.homePrivacy.item2Desc}</p>
            </div>
            <div className="space-y-2">
              <Globe className="w-5 h-5 text-sky-400" />
              <h3 className="text-sm font-semibold text-white">{t.homePrivacy.item3Title}</h3>
              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">{t.homePrivacy.item3Desc}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
