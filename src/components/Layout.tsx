import React, { useState } from "react";
import { Globe, LogOut, Menu, X } from "lucide-react";
import type { AppRoute, Language } from "../types";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { TOOLS } from "../data/tools";

interface LayoutProps {
  route: AppRoute;
  onNavigate: (next: AppRoute, sectionId?: string) => void;
  children: React.ReactNode;
}

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "ar", label: "AR" },
  { code: "fr", label: "FR" },
];

export function Layout({ route, onNavigate, children }: LayoutProps) {
  const { lang, setLang, t } = useLanguage();
  const { user, signInWithGoogle, signOut, updateLanguagePreference, authError, clearAuthError } =
    useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLangChange = (code: Language) => {
    setLang(code);
    if (user) void updateLanguagePreference(code);
  };

  const navGo = (next: AppRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(next, sectionId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070911] text-[#F8FAFC]">
      <header className="sticky top-0 z-40 border-b border-[#1E263B]/80 bg-[#070911]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean wordmark */}
          <button
            type="button"
            onClick={() => navGo({ view: "home" })}
            className="text-lg font-semibold tracking-tight text-white hover:text-[#DDD6FE] transition-colors whitespace-nowrap shrink-0"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {t.brand}
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A3B8]">
            <button
              type="button"
              onClick={() => navGo({ view: "home" }, "tools-directory")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.tools}
            </button>
            <button
              type="button"
              onClick={() => navGo({ view: "tool", slug: "ai-summarize" })}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                route.view === "tool" && route.slug.startsWith("ai-") ? "text-white" : ""
              }`}
            >
              {t.nav.aiStudio}
            </button>
            <button
              type="button"
              onClick={() => navGo({ view: "pricing" })}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                route.view === "pricing" ? "text-white" : ""
              }`}
            >
              {t.nav.pricing}
            </button>
            <button
              type="button"
              onClick={() => navGo({ view: "dashboard" })}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                route.view === "dashboard" ? "text-white" : ""
              }`}
            >
              {t.nav.dashboard}
            </button>
          </nav>

          {/* Zone 3: Single primary auth action (plus mobile menu toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navGo({ view: "dashboard" })}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1E263B] bg-[#0D111D] hover:border-[#475569] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : null}
                  <span className="max-w-[100px] truncate">{user.displayName?.split(" ")[0] || "Account"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label={t.nav.signOut}
                  className="p-2 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#121829] transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.signIn}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden p-2 rounded-lg border border-[#1E263B] text-[#CBD5E1] hover:text-white"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#1E263B] bg-[#0B0F1A] px-4 py-4 space-y-3 animate-fade-in">
            <div className="flex flex-col space-y-1 text-sm font-medium">
              <button
                type="button"
                onClick={() => navGo({ view: "home" }, "tools-directory")}
                className="text-start py-2.5 px-3 rounded-lg text-[#CBD5E1] hover:bg-[#121829] hover:text-white"
              >
                {t.nav.tools}
              </button>
              <button
                type="button"
                onClick={() => navGo({ view: "tool", slug: "ai-summarize" })}
                className="text-start py-2.5 px-3 rounded-lg text-[#CBD5E1] hover:bg-[#121829] hover:text-white"
              >
                {t.nav.aiStudio}
              </button>
              <button
                type="button"
                onClick={() => navGo({ view: "pricing" })}
                className="text-start py-2.5 px-3 rounded-lg text-[#CBD5E1] hover:bg-[#121829] hover:text-white"
              >
                {t.nav.pricing}
              </button>
              <button
                type="button"
                onClick={() => navGo({ view: "dashboard" })}
                className="text-start py-2.5 px-3 rounded-lg text-[#CBD5E1] hover:bg-[#121829] hover:text-white"
              >
                {t.nav.dashboard}
              </button>
            </div>

            <div className="pt-3 border-t border-[#1E263B] flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#070911] border border-[#1E263B]">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => handleLangChange(opt.code)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      lang === opt.code ? "bg-[#7C3AED] text-white" : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    void signOut();
                    setMobileOpen(false);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#1E263B] text-xs font-medium text-[#CBD5E1]"
                >
                  {t.nav.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    void signInWithGoogle();
                    setMobileOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#7C3AED] text-white text-xs font-semibold"
                >
                  {t.nav.signIn}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {authError && (
        <div className="bg-rose-500/10 border-b border-rose-500/30 px-4 py-2.5 text-center text-xs text-rose-200 flex items-center justify-center gap-3">
          <span>{authError}</span>
          <button type="button" onClick={clearAuthError} className="underline hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#1E263B] bg-[#06080F] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-4">
              <p className="text-lg font-semibold text-white" style={{ fontFamily: "var(--font-display)" }}>
                {t.brand}
              </p>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-xs">
                {t.footer.tagline}
              </p>
              {/* Language Switcher */}
              <div className="inline-flex items-center gap-2 pt-1">
                <Globe className="w-4 h-4 text-[#94A3B8]" />
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D111D] border border-[#1E263B]">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => handleLangChange(opt.code)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        lang === opt.code
                          ? "bg-[#7C3AED] text-white"
                          : "text-[#94A3B8] hover:text-white"
                      }`}
                    >
                      {opt.code === "en" ? "English" : opt.code === "ar" ? "العربية" : "Français"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold text-white">{t.footer.product}</h3>
              <ul className="space-y-2 text-xs text-[#94A3B8]">
                {TOOLS.slice(0, 5).map((tool) => (
                  <li key={tool.slug}>
                    <button
                      type="button"
                      onClick={() => navGo({ view: "tool", slug: tool.slug })}
                      className="hover:text-white transition-colors"
                    >
                      {tool.title[lang]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold text-white">{t.nav.aiStudio}</h3>
              <ul className="space-y-2 text-xs text-[#94A3B8]">
                {TOOLS.filter((x) => x.category === "ai").map((tool) => (
                  <li key={tool.slug}>
                    <button
                      type="button"
                      onClick={() => navGo({ view: "tool", slug: tool.slug })}
                      className="hover:text-white transition-colors"
                    >
                      {tool.title[lang]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-white">{t.footer.legal}</h3>
              <ul className="space-y-2 text-xs text-[#94A3B8]">
                <li>
                  <button type="button" onClick={() => navGo({ view: "about" })} className="hover:text-white transition-colors">
                    {t.footer.about}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navGo({ view: "contact" })} className="hover:text-white transition-colors">
                    {t.footer.contact}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navGo({ view: "pricing" })} className="hover:text-white transition-colors">
                    {t.nav.pricing}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navGo({ view: "privacy" })} className="hover:text-white transition-colors">
                    {t.footer.privacy}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navGo({ view: "terms" })} className="hover:text-white transition-colors">
                    {t.footer.terms}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#1E263B]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
            <span>© {new Date().getFullYear()} Toolora AI. {t.footer.rights}</span>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" className="hover:text-[#CBD5E1] transition-colors">
                sitemap.xml
              </a>
              <span aria-hidden="true">·</span>
              <a href="/robots.txt" className="hover:text-[#CBD5E1] transition-colors">
                robots.txt
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
