import { useState } from "react";
import { Check, Info } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";

export function PricingPage() {
  const { t } = useLanguage();
  const { planTier } = useAuth();
  const [annual, setAnnual] = useState(true);
  const [showArchNote, setShowArchNote] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
          {t.pricing.title}
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
          {t.pricing.subtitle}
        </p>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0D111D] border border-[#1E263B] mt-2">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              !annual ? "bg-[#7C3AED] text-white" : "text-[#94A3B8] hover:text-white"
            }`}
          >
            {t.pricing.monthly}
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              annual ? "bg-[#7C3AED] text-white" : "text-[#94A3B8] hover:text-white"
            }`}
          >
            {t.pricing.annual}
          </button>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="rounded-2xl bg-[#0D111D] border border-[#1E263B] p-8 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-white">{t.pricing.freeName}</h2>
              <p className="text-sm text-[#94A3B8] mt-1">{t.pricing.freeTag}</p>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold text-white tabular-nums">{t.pricing.freePrice}</span>
              <span className="text-sm text-[#94A3B8]">{t.pricing.freePeriod}</span>
            </div>
            <ul className="space-y-3 text-sm text-[#CBD5E1] pt-2">
              {t.pricing.rows.slice(0, 4).map((r) => (
                <li key={r.feature} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" />
                  <span>{r.feature}: <strong className="text-white font-medium">{r.free}</strong></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="w-full py-3 px-5 rounded-lg border border-[#1E263B] text-center text-xs font-medium text-[#CBD5E1]">
            {planTier === "free" ? t.pricing.freeCta : "Available"}
          </div>
        </div>

        <div className="rounded-2xl bg-[#101627] border border-[#7C3AED] p-8 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-white">{t.pricing.proName}</h2>
              <p className="text-sm text-[#94A3B8] mt-1">{t.pricing.proTag}</p>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold text-white tabular-nums">
                {annual ? t.pricing.proAnnualPrice : t.pricing.proMonthlyPrice}
              </span>
              <span className="text-sm text-[#94A3B8]">{t.pricing.proPeriod}</span>
            </div>
            <ul className="space-y-3 text-sm text-[#CBD5E1] pt-2">
              {t.pricing.rows.slice(0, 4).map((r) => (
                <li key={r.feature} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                  <span>{r.feature}: <strong className="text-white font-medium">{r.pro}</strong></span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setShowArchNote(true)}
            className="w-full py-3 px-5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition-colors"
          >
            {planTier === "premium" ? "Active Premium plan" : t.pricing.proCta}
          </button>
        </div>
      </div>

      {showArchNote && (
        <div className="rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/10 p-5 flex items-start gap-3 animate-fade-in">
          <Info className="w-5 h-5 text-[#A78BFA] shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-white">{t.pricing.paymentNoticeTitle}</p>
            <p className="text-[#CBD5E1] leading-relaxed">{t.pricing.paymentNoticeBody}</p>
          </div>
        </div>
      )}

      {/* Comparison Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{t.pricing.compareTitle}</h2>
        <div className="overflow-x-auto rounded-xl border border-[#1E263B] bg-[#0D111D]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1E263B] text-xs text-[#94A3B8]">
                <th className="py-3.5 px-5 text-start font-medium">Capability</th>
                <th className="py-3.5 px-5 text-end font-medium">{t.pricing.freeName}</th>
                <th className="py-3.5 px-5 text-end font-medium text-[#A78BFA]">{t.pricing.proName}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E263B]/60">
              {t.pricing.rows.map((row) => (
                <tr key={row.feature} className="hover:bg-[#121829]/50">
                  <td className="py-3.5 px-5 text-[#E2E8F0]">{row.feature}</td>
                  <td className="py-3.5 px-5 text-end text-[#94A3B8] tabular-nums">{row.free}</td>
                  <td className="py-3.5 px-5 text-end text-white font-medium tabular-nums">{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
