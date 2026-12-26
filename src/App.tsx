import { useEffect, useState } from "react";
import type { AppRoute } from "./types";
import { getToolBySlug } from "./data/tools";
import { applySeoForRoute } from "./lib/seo";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";
import { HomePage } from "./components/HomePage";
import { ToolPageShell } from "./components/ToolPageShell";
import { DashboardPage } from "./components/DashboardPage";
import { PricingPage } from "./components/PricingPage";
import {
  AboutPage,
  ContactPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from "./components/InfoPages";
import {
  CompressPdfTool,
  ExtractPdfPagesTool,
  ImagesToPdfTool,
  MergePdfTool,
  SplitPdfTool,
} from "./components/tools/PdfTools";
import {
  CompressImageTool,
  ConvertImageTool,
  CropImageTool,
  ResizeImageTool,
} from "./components/tools/ImageTools";
import {
  AiOcrTool,
  AiRewriteTool,
  AiSummarizeTool,
  AiTranslateTool,
} from "./components/tools/AiTools";
import {
  CaseConverterTool,
  CharacterCounterTool,
  TextFormatterTool,
  WordCounterTool,
} from "./components/tools/TextTools";

function parsePathname(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") return { view: "home" };
  if (clean === "/dashboard") return { view: "dashboard" };
  if (clean === "/pricing") return { view: "pricing" };
  if (clean === "/about") return { view: "about" };
  if (clean === "/contact") return { view: "contact" };
  if (clean === "/privacy") return { view: "privacy" };
  if (clean === "/terms") return { view: "terms" };
  if (clean.startsWith("/tools/")) {
    const slug = clean.slice("/tools/".length);
    if (getToolBySlug(slug)) return { view: "tool", slug };
  }
  return { view: "not-found", path: clean };
}

function routeToPath(route: AppRoute): string {
  switch (route.view) {
    case "home":
      return "/";
    case "tool":
      return `/tools/${route.slug}`;
    case "dashboard":
      return "/dashboard";
    case "pricing":
      return "/pricing";
    case "about":
      return "/about";
    case "contact":
      return "/contact";
    case "privacy":
      return "/privacy";
    case "terms":
      return "/terms";
    case "not-found":
      return route.path;
  }
}

function renderToolContent(slug: string) {
  switch (slug) {
    case "merge-pdf":
      return <MergePdfTool />;
    case "split-pdf":
      return <SplitPdfTool />;
    case "compress-pdf":
      return <CompressPdfTool />;
    case "images-to-pdf":
      return <ImagesToPdfTool />;
    case "extract-pdf-pages":
      return <ExtractPdfPagesTool />;
    case "compress-image":
      return <CompressImageTool />;
    case "resize-image":
      return <ResizeImageTool />;
    case "convert-image":
      return <ConvertImageTool />;
    case "crop-image":
      return <CropImageTool />;
    case "ai-summarize":
      return <AiSummarizeTool />;
    case "ai-translate":
      return <AiTranslateTool />;
    case "ai-rewrite":
      return <AiRewriteTool />;
    case "ai-ocr":
      return <AiOcrTool />;
    case "word-counter":
      return <WordCounterTool />;
    case "character-counter":
      return <CharacterCounterTool />;
    case "case-converter":
      return <CaseConverterTool />;
    case "text-formatter":
      return <TextFormatterTool />;
    default:
      return null;
  }
}

function TooloraApp() {
  const { lang } = useLanguage();
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== "undefined" ? parsePathname(window.location.pathname) : { view: "home" }
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    applySeoForRoute(route, lang);
  }, [route, lang]);

  const navigate = (next: AppRoute, sectionId?: string) => {
    const path = routeToPath(next);
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setRoute(next);
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  let content = null;
  if (route.view === "home") {
    content = (
      <HomePage
        onOpenTool={(slug) => navigate({ view: "tool", slug })}
        onNavigatePricing={() => navigate({ view: "pricing" })}
      />
    );
  } else if (route.view === "tool") {
    const tool = getToolBySlug(route.slug);
    content = tool ? (
      <ToolPageShell
        tool={tool}
        onNavigateHome={() => navigate({ view: "home" }, "tools-directory")}
        onNavigateTool={(slug) => navigate({ view: "tool", slug })}
        onNavigatePricing={() => navigate({ view: "pricing" })}
      >
        {renderToolContent(tool.slug)}
      </ToolPageShell>
    ) : (
      <NotFoundPage path={`/tools/${route.slug}`} onNavigate={navigate} />
    );
  } else if (route.view === "dashboard") {
    content = (
      <DashboardPage
        onOpenTool={(slug) => navigate({ view: "tool", slug })}
        onNavigateHome={() => navigate({ view: "home" }, "tools-directory")}
        onNavigatePricing={() => navigate({ view: "pricing" })}
      />
    );
  } else if (route.view === "pricing") {
    content = <PricingPage />;
  } else if (route.view === "about") {
    content = <AboutPage onNavigate={navigate} />;
  } else if (route.view === "contact") {
    content = <ContactPage onNavigate={navigate} />;
  } else if (route.view === "privacy") {
    content = <PrivacyPage onNavigate={navigate} />;
  } else if (route.view === "terms") {
    content = <TermsPage onNavigate={navigate} />;
  } else {
    content = <NotFoundPage path={route.path} onNavigate={navigate} />;
  }

  return (
    <Layout route={route} onNavigate={navigate}>
      {content}
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <TooloraApp />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
