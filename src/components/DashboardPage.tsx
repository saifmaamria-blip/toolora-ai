import { useMemo, useState } from "react";
import { ArrowRight, Bookmark, Trash2 } from "lucide-react";
import type { Language } from "../types";
import { getToolBySlug } from "../data/tools";
import { formatBytes } from "../lib/textUtils";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { ToolIcon } from "./ToolIcon";

interface DashboardPageProps {
  onOpenTool: (slug: string) => void;
  onNavigateHome: () => void;
  onNavigatePricing: () => void;
}

export function DashboardPage({
  onOpenTool,
  onNavigateHome,
  onNavigatePricing,
}: DashboardPageProps) {
  const {
    user,
    authReady,
    favorites,
    history,
    planTier,
    aiUsageToday,
    dailyAiLimit,
    signInWithGoogle,
    deleteHistoryEntry,
    clearAllHistory,
    deleteAccount,
    updateLanguagePreference,
  } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [filterText, setFilterText] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);

  const filteredHistory = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (entry) =>
        entry.summary.toLowerCase().includes(q) ||
        entry.toolSlug.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
    );
  }, [history, filterText]);

  const handleLang = (next: Language) => {
    setLang(next);
    if (user) void updateLanguagePreference(next);
  };

  if (!authReady) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-[#94A3B8]">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 animate-fade-in">
        <div className="rounded-2xl bg-[#0D111D] border border-[#1E263B] p-8 sm:p-10 text-center space-y-5">
          <h1 className="text-2xl font-semibold text-white">{t.dashboard.signInTitle}</h1>
          <p className="text-sm text-[#94A3B8] leading-relaxed">{t.dashboard.signInDesc}</p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 px-5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-colors"
          >
            {t.dashboard.signInBtn}
          </button>
        </div>
      </div>
    );
  }

  const usageRatio = Math.min(1, aiUsageToday / Math.max(1, dailyAiLimit));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user.photoURL && (
            <img
              src={user.photoURL}
              alt={user.displayName || "User avatar"}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full border border-[#1E263B] object-cover"
            />
          )}
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white">
              {user.displayName || t.dashboard.title}
            </h1>
            <p className="text-sm text-[#94A3B8]">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNavigatePricing}
          className="px-4 py-2 rounded-lg border border-[#334155] hover:border-[#7C3AED] text-xs font-medium text-white self-start sm:self-auto"
        >
          {t.common.viewPricing}
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-5 space-y-1">
          <p className="text-xs text-[#94A3B8]">{t.dashboard.planLabel}</p>
          <p className="text-2xl font-semibold text-white capitalize">
            {planTier === "premium" ? t.common.premium : t.common.free}
          </p>
        </div>

        <div className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#94A3B8]">{t.dashboard.aiUsageLabel}</span>
            <span className="font-mono tabular-nums text-[#A78BFA]">
              {aiUsageToday} / {dailyAiLimit}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#121829] overflow-hidden">
            <div
              className="h-full bg-[#7C3AED] origin-left rtl:origin-right transition-transform duration-200"
              style={{ transform: `scaleX(${usageRatio})` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-5 space-y-2">
          <p className="text-xs text-[#94A3B8]">{t.dashboard.languagePref}</p>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#070911] border border-[#1E263B]">
            {(["en", "ar", "fr"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLang(code)}
                className={`px-3 py-1 rounded text-xs font-medium ${
                  lang === code ? "bg-[#7C3AED] text-white" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                {code === "en" ? "EN" : code === "ar" ? "AR" : "FR"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Favorites */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{t.dashboard.favoritesLabel}</h2>
          <span className="text-xs font-mono tabular-nums text-[#94A3B8]">{favorites.length}</span>
        </div>
        {favorites.length === 0 ? (
          <div className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-8 text-center space-y-3">
            <Bookmark className="w-6 h-6 text-[#64748B] mx-auto" />
            <p className="text-sm text-[#94A3B8] max-w-md mx-auto">{t.dashboard.noFavorites}</p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium"
            >
              {t.dashboard.browseTools}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((fav) => {
              const tool = getToolBySlug(fav.toolSlug);
              if (!tool) return null;
              return (
                <button
                  key={fav.toolSlug}
                  type="button"
                  onClick={() => onOpenTool(tool.slug)}
                  className="text-start rounded-xl bg-[#0D111D] border border-[#1E263B] hover:border-[#7C3AED] p-5 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ToolIcon name={tool.iconName} className="w-5 h-5 text-[#A78BFA] shrink-0" />
                    <span className="text-sm font-medium text-white truncate">{tool.title[lang]}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] rtl:rotate-180 shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Operations History */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">{t.dashboard.historyLabel}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">{t.dashboard.clearHistoryNote}</p>
          </div>
          {history.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder={t.dashboard.filterHistory}
                className="rounded-lg bg-[#0D111D] border border-[#1E263B] px-3 py-2 text-xs text-white placeholder-[#64748B] w-full sm:w-56"
              />
              {confirmClear ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      void clearAllHistory();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium whitespace-nowrap"
                  >
                    {lang === "ar" ? "تأكيد المسح" : lang === "fr" ? "Confirmer" : "Confirm clear"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-2 rounded-lg border border-[#1E263B] text-[#CBD5E1] text-xs whitespace-nowrap"
                  >
                    {lang === "ar" ? "إلغاء" : lang === "fr" ? "Annuler" : "Cancel"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="px-3 py-2 rounded-lg border border-[#1E263B] text-xs text-[#94A3B8] hover:text-rose-300 hover:border-rose-500/40 whitespace-nowrap"
                >
                  {lang === "ar" ? "مسح السجل" : lang === "fr" ? "Tout effacer" : "Clear all"}
                </button>
              )}
            </div>
          )}
        </div>

        {filteredHistory.length === 0 ? (
          <div className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-8 text-center text-sm text-[#94A3B8]">
            {t.dashboard.noHistory}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#1E263B] bg-[#0D111D]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1E263B] text-xs text-[#94A3B8]">
                  <th className="py-3 px-4 text-start font-medium">Tool</th>
                  <th className="py-3 px-4 text-start font-medium">Summary</th>
                  <th className="py-3 px-4 text-end font-medium">Size</th>
                  <th className="py-3 px-4 text-end font-medium">Date</th>
                  <th className="py-3 px-4 text-end font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E263B]/60">
                {filteredHistory.map((entry) => {
                  const tool = getToolBySlug(entry.toolSlug);
                  const dateLabel = entry.createdAt?.toDate
                    ? entry.createdAt.toDate().toLocaleDateString()
                    : "Just now";
                  return (
                    <tr key={entry.id} className="hover:bg-[#121829]/60">
                      <td className="py-3 px-4 font-medium text-white whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenTool(entry.toolSlug)}
                          className="hover:text-[#A78BFA] transition-colors"
                        >
                          {tool ? tool.title[lang] : entry.toolSlug}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-[#CBD5E1] max-w-xs truncate">{entry.summary}</td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums text-[#94A3B8] whitespace-nowrap">
                        {entry.sizeBytes > 0 ? formatBytes(entry.sizeBytes) : "—"}
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums text-xs text-[#64748B] whitespace-nowrap">
                        {dateLabel}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          aria-label={t.dashboard.deleteEntry}
                          onClick={() => void deleteHistoryEntry(entry.id)}
                          className="p-1.5 rounded text-[#64748B] hover:text-rose-300 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Account Deletion (server-side recursive cleanup) */}
      <section className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-white">
              {lang === "ar" ? "حذف الحساب والبيانات" : lang === "fr" ? "Supprimer le compte et les données" : "Delete account & data"}
            </h2>
            <p className="text-xs text-[#94A3B8] max-w-xl leading-relaxed">
              {lang === "ar"
                ? "يحذف حسابك وجميع المفضلة وسجل العمليات من الخادم بشكل نهائي (يتطلب تسجيل دخول حديث)."
                : lang === "fr"
                  ? "Supprime définitivement votre compte, vos favoris et votre historique via le serveur (reconnexion récente requise)."
                  : "Permanently deletes your account profile, saved favorites, and history records via our authenticated server cleanup endpoint (requires a recent sign-in)."}
            </p>
          </div>
          {confirmDeleteAccount ? (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={async () => {
                  setDeletingAccount(true);
                  setDeleteAccountError(null);
                  const res = await deleteAccount();
                  if (!res.ok) {
                    setDeleteAccountError(res.error || "Account deletion failed.");
                    setDeletingAccount(false);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-medium whitespace-nowrap"
              >
                {deletingAccount
                  ? t.common.processing
                  : lang === "ar"
                    ? "تأكيد حذف الحساب"
                    : lang === "fr"
                      ? "Confirmer la suppression"
                      : "Confirm delete account"}
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => {
                  setConfirmDeleteAccount(false);
                  setDeleteAccountError(null);
                }}
                className="px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs text-[#CBD5E1] whitespace-nowrap"
              >
                {lang === "ar" ? "إلغاء" : lang === "fr" ? "Annuler" : "Cancel"}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setConfirmDeleteAccount(true);
                setDeleteAccountError(null);
              }}
              className="px-4 py-2 rounded-lg border border-rose-500/40 text-xs font-medium text-rose-300 hover:bg-rose-500/10 whitespace-nowrap self-start sm:self-auto"
            >
              {lang === "ar" ? "حذف الحساب" : lang === "fr" ? "Supprimer le compte" : "Delete account"}
            </button>
          )}
        </div>
        {deleteAccountError && (
          <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-4 py-2.5">
            {deleteAccountError}
          </p>
        )}
      </section>
    </div>
  );
}
