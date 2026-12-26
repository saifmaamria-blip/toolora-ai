import type { AppRoute, Language } from "../types";
import { getToolBySlug } from "../data/tools";

const BASE_TITLE = "Toolora AI – Free Online PDF, Image, Text & AI Tools";
const BASE_DESC =
  "Merge, split, compress PDFs, edit images, format text, and summarize, translate, rewrite, or extract text with AI. Fast, private, browser-first tools.";
const OG_IMAGE_PATH = "/src/assets/images/toolora_og_preview_1798306755147.jpg";

function upsertMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(url: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", url);
}

function updateJsonLd(payload: Record<string, unknown>) {
  let el = document.querySelector<HTMLScriptElement>("#toolora-jsonld");
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "toolora-jsonld";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(payload);
}

export function applySeoForRoute(route: AppRoute, lang: Language) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const canonical =
    typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "/";
  const ogImageUrl = origin ? `${origin}${OG_IMAGE_PATH}` : OG_IMAGE_PATH;

  let title = BASE_TITLE;
  let description = BASE_DESC;
  let robots = "index, follow";
  let jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Toolora AI",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "All",
    description: BASE_DESC,
    url: canonical,
    image: ogImageUrl,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  if (route.view === "tool") {
    const tool = getToolBySlug(route.slug);
    if (tool) {
      title = tool.seoTitle[lang];
      description = tool.seoDescription[lang];
      jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareApplication",
            name: `${tool.title[lang]} – Toolora AI`,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "All",
            description,
            url: canonical,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          {
            "@type": "FAQPage",
            mainEntity: tool.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question[lang],
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer[lang],
              },
            })),
          },
        ],
      };
    }
  } else if (route.view === "dashboard") {
    robots = "noindex, follow";
    title =
      lang === "ar"
        ? "لوحة التحكم – Toolora AI"
        : lang === "fr"
          ? "Tableau de bord – Toolora AI"
          : "Dashboard – Toolora AI";
    description =
      lang === "ar"
        ? "أدر مفضلتك وسجل عملياتك وحدود الاستخدام اليومية."
        : lang === "fr"
          ? "Gérez vos favoris, votre historique et votre quota quotidien."
          : "Manage your favorite tools, recent operations, and daily AI usage limits.";
  } else if (route.view === "pricing") {
    title =
      lang === "ar"
        ? "الخطط والأسعار – Toolora AI"
        : lang === "fr"
          ? "Tarifs et plans – Toolora AI"
          : "Pricing & Plans – Toolora AI";
    description =
      lang === "ar"
        ? "قارن بين الخطة المجانية والمميزة في Toolora AI."
        : lang === "fr"
          ? "Comparez les offres Gratuit et Premium de Toolora AI."
          : "Compare Toolora AI Free and Premium plans for higher AI limits, batch processing, and ad-free tools.";
  } else if (route.view === "about") {
    title =
      lang === "ar"
        ? "حول Toolora AI – أدوات متصفح سريعة وخاصة"
        : lang === "fr"
          ? "À propos de Toolora AI – Outils web rapides et privés"
          : "About Toolora AI – Fast, Private Browser Tools";
    description =
      lang === "ar"
        ? "تعرّف على كيفية معالجة Toolora AI لملفات PDF والصور والنصوص محلياً في متصفحك."
        : lang === "fr"
          ? "Découvrez comment Toolora AI traite vos PDF, images et textes localement dans votre navigateur."
          : "Learn how Toolora AI processes PDF, image, and text files locally in your browser.";
  } else if (route.view === "contact") {
    title =
      lang === "ar"
        ? "تواصل معنا – Toolora AI"
        : lang === "fr"
          ? "Contact – Toolora AI"
          : "Contact – Toolora AI";
    description =
      lang === "ar"
        ? "تواصل مع فريق دعم Toolora AI للأسئلة أو ملاحظات الخصوصية أو الأخطاء."
        : lang === "fr"
          ? "Contactez l'équipe Toolora AI pour le support, la confidentialité ou le signalement de bugs."
          : "Reach the Toolora AI support team for help, privacy questions, or bug reports.";
  } else if (route.view === "privacy") {
    title =
      lang === "ar"
        ? "سياسة الخصوصية – Toolora AI"
        : lang === "fr"
          ? "Politique de confidentialité – Toolora AI"
          : "Privacy Policy – Toolora AI";
    description =
      "How Toolora AI protects your files, keeps processing browser-first, enforces ephemeral AI quotas, and handles account metadata.";
  } else if (route.view === "terms") {
    title =
      lang === "ar"
        ? "شروط الاستخدام – Toolora AI"
        : lang === "fr"
          ? "Conditions d'utilisation – Toolora AI"
          : "Terms of Service – Toolora AI";
    description = "Terms governing use of Toolora AI browser tools, accounts, daily AI quotas, and service limits.";
  } else if (route.view === "not-found") {
    robots = "noindex, follow";
    title =
      lang === "ar"
        ? "الصفحة غير موجودة (404) – Toolora AI"
        : lang === "fr"
          ? "Page introuvable (404) – Toolora AI"
          : "Page Not Found (404) – Toolora AI";
    description = "The requested Toolora AI page could not be found.";
  }

  document.title = title;
  upsertMeta('meta[name="description"]', "name", "description", description);
  upsertMeta('meta[name="robots"]', "name", "robots", robots);
  upsertMeta('meta[property="og:title"]', "property", "og:title", title);
  upsertMeta('meta[property="og:description"]', "property", "og:description", description);
  upsertMeta('meta[property="og:url"]', "property", "og:url", canonical);
  upsertMeta('meta[property="og:image"]', "property", "og:image", ogImageUrl);
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", ogImageUrl);
  upsertCanonical(canonical);
  updateJsonLd(jsonLd);
}
