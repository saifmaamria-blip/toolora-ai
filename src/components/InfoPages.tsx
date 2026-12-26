import { useState } from "react";
import { ArrowRight, Check, Copy, Mail, ShieldCheck } from "lucide-react";
import type { AppRoute } from "../types";
import { useLanguage } from "../contexts/LanguageContext";

const SUPPORT_EMAIL_PLACEHOLDER = "support@your-domain.example";

interface NavProps {
  onNavigate: (next: AppRoute, sectionId?: string) => void;
}

export function AboutPage({ onNavigate }: NavProps) {
  const { lang, t } = useLanguage();

  const content = {
    en: {
      subtitle:
        "Toolora AI is a global browser-first utility platform built to keep everyday document, image, text, and AI workflows fast, private, and accessible in English, Arabic (full RTL), and French.",
      p1Title: "Local processing by default",
      p1Body:
        "Most online converters upload your confidential PDFs and images to remote servers before processing them. Toolora AI reverses that pattern: all 13 PDF, image, and text tools run directly inside your browser memory using client-side libraries and HTML5 Canvas.",
      p2Title: "Protected server-side AI",
      p2Body:
        "When you choose one of our 4 AI Linguistics tools (Summarize, Translate, Rewrite, or Image OCR), requests pass through our Express backend to the Google Gemini API with storage disabled (store: false). API keys remain strictly on the server, paired with file-signature verification, rate limiting, and atomic daily quota checks.",
      p3Title: "Built to scale globally",
      p3Body:
        "Toolora AI combines Firebase Authentication, owner-isolated favorites and metadata history, dedicated SEO tool pages with structured data, and a payment-provider-ready subscription architecture with zero fake payments or fake advertisements.",
      exploreCta: "Explore all 17 tools",
      contactCta: "Contact support",
      stats: [
        { label: "Working Tools", value: "17" },
        { label: "Local Browser Tools", value: "13" },
        { label: "Full Languages (incl. RTL)", value: "3" },
      ],
    },
    ar: {
      subtitle:
        "Toolora AI منصة أدوات عالمية تعمل محلياً في المتصفح لجعل معالجة المستندات والصور والنصوص ومهام الذكاء الاصطناعي سريعة وخاصة ومتاحة بالعربية (RTL كامل) والإنجليزية والفرنسية.",
      p1Title: "معالجة محلية بشكل افتراضي",
      p1Body:
        "تقوم معظم المواقع برفع ملفات PDF والصور الحساسة إلى خوادم بعيدة قبل معالجتها. يعكس Toolora AI هذا النهج: جميع أدوات PDF والصور والنصوص (13 أداة) تعمل مباشرة داخل ذاكرة متصفحك باستخدام مكتبات محلية وHTML5 Canvas.",
      p2Title: "ذكاء اصطناعي محمي عبر الخادم",
      p2Body:
        "عند استخدام إحدى أدوات الذكاء الاصطناعي الأربع (التلخيص، الترجمة، إعادة الصياغة، استخراج النص OCR)، تُرسل الطلبات عبر خادمنا إلى Google Gemini API مع تعطيل التخزين الدائم (store: false)، وتبقى مفاتيح API محمية على الخادم مع فحص بصمة الملفات وتحديد المعدل وحصص يومية فورية.",
      p3Title: "جاهزة للتوسع العالمي",
      p3Body:
        "تجمع المنصة بين مصادقة Firebase، المفضلة وسجل البيانات الوصفية المعزول لكل مستخدم، صفحات SEO مخصصة لكل أداة، وبنية اشتراكات جاهزة للربط مع مزود دفع حقيقي لاحقاً دون مدفوعات أو إعلانات وهمية.",
      exploreCta: "استكشف جميع الأدوات",
      contactCta: "تواصل مع الدعم",
      stats: [
        { label: "أداة عاملة", value: "17" },
        { label: "أداة محلية بالمتصفح", value: "13" },
        { label: "لغات مدعومة (مع RTL)", value: "3" },
      ],
    },
    fr: {
      subtitle:
        "Toolora AI est une plateforme d'utilitaires pensée pour le navigateur afin de rendre vos tâches PDF, image, texte et IA rapides, confidentielles et accessibles en anglais, arabe (RTL complet) et français.",
      p1Title: "Traitement local par défaut",
      p1Body:
        "La plupart des convertisseurs envoient vos PDF et images confidentiels sur des serveurs distants. Toolora AI inverse ce modèle : nos 13 outils PDF, image et texte s'exécutent directement dans la mémoire de votre navigateur via des bibliothèques clientes et HTML5 Canvas.",
      p2Title: "IA serveur sécurisée",
      p2Body:
        "Lorsque vous utilisez l'un des 4 outils linguistiques IA (Résumé, Traduction, Reformulation ou OCR), les requêtes transitent par notre serveur Express vers l'API Google Gemini avec stockage désactivé (store: false). Les clés API restent strictement côté serveur, avec vérification des signatures de fichiers, limitation de débit et quotas atomiques.",
      p3Title: "Architecture prête pour l'échelle mondiale",
      p3Body:
        "Toolora AI réunit Firebase Authentication, favoris et historique léger isolés par compte, pages SEO dédiées par outil et une architecture d'abonnement prête pour un futur prestataire de paiement, sans faux paiements ni fausses publicités.",
      exploreCta: "Explorer les 17 outils",
      contactCta: "Contacter le support",
      stats: [
        { label: "Outils actifs", value: "17" },
        { label: "Outils locaux", value: "13" },
        { label: "Langues (avec RTL)", value: "3" },
      ],
    },
  }[lang];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 animate-fade-in">
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
          {t.footer.about}
        </h1>
        <p className="text-base text-[#94A3B8] leading-relaxed">{content.subtitle}</p>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {content.stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-4 text-center">
            <p className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">{s.value}</p>
            <p className="text-xs text-[#94A3B8] mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-6 text-sm text-[#CBD5E1] leading-relaxed border-t border-[#1E263B] pt-8">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">{content.p1Title}</h2>
          <p>{content.p1Body}</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">{content.p2Title}</h2>
          <p>{content.p2Body}</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-white">{content.p3Title}</h2>
          <p>{content.p3Body}</p>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate({ view: "home" }, "tools-directory")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium transition-colors"
        >
          {content.exploreCta}
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate({ view: "contact" })}
          className="px-5 py-2.5 rounded-lg border border-[#1E263B] hover:border-[#475569] text-sm text-[#CBD5E1] hover:text-white transition-colors"
        >
          {content.contactCta}
        </button>
      </div>
    </article>
  );
}

export function ContactPage({ onNavigate }: NavProps) {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const copy = async () => {
    try {
      setCopyFailed(false);
      await navigator.clipboard.writeText(SUPPORT_EMAIL_PLACEHOLDER);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyFailed(true);
    }
  };

  const c = {
    en: {
      title: "Contact Toolora AI",
      subtitle:
        "Questions about browser tools, privacy practices, account sync, or bug reports? Reach our team using the support address below.",
      emailLabel: "Support email (launch placeholder)",
      emailNote:
        "Replace this placeholder address with your production inbox (e.g. support@yourdomain.com) before public launch.",
      copyBtn: "Copy email",
      copiedBtn: "Copied",
      copyErr: "Copy blocked",
      topicsTitle: "What to include when reaching out",
      topics: [
        "The tool name (e.g., Compress PDF, Resize Image, AI OCR) and browser/device type.",
        "Any visible error message — never send confidential or sensitive uploaded documents.",
        "For privacy or security inquiries, describe the behavior and steps to reproduce.",
      ],
      linksNote: "Helpful documentation:",
    },
    ar: {
      title: "تواصل مع Toolora AI",
      subtitle:
        "هل لديك استفسار حول الأدوات أو الخصوصية أو مزامنة الحساب أو الإبلاغ عن خطأ؟ يمكنك التواصل عبر بريد الدعم أدناه.",
      emailLabel: "بريد الدعم (عنصر نائب قبل الإطلاق)",
      emailNote:
        "استبدل هذا البريد المؤقت ببريدك الفعلي (مثل support@yourdomain.com) قبل الإطلاق العام.",
      copyBtn: "نسخ البريد",
      copiedBtn: "تم النسخ",
      copyErr: "تعذّر النسخ",
      topicsTitle: "معلومات مفيدة عند التواصل",
      topics: [
        "اسم الأداة (مثل ضغط PDF أو تغيير حجم الصور أو OCR) ونوع المتصفح والجهاز.",
        "نص رسالة الخطأ الظاهرة — لا ترسل أبداً ملفات أو مستندات سرية.",
        "لبلاغات الخصوصية أو الأمان، اشرح السلوك وخطوات إعادة المشكلة.",
      ],
      linksNote: "روابط مساعدة:",
    },
    fr: {
      title: "Contacter Toolora AI",
      subtitle:
        "Une question sur les outils locaux, la confidentialité, la synchronisation de compte ou un bug à signaler ? Utilisez l'adresse de support ci-dessous.",
      emailLabel: "E-mail de support (adresse provisoire)",
      emailNote:
        "Remplacez cette adresse provisoire par votre boîte de réception de production avant le lancement public.",
      copyBtn: "Copier l'e-mail",
      copiedBtn: "Copié",
      copyErr: "Copie bloquée",
      topicsTitle: "Informations utiles à inclure",
      topics: [
        "Le nom de l'outil (ex. Compresser PDF, Redimensionner image, OCR) et votre navigateur/appareil.",
        "Le message d'erreur affiché — n'envoyez jamais de documents confidentiels.",
        "Pour les questions de confidentialité ou de sécurité, précisez les étapes pour reproduire.",
      ],
      linksNote: "Documentation utile :",
    },
  }[lang];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8 animate-fade-in">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">{c.title}</h1>
        <p className="text-base text-[#94A3B8] leading-relaxed">{c.subtitle}</p>
      </div>

      <div className="rounded-xl bg-[#0D111D] border border-[#1E263B] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-[#A78BFA] shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0 space-y-1">
            <p className="text-xs font-medium text-[#94A3B8]">{c.emailLabel}</p>
            <p className="text-base sm:text-lg font-mono text-white break-all select-text">
              {SUPPORT_EMAIL_PLACEHOLDER}
            </p>
            <p className="text-xs text-amber-300/90 pt-1">{c.emailNote}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <a
            href={`mailto:${SUPPORT_EMAIL_PLACEHOLDER}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            {SUPPORT_EMAIL_PLACEHOLDER}
          </a>
          <button
            type="button"
            onClick={() => void copy()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#1E263B] hover:border-[#475569] text-xs text-[#CBD5E1] hover:text-white transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? c.copiedBtn : copyFailed ? c.copyErr : c.copyBtn}
          </button>
        </div>
      </div>

      <section className="space-y-3 border-t border-[#1E263B] pt-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#A78BFA]" />
          <h2 className="text-base font-semibold text-white">{c.topicsTitle}</h2>
        </div>
        <ul className="space-y-2 text-sm text-[#CBD5E1] list-disc ps-5 leading-relaxed">
          {c.topics.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8] pt-2 border-t border-[#1E263B]">
        <span>{c.linksNote}</span>
        <button type="button" onClick={() => onNavigate({ view: "privacy" })} className="text-[#A78BFA] hover:underline">
          {t.footer.privacy}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => onNavigate({ view: "terms" })} className="text-[#A78BFA] hover:underline">
          {t.footer.terms}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => onNavigate({ view: "pricing" })} className="text-[#A78BFA] hover:underline">
          {t.nav.pricing}
        </button>
      </div>
    </article>
  );
}

export function PrivacyPage({ onNavigate }: NavProps) {
  const { lang, t } = useLanguage();

  const sections = {
    en: [
      {
        title: "1. Local Browser Processing",
        body: "All PDF tools (merge, split, compress, images-to-PDF, extract pages), Image tools (compress, resize, convert, crop), and Text tools run directly inside your browser memory. Uploaded files never leave your device and are cleared when you click Clear & delete files or close the tab.",
      },
      {
        title: "2. Ephemeral AI Processing",
        body: "When using AI Summarize, AI Translate, AI Rewrite, or AI Image OCR, inputs are transmitted over HTTPS to our backend endpoint to call the Google Gemini API with store: false so content is not retained on our server. API keys stay strictly on the server and are never exposed to browsers.",
      },
      {
        title: "3. Security Cookies & Daily Quota Protection",
        body: "To prevent abuse of shared AI resources without requiring an account, guest requests receive an HMAC-signed, HttpOnly, Secure, SameSite=None, Partitioned session identifier cookie (toolora_gid) used solely for daily AI usage limits alongside a salted hash of the client IP address. No cross-site tracking or advertising cookies are set.",
      },
      {
        title: "4. Accounts, Favorites & Operation Metadata",
        body: "If you choose to sign in with Google via Firebase Authentication, we store your display name, preferred language, saved favorite tool slugs, and optional lightweight operation metadata (tool name, file count, and output byte size). Uploaded file contents and extracted text are never stored in Firestore. You can delete individual history entries or clear your loaded history from the Dashboard.",
      },
      {
        title: "5. Advertising & Payments",
        body: "Free tier workspaces display reserved, non-tracking sponsor placeholders only — no fake ads or ad-network trackers are loaded. Toolora AI does not collect credit card or banking details.",
      },
      {
        title: "6. Privacy Inquiries",
        body: "Questions about data handling or account deletion requests can be directed via our Contact page once the production support email is configured.",
      },
    ],
    ar: [
      {
        title: "1. المعالجة المحلية داخل المتصفح",
        body: "تعمل جميع أدوات PDF (الدمج، التقسيم، الضغط، الصور إلى PDF، استخراج الصفحات)، وأدوات الصور (الضغط، تغيير الحجم، التحويل، القص)، وأدوات النصوص مباشرة في ذاكرة متصفحك. لا تغادر الملفات جهازك وتُمسح عند النقر على مسح وحذف الملفات أو إغلاق التبويب.",
      },
      {
        title: "2. المعالجة المؤقتة للذكاء الاصطناعي",
        body: "عند استخدام التلخيص أو الترجمة أو إعادة الصياغة أو استخراج النص OCR، تُرسل المدخلات عبر HTTPS إلى خادمنا لاستدعاء Google Gemini API مع الخيار store: false لعدم الاحتفاظ بالمحتوى على خادمنا. تبقى مفاتيح API على الخادم فقط.",
      },
      {
        title: "3. ملفات تعريف الارتباط الأمنية وحماية الحصص",
        body: "لمنع إساءة استخدام موارد الذكاء الاصطناعي دون إجبار المستخدم على تسجيل الدخول، يُستخدم ملف تعريف ارتباط آمن وموقّع (toolora_gid) مع بصمة مشفرة لعنوان IP فقط لتطبيق الحد اليومي للحصص. لا تُستخدم أي ملفات تتبع أو إعلانات.",
      },
      {
        title: "4. الحسابات والمفضلة وسجل العمليات",
        body: "عند تسجيل الدخول بحساب Google عبر Firebase Authentication، نحفظ اسم العرض واللغة المفضلة والأدوات المفضلة ووصفاً مختصراً للعمليات (اسم الأداة، عدد الملفات، الحجم). لا يُحفظ محتوى الملفات أو النصوص المستخرجة في Firestore، ويمكنك حذف السجل من لوحة التحكم.",
      },
      {
        title: "5. الإعلانات والمدفوعات",
        body: "تتضمن الخطة المجانية مساحات محجوزة بدون إعلانات وهمية أو متعقبات. لا يجمع Toolora AI أي بيانات بطاقات ائتمان أو دفع.",
      },
      {
        title: "6. استفسارات الخصوصية",
        body: "يمكن إرسال استفسارات الخصوصية أو طلبات حذف البيانات عبر صفحة التواصل بعد إعداد البريد الفعلي للمنصة.",
      },
    ],
    fr: [
      {
        title: "1. Traitement local dans le navigateur",
        body: "Tous les outils PDF, image et texte s'exécutent directement dans la mémoire de votre navigateur. Vos fichiers ne quittent jamais votre appareil et sont effacés dès que vous cliquez sur Effacer et supprimer les fichiers ou fermez l'onglet.",
      },
      {
        title: "2. Traitement IA éphémère",
        body: "Pour le résumé, la traduction, la reformulation et l'OCR, vos entrées transitent via HTTPS vers notre serveur pour appeler l'API Google Gemini avec store: false afin d'éviter toute rétention. Les clés API ne sont jamais exposées côté client.",
      },
      {
        title: "3. Cookie de sécurité et protection des quotas",
        body: "Pour protéger les quotas IA sans imposer de compte, les invités reçoivent un cookie signé HttpOnly, Secure, SameSite=None, Partitioned (toolora_gid) utilisé uniquement pour le décompte quotidien avec une empreinte hachée de l'adresse IP. Aucun cookie publicitaire ou de pistage tiers n'est utilisé.",
      },
      {
        title: "4. Comptes, favoris et métadonnées",
        body: "En cas de connexion Google via Firebase Authentication, nous enregistrons votre nom d'affichage, votre langue préférée, vos favoris et des métadonnées légères (outil, nombre de fichiers, taille). Le contenu des fichiers n'est jamais stocké dans Firestore et vous pouvez supprimer l'historique depuis le tableau de bord.",
      },
      {
        title: "5. Publicité et paiements",
        body: "L'offre gratuite affiche uniquement des emplacements réservés sans fausses publicités ni traceurs. Aucune donnée bancaire n'est collectée.",
      },
      {
        title: "6. Questions relatives à la confidentialité",
        body: "Pour toute demande liée à vos données, consultez la page Contact une fois l'adresse e-mail de production configurée.",
      },
    ],
  }[lang];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8 animate-fade-in">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
          {t.footer.privacy}
        </h1>
        <p className="text-xs text-[#64748B]">Last updated: December 2026</p>
      </div>

      <div className="space-y-6 text-sm text-[#CBD5E1] leading-relaxed border-t border-[#1E263B] pt-8">
        {sections.map((s) => (
          <section key={s.title} className="space-y-2">
            <h2 className="text-lg font-semibold text-white">{s.title}</h2>
            <p>{s.body}</p>
          </section>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate({ view: "contact" })}
            className="text-xs text-[#A78BFA] hover:underline"
          >
            {t.footer.contact} →
          </button>
        </div>
      </div>
    </article>
  );
}

export function TermsPage({ onNavigate }: NavProps) {
  const { lang, t } = useLanguage();

  const sections = {
    en: [
      {
        title: "1. Acceptable Use",
        body: "You may use Toolora AI for personal, educational, and commercial workflows provided you comply with applicable laws and do not upload unlawful content or attempt to bypass authentication, rate limits, or quota protections.",
      },
      {
        title: "2. AI Outputs & Accuracy",
        body: "AI-generated summaries, translations, rewrites, and OCR transcriptions are automated outputs powered by Google Gemini. Always review critical legal, medical, financial, or academic text before relying on or publishing it.",
      },
      {
        title: "3. Quotas, Rate Limits & Availability",
        body: "Daily AI allowances (currently 5/day for guests, 15/day for verified free accounts, and higher limits when Premium entitlements are active) and per-IP burst rate limits help keep the platform reliable. Upstream API limits or server maintenance may temporarily pause AI features or reset in-memory counters.",
      },
      {
        title: "4. Free & Future Premium Plans",
        body: "Local PDF, image, and text tools are free to use. Subscription tiers are architected for future integration with an external payment provider; no paid billing or credit card collection is active on this deployment.",
      },
      {
        title: "5. Intellectual Property & Your Files",
        body: "You retain all rights to the documents, images, and text you process with Toolora AI. You are responsible for ensuring you have the right to process any file or text you submit.",
      },
      {
        title: "6. Disclaimer & Limitation of Liability",
        body: "Toolora AI is provided on an \"as is\" basis without warranties of uninterrupted availability or error-free output. To the maximum extent permitted by law, Toolora AI is not liable for indirect damages or data loss resulting from use of the service.",
      },
    ],
    ar: [
      {
        title: "1. الاستخدام المقبول",
        body: "يمكنك استخدام Toolora AI للأغراض الشخصية والتعليمية والتجارية بشرط الالتزام بالقوانين المعمول بها وعدم محاولة تجاوز المصادقة أو حدود المعدل أو الحصص اليومية.",
      },
      {
        title: "2. مخرجات الذكاء الاصطناعي ودقتها",
        body: "الملخصات والترجمات وإعادة الصياغة واستخراج النصوص OCR ناتجة عن معالجة آلية عبر Google Gemini. يُرجى مراجعة أي محتوى قانوني أو طبي أو مالي أو أكاديمي قبل الاعتماد عليه.",
      },
      {
        title: "3. الحصص وحدود المعدل والتوفر",
        body: "تُطبّق حصص يومية للذكاء الاصطناعي (5 للزوار، 15 للحسابات المجانية الموثقة، وحدود أعلى لخطط Premium عند تفعيلها) مع حدود لحماية الاستقرار. قد تتأثر الحصص المؤقتة في الذاكرة عند إعادة تشغيل الخادم.",
      },
      {
        title: "4. الخطة المجانية والخطط المستقبلية",
        body: "أدوات PDF والصور والنصوص المحلية مجانية. بنية الاشتراك مهيأة للربط مع مزود دفع خارجي لاحقاً دون تفعيل مدفوعات حالياً.",
      },
      {
        title: "5. الملكية الفكرية وملفاتك",
        body: "تحتفظ بكامل حقوق الملكية لجميع المستندات والصور والنصوص التي تعالجها عبر المنصة.",
      },
      {
        title: "6. إخلاء المسؤولية",
        body: "تُقدّم الخدمة كما هي دون ضمانات بعدم الانقطاع أو خلو المخرجات من الأخطاء ضمن الحدود التي يسمح بها القانون.",
      },
    ],
    fr: [
      {
        title: "1. Utilisation acceptable",
        body: "Vous pouvez utiliser Toolora AI à des fins personnelles, éducatives ou commerciales dans le respect des lois applicables et sans tenter de contourner l'authentification ou les limites de débit.",
      },
      {
        title: "2. Résultats IA et exactitude",
        body: "Les résumés, traductions, reformulations et transcriptions OCR sont générés automatiquement par Google Gemini. Vérifiez toujours les textes critiques (juridiques, médicaux, financiers) avant publication.",
      },
      {
        title: "3. Quotas, débit et disponibilité",
        body: "Des quotas quotidiens IA (5/jour invité, 15/jour compte gratuit vérifié, limites supérieures en Premium) et une limitation de débit assurent la fiabilité de la plateforme. Les compteurs en mémoire peuvent être réinitialisés lors d'un redémarrage serveur.",
      },
      {
        title: "4. Offres gratuites et futures offres Premium",
        body: "Les outils locaux PDF, image et texte sont gratuits. L'architecture d'abonnement est prête pour un futur prestataire de paiement ; aucun paiement n'est actif actuellement.",
      },
      {
        title: "5. Propriété intellectuelle",
        body: "Vous conservez tous les droits sur les documents, images et textes traités via Toolora AI.",
      },
      {
        title: "6. Limitation de responsabilité",
        body: "Toolora AI est fourni « tel quel » sans garantie d'absence d'interruption ou d'erreur, dans les limites autorisées par la loi.",
      },
    ],
  }[lang];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8 animate-fade-in">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
          {t.footer.terms}
        </h1>
        <p className="text-xs text-[#64748B]">Last updated: December 2026</p>
      </div>

      <div className="space-y-6 text-sm text-[#CBD5E1] leading-relaxed border-t border-[#1E263B] pt-8">
        {sections.map((s) => (
          <section key={s.title} className="space-y-2">
            <h2 className="text-lg font-semibold text-white">{s.title}</h2>
            <p>{s.body}</p>
          </section>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate({ view: "contact" })}
            className="text-xs text-[#A78BFA] hover:underline"
          >
            {t.footer.contact} →
          </button>
        </div>
      </div>
    </article>
  );
}

export function NotFoundPage({ path, onNavigate }: { path: string } & NavProps) {
  const { lang } = useLanguage();
  const c = {
    en: {
      title: "Page not found",
      desc: "We could not find a tool or page at this address. It may have moved or the URL may contain a typo.",
      homeBtn: "Back to home",
      toolsBtn: "Browse 17 tools",
      aiBtn: "Open AI Studio",
    },
    ar: {
      title: "الصفحة غير موجودة",
      desc: "لم نتمكن من العثور على أداة أو صفحة في هذا الرابط. ربما تم نقلها أو يوجد خطأ في العنوان.",
      homeBtn: "العودة للرئيسية",
      toolsBtn: "تصفح 17 أداة",
      aiBtn: "افتح استوديو الذكاء",
    },
    fr: {
      title: "Page introuvable",
      desc: "Aucun outil ou page n'existe à cette adresse. Le lien a peut-être changé ou contient une erreur.",
      homeBtn: "Retour à l'accueil",
      toolsBtn: "Parcourir les 17 outils",
      aiBtn: "Ouvrir le Studio IA",
    },
  }[lang];

  return (
    <section className="max-w-xl mx-auto px-4 py-24 text-center space-y-6 animate-fade-in">
      <p className="text-6xl sm:text-7xl font-semibold tracking-tight text-[#A78BFA] font-mono tabular-nums">
        404
      </p>
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold text-white">{c.title}</h1>
        <p className="text-sm text-[#94A3B8] leading-relaxed">{c.desc}</p>
        <p className="text-xs font-mono text-[#64748B] bg-[#0D111D] border border-[#1E263B] rounded-lg px-3 py-1.5 inline-block max-w-full truncate">
          {path}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate({ view: "home" })}
          className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium transition-colors"
        >
          {c.homeBtn}
        </button>
        <button
          type="button"
          onClick={() => onNavigate({ view: "home" }, "tools-directory")}
          className="px-4 py-2.5 rounded-lg border border-[#1E263B] hover:border-[#475569] text-sm text-[#CBD5E1] hover:text-white transition-colors"
        >
          {c.toolsBtn}
        </button>
        <button
          type="button"
          onClick={() => onNavigate({ view: "tool", slug: "ai-summarize" })}
          className="px-4 py-2.5 rounded-lg border border-[#1E263B] hover:border-[#475569] text-sm text-[#CBD5E1] hover:text-white transition-colors"
        >
          {c.aiBtn}
        </button>
      </div>
    </section>
  );
}
