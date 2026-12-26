import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";

interface AdSlotProps {
  slotId: string;
  onViewPricing?: () => void;
}

/**
 * Reserved advertising slot rendered ONLY for Free tier users.
 * Intentionally displays no fake advertisements — ready to bind to an ad network later.
 */
export function AdSlot({ slotId, onViewPricing }: AdSlotProps) {
  const { planTier } = useAuth();
  const { t } = useLanguage();

  if (planTier === "premium") {
    return null;
  }

  return (
    <aside
      aria-label={t.common.reservedAd}
      data-ad-slot={slotId}
      className="w-full rounded-xl border border-dashed border-[#24304A] bg-[#0B0F1A]/60 px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#94A3B8]">{t.common.reservedAd}</p>
        <p className="text-xs text-[#64748B] mt-0.5">{t.common.reservedAdNote}</p>
      </div>
      {onViewPricing && (
        <button
          type="button"
          onClick={onViewPricing}
          className="text-xs font-medium text-[#A78BFA] hover:text-white transition-colors whitespace-nowrap shrink-0 underline underline-offset-4"
        >
          {t.common.viewPricing}
        </button>
      )}
    </aside>
  );
}
