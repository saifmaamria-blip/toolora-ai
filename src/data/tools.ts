import type { ToolCategory, ToolDefinition } from "../types";

export const CATEGORY_LABELS: Record<ToolCategory, { en: string; ar: string; fr: string }> = {
  pdf: { en: "PDF Tools", ar: "أدوات PDF", fr: "Outils PDF" },
  image: { en: "Image Tools", ar: "أدوات الصور", fr: "Outils d'image" },
  ai: { en: "AI Tools", ar: "أدوات الذكاء الاصطناعي", fr: "Outils IA" },
  text: { en: "Text Tools", ar: "أدوات النصوص", fr: "Outils texte" },
};

export const TOOLS: ToolDefinition[] = [
  // PDF TOOLS
  {
    slug: "merge-pdf",
    category: "pdf",
    processing: "local",
    iconName: "Layers",
    title: { en: "Merge PDF", ar: "دمج ملفات PDF", fr: "Fusionner PDF" },
    shortDescription: {
      en: "Combine multiple PDF documents into a single ordered file directly in your browser.",
      ar: "اجمع عدة ملفات PDF في ملف واحد مرتب مباشرة داخل متصفحك.",
      fr: "Combinez plusieurs documents PDF en un seul fichier ordonné dans votre navigateur.",
    },
    seoTitle: {
      en: "Merge PDF Online Free – Private Browser Tool | Toolora AI",
      ar: "دمج ملفات PDF مجاناً وبخصوصية تامة | Toolora AI",
      fr: "Fusionner PDF en ligne gratuitement | Toolora AI",
    },
    seoDescription: {
      en: "Merge and reorder multiple PDF files locally in your browser with zero uploads. Fast, free, and secure.",
      ar: "ادمج ورتب عدة ملفات PDF محلياً في متصفحك دون رفع أي ملفات للخادم.",
      fr: "Fusionnez et réorganisez vos PDF localement dans votre navigateur sans téléversement.",
    },
    instructions: [
      { en: "Upload two or more PDF files from your device.", ar: "اختر ملفَي PDF أو أكثر من جهازك.", fr: "Importez deux fichiers PDF ou plus depuis votre appareil." },
      { en: "Reorder files using the up and down controls to set the final sequence.", ar: "رتب الملفات باستخدام أسهم الأعلى والأسفل لتحديد التسلسل النهائي.", fr: "Réorganisez les fichiers avec les boutons monter/descendre." },
      { en: "Click Merge PDF and download the combined document immediately.", ar: "اضغط على دمج ملفات PDF وحمّل المستند المدمج فوراً.", fr: "Cliquez sur Fusionner PDF et téléchargez le document final." },
    ],
    faqs: [
      {
        question: { en: "Are my PDF files uploaded to a server?", ar: "هل يتم رفع ملفات PDF إلى خادم؟", fr: "Mes PDF sont-ils envoyés sur un serveur ?" },
        answer: {
          en: "No. Merging happens entirely in your browser using client-side PDF processing, so your documents never leave your device.",
          ar: "لا، تتم عملية الدمج بالكامل داخل متصفحك محلياً، لذلك لا تغادر مستنداتك جهازك أبداً.",
          fr: "Non. La fusion s'effectue entièrement dans votre navigateur sans aucun transfert externe.",
        },
      },
      {
        question: { en: "Does merging affect text quality or links?", ar: "هل يؤثر الدمج على جودة النص؟", fr: "La fusion dégrade-t-elle la qualité ?" },
        answer: {
          en: "Original vector text, fonts, and embedded images are copied losslessly.",
          ar: "يتم نسخ النصوص الأصلية والخطوط والصور المضمنة دون أي فقدان في الجودة.",
          fr: "Le texte vectoriel, les polices et les images sont conservés sans perte.",
        },
      },
    ],
    freeLimitNote: { en: "Up to 3 PDFs per batch", ar: "حتى 3 ملفات PDF في الدفعة", fr: "Jusqu'à 3 PDF par lot" },
    premiumLimitNote: { en: "Up to 10 PDFs per batch", ar: "حتى 10 ملفات PDF في الدفعة", fr: "Jusqu'à 10 PDF par lot" },
  },
  {
    slug: "split-pdf",
    category: "pdf",
    processing: "local",
    iconName: "Scissors",
    title: { en: "Split PDF", ar: "تقسيم ملف PDF", fr: "Diviser PDF" },
    shortDescription: {
      en: "Split a PDF by custom page ranges or fixed intervals and export as individual PDFs or ZIP.",
      ar: "قسّم ملف PDF حسب نطاقات صفحات مخصصة أو فواصل ثابتة وصدّرها كملفات أو أرشيف ZIP.",
      fr: "Divisez un PDF par plages de pages ou intervalles fixes et exportez en ZIP.",
    },
    seoTitle: {
      en: "Split PDF by Range or Pages – Fast & Private | Toolora AI",
      ar: "تقسيم PDF حسب الصفحات أونلاين | Toolora AI",
      fr: "Diviser un PDF par pages en ligne | Toolora AI",
    },
    seoDescription: {
      en: "Split large PDF files into smaller documents by page ranges or every N pages directly in your browser.",
      ar: "قسّم ملفات PDF الكبيرة إلى مستندات أصغر حسب نطاق الصفحات مباشرة في متصفحك.",
      fr: "Divisez facilement vos PDF volumineux par plages de pages localement dans votre navigateur.",
    },
    instructions: [
      { en: "Select a PDF document to inspect its total page count.", ar: "اختر ملف PDF لمعرفة عدد صفحاته الكلي.", fr: "Sélectionnez un fichier PDF pour afficher son nombre de pages." },
      { en: "Choose Split by Ranges (e.g., 1-2, 3-5) or Every N Pages.", ar: "اختر التقسيم حسب النطاقات (مثال: 1-2, 3-5) أو كل عدد محدد من الصفحات.", fr: "Choisissez par plages (ex: 1-2, 3-5) ou toutes les N pages." },
      { en: "Download each part separately or grab everything in one ZIP archive.", ar: "حمّل كل جزء بشكل منفصل أو الكل في ملف ZIP واحد.", fr: "Téléchargez chaque partie ou l'ensemble dans une archive ZIP." },
    ],
    faqs: [
      {
        question: { en: "How do I format page ranges?", ar: "كيف أكتب نطاقات الصفحات؟", fr: "Comment saisir les plages de pages ?" },
        answer: {
          en: "Separate individual PDF outputs with commas, such as 1-3, 4-6, 7. Each entry becomes its own PDF file.",
          ar: "افصل كل ملف ناتج بفاصلة، مثل: 1-3, 4-6, 7 ليصبح كل نطاق ملف PDF مستقل.",
          fr: "Séparez chaque document de sortie par une virgule, par exemple 1-3, 4-6, 7.",
        },
      },
    ],
    freeLimitNote: { en: "All standard page ranges", ar: "جميع نطاقات الصفحات القياسية", fr: "Toutes plages standard" },
    premiumLimitNote: { en: "Unlimited batch exports", ar: "تصدير دفعات غير محدود", fr: "Exports par lots illimités" },
  },
  {
    slug: "compress-pdf",
    category: "pdf",
    processing: "local",
    iconName: "Minimize2",
    title: { en: "Compress PDF", ar: "ضغط ملف PDF", fr: "Compresser PDF" },
    shortDescription: {
      en: "Reduce PDF file size using lossless structure optimization or balanced raster compression.",
      ar: "قلّص حجم ملف PDF عبر تحسين البنية دون فقدان أو ضغط الصور المتوازن.",
      fr: "Réduisez la taille d'un PDF via optimisation structurelle ou compression d'images.",
    },
    seoTitle: {
      en: "Compress PDF Online – Reduce File Size Locally | Toolora AI",
      ar: "ضغط ملفات PDF وتقليل الحجم أونلاين | Toolora AI",
      fr: "Compresser PDF en ligne sans envoi serveur | Toolora AI",
    },
    seoDescription: {
      en: "Shrink PDF file sizes quickly in your browser with selectable compression strength and exact byte savings.",
      ar: "قلّل حجم ملفات PDF بسرعة داخل متصفحك مع خيارات متعددة لمستوى الضغط.",
      fr: "Allégez vos fichiers PDF dans votre navigateur avec niveaux de compression réglables.",
    },
    instructions: [
      { en: "Drop a PDF file into the workspace.", ar: "اسحب ملف PDF وأفلته داخل مساحة العمل.", fr: "Déposez un fichier PDF dans l'espace de travail." },
      { en: "Pick Lossless Optimize (preserves selectable text) or Balanced / Strong compression.", ar: "اختر التحسين دون فقدان أو الضغط المتوازن / القوي.", fr: "Choisissez Sans perte, Équilibré ou Fort selon vos besoins." },
      { en: "Review the before and after size savings and download the compressed file.", ar: "اطلع على نسبة التوفير في الحجم ثم حمّل الملف المضغوط.", fr: "Consultez le gain de taille et téléchargez le PDF compressé." },
    ],
    faqs: [
      {
        question: { en: "Which compression mode keeps text selectable?", ar: "أي وضع يحافظ على قابلية تحديد النص؟", fr: "Quel mode conserve le texte sélectionnable ?" },
        answer: {
          en: "Lossless Optimize keeps all vector text selectable while cleaning metadata and enabling object streams. Balanced and Strong modes rasterize pages for much smaller image-heavy PDFs.",
          ar: "وضع التحسين دون فقدان يحافظ على قابلية تحديد النصوص. أما الوضع المتوازن والقوي فيعيدان ترميز الصفحات لتحقيق أصغر حجم ممكن.",
          fr: "Le mode Sans perte conserve le texte sélectionnable. Les modes Équilibré et Fort rasterisent les pages pour une réduction maximale.",
        },
      },
    ],
    freeLimitNote: { en: "Single PDF optimization", ar: "تحسين ملف PDF واحد", fr: "Un PDF à la fois" },
    premiumLimitNote: { en: "Batch PDF compression", ar: "ضغط ملفات PDF بالدفعة", fr: "Compression par lots" },
  },
  {
    slug: "images-to-pdf",
    category: "pdf",
    processing: "local",
    iconName: "ImagePlus",
    title: { en: "Images to PDF", ar: "تحويل الصور إلى PDF", fr: "Images vers PDF" },
    shortDescription: {
      en: "Turn PNG, JPG, and WEBP images into a crisp, print-ready PDF with custom page sizes.",
      ar: "حوّل صور PNG و JPG و WEBP إلى ملف PDF احترافي جاهز للطباعة بمقاسات مخصصة.",
      fr: "Convertissez vos images PNG, JPG et WEBP en un PDF prêt à imprimer.",
    },
    seoTitle: {
      en: "Convert Images to PDF Free – PNG, JPG & WEBP | Toolora AI",
      ar: "تحويل الصور إلى PDF مجاناً (PNG و JPG و WEBP) | Toolora AI",
      fr: "Convertir images en PDF gratuitement | Toolora AI",
    },
    seoDescription: {
      en: "Combine PNG, JPG, and WEBP photos into a clean PDF with A4, Letter, or auto-fit sizing in your browser.",
      ar: "حوّل الصور إلى مستند PDF مرتب بمقاسات A4 أو Letter أو ملائم للصورة محلياً.",
      fr: "Assemblez vos images en PDF avec format A4, Letter ou ajustement automatique.",
    },
    instructions: [
      { en: "Upload one or more PNG, JPG, or WEBP images.", ar: "ارفع صورة واحدة أو أكثر بصيغة PNG أو JPG أو WEBP.", fr: "Importez une ou plusieurs images PNG, JPG ou WEBP." },
      { en: "Reorder images and choose page size, orientation, and margin.", ar: "رتّب الصور واختر مقاس الصفحة والاتجاه والهوامش.", fr: "Réorganisez les images et choisissez le format, l'orientation et la marge." },
      { en: "Generate and download your PDF document.", ar: "أنشئ ملف PDF وحمّله مباشرة.", fr: "Générez et téléchargez votre document PDF." },
    ],
    faqs: [
      {
        question: { en: "Can I mix PNG, JPG, and WEBP in one PDF?", ar: "هل يمكن دمج PNG و JPG و WEBP معاً؟", fr: "Puis-je mélanger PNG, JPG et WEBP ?" },
        answer: {
          en: "Yes. WEBP and transparent images are automatically normalized safely in your browser before embedding into the PDF.",
          ar: "نعم، تتم معالجة صور WEBP والصور الشفافة تلقائياً داخل متصفحك قبل إدراجها في ملف PDF.",
          fr: "Oui. Les images WEBP et transparentes sont converties proprement dans le navigateur avant l'intégration.",
        },
      },
    ],
    freeLimitNote: { en: "Up to 3 images per batch (demo)", ar: "حتى 3 صور في الدفعة", fr: "Jusqu'à 3 images par lot" },
    premiumLimitNote: { en: "Up to 10+ images per batch", ar: "حتى 10+ صور في الدفعة", fr: "Jusqu'à 10+ images par lot" },
  },
  {
    slug: "extract-pdf-pages",
    category: "pdf",
    processing: "local",
    iconName: "FileOutput",
    title: { en: "Extract PDF Pages", ar: "استخراج صفحات PDF", fr: "Extraire des pages PDF" },
    shortDescription: {
      en: "Preview PDF page thumbnails, pick exact pages visually, and save a new PDF.",
      ar: "عاين مصغرات صفحات PDF، حدد الصفحات المطلوبة بصرياً واحفظها في ملف جديد.",
      fr: "Prévisualisez les miniatures, sélectionnez vos pages et créez un nouveau PDF.",
    },
    seoTitle: {
      en: "Extract PDF Pages Online with Visual Previews | Toolora AI",
      ar: "استخراج صفحات محددة من ملف PDF | Toolora AI",
      fr: "Extraire des pages PDF avec aperçu visuel | Toolora AI",
    },
    seoDescription: {
      en: "Visually browse every page of your PDF, select the ones you need, and export them privately in seconds.",
      ar: "تصفح صفحات ملف PDF بصرياً وحدد الصفحات المطلوبة واستخرجها بأمان خلال ثوانٍ.",
      fr: "Sélectionnez visuellement les pages à extraire de votre PDF en toute confidentialité.",
    },
    instructions: [
      { en: "Upload your PDF to render local page thumbnails.", ar: "ارفع ملف PDF لعرض مصغرات الصفحات محلياً.", fr: "Importez votre PDF pour générer les aperçus localement." },
      { en: "Click individual page cards or enter a selection like 1, 3-5.", ar: "انقر على الصفحات المطلوبة أو أدخل نطاقاً مثل 1, 3-5.", fr: "Cliquez sur les pages ou saisissez une sélection comme 1, 3-5." },
      { en: "Click Extract Selected Pages to download your new PDF.", ar: "اضغط استخراج الصفحات المحددة لتحميل ملف PDF الجديد.", fr: "Cliquez sur Extraire les pages pour télécharger votre PDF." },
    ],
    faqs: [
      {
        question: { en: "Is page selection preserved in order?", ar: "هل يتم الحفاظ على ترتيب الصفحات؟", fr: "L'ordre des pages est-il conservé ?" },
        answer: {
          en: "Yes, extracted pages are arranged in ascending order in the output PDF.",
          ar: "نعم، تُرتّب الصفحات المستخرجة تصاعدياً في ملف PDF الناتج.",
          fr: "Oui, les pages extraites apparaissent dans l'ordre croissant.",
        },
      },
    ],
    freeLimitNote: { en: "Preview up to 24 pages quickly", ar: "معاينة حتى 24 صفحة بسرعة", fr: "Aperçu rapide jusqu'à 24 pages" },
    premiumLimitNote: { en: "Full large document previews", ar: "معاينة كاملة للملفات الكبيرة", fr: "Aperçu complet grands fichiers" },
  },

  // IMAGE TOOLS
  {
    slug: "compress-image",
    category: "image",
    processing: "local",
    iconName: "SlidersHorizontal",
    title: { en: "Compress Image", ar: "ضغط الصور", fr: "Compresser une image" },
    shortDescription: {
      en: "Shrink PNG, JPG, and WEBP file sizes with quality controls and exact savings readouts.",
      ar: "قلّص حجم صور PNG و JPG و WEBP مع التحكم بالجودة ومقارنة الحجم قبل وبعد.",
      fr: "Réduisez le poids de vos images PNG, JPG et WEBP avec aperçu et gain exact.",
    },
    seoTitle: {
      en: "Compress Images Online Free – JPG, PNG & WEBP | Toolora AI",
      ar: "ضغط الصور أونلاين دون فقدان الجودة | Toolora AI",
      fr: "Compresser des images en ligne gratuitement | Toolora AI",
    },
    seoDescription: {
      en: "Compress photos privately in your browser with customizable quality and instant download.",
      ar: "اضغط صورك بخصوصية تامة داخل متصفحك مع ضبط الجودة والتحميل الفوري.",
      fr: "Compressez vos photos localement dans votre navigateur avec qualité réglable.",
    },
    instructions: [
      { en: "Upload one or more PNG, JPG, or WEBP images.", ar: "ارفع صورة أو أكثر بصيغة PNG أو JPG أو WEBP.", fr: "Importez une ou plusieurs images PNG, JPG ou WEBP." },
      { en: "Adjust quality and target format (WEBP offers the smallest sizes).", ar: "اضبط الجودة والصيغة المستهدفة (صيغة WEBP تعطي أصغر حجم).", fr: "Réglez la qualité et le format cible (WEBP recommandé)." },
      { en: "Click Compress and download individual files or all at once.", ar: "اضغط زر الضغط وحمّل الصور الناتجة مباشرة.", fr: "Lancez la compression et téléchargez vos fichiers." },
    ],
    faqs: [
      {
        question: { en: "Why choose WEBP output?", ar: "لماذا يُفضل استخدام صيغة WEBP؟", fr: "Pourquoi choisir le format WEBP ?" },
        answer: {
          en: "WEBP typically produces 25–35% smaller files than JPG at equivalent visual quality, ideal for websites.",
          ar: "توفر صيغة WEBP ملفات أصغر بنسبة 25–35% تقريباً مقارنة بـ JPG بنفس الجودة البصرية.",
          fr: "WEBP génère souvent des fichiers 25 à 35 % plus légers que le JPG à qualité équivalente.",
        },
      },
    ],
    freeLimitNote: { en: "Up to 3 images per batch", ar: "حتى 3 صور في الدفعة", fr: "Jusqu'à 3 images par lot" },
    premiumLimitNote: { en: "Up to 10 images per batch", ar: "حتى 10 صور في الدفعة", fr: "Jusqu'à 10 images par lot" },
  },
  {
    slug: "resize-image",
    category: "image",
    processing: "local",
    iconName: "Maximize2",
    title: { en: "Resize Image", ar: "تغيير حجم الصور", fr: "Redimensionner une image" },
    shortDescription: {
      en: "Scale images to exact pixel dimensions or percentages with locked aspect ratios.",
      ar: "غيّر أبعاد الصور بالبكسل أو النسبة المئوية مع خيار الحفاظ على تناسق الأبعاد.",
      fr: "Ajustez vos images en pixels ou pourcentage tout en gardant les proportions.",
    },
    seoTitle: {
      en: "Resize Images Online – Exact Pixels & Aspect Lock | Toolora AI",
      ar: "تغيير أبعاد الصور أونلاين بدقة عالية | Toolora AI",
      fr: "Redimensionner une image en pixels en ligne | Toolora AI",
    },
    seoDescription: {
      en: "Resize photos for web, social media, and print right in your browser with locked proportions.",
      ar: "عدّل مقاسات صورك للويب ومنصات التواصل والطباعة داخل متصفحك مباشرة.",
      fr: "Redimensionnez vos visuels pour le web et les réseaux sociaux localement.",
    },
    instructions: [
      { en: "Load an image to inspect its original dimensions.", ar: "ارفع الصورة لعرض أبعادها الأصلية.", fr: "Chargez une image pour voir ses dimensions originales." },
      { en: "Enter new pixel dimensions, drag the percentage slider, or pick a preset.", ar: "أدخل الأبعاد الجديدة بالبكسل أو النسبة المئوية أو اختر مقاساً جاهزاً.", fr: "Définissez largeur/hauteur, pourcentage ou un format prédéfini." },
      { en: "Export in PNG, JPG, or WEBP with immediate download.", ar: "صدّر الصورة بصيغة PNG أو JPG أو WEBP وحمّلها فوراً.", fr: "Exportez et téléchargez en PNG, JPG ou WEBP." },
    ],
    faqs: [
      {
        question: { en: "Will resizing distort my photo?", ar: "هل سيؤدي تغيير الحجم إلى تشويه الصورة؟", fr: "Le redimensionnement va-t-il déformer l'image ?" },
        answer: {
          en: "Keep Aspect Ratio Lock enabled and height adjusts automatically whenever you change width.",
          ar: "اترك قفل نسبة الأبعاد مفعّلاً ليتعدل الارتفاع تلقائياً عند تغيير العرض.",
          fr: "Gardez le verrouillage des proportions activé pour ajuster automatiquement la hauteur.",
        },
      },
    ],
    freeLimitNote: { en: "Instant local resize", ar: "تعديل محلي فوري", fr: "Traitement local instantané" },
    premiumLimitNote: { en: "Batch preset exports", ar: "تصدير دفعات بمقاسات جاهزة", fr: "Exports par lots prédéfinis" },
  },
  {
    slug: "convert-image",
    category: "image",
    processing: "local",
    iconName: "RefreshCw",
    title: { en: "Convert Image", ar: "تحويل صيغة الصور", fr: "Convertir une image" },
    shortDescription: {
      en: "Convert freely between PNG, JPG, and WEBP with background fill control for transparency.",
      ar: "حوّل الصور بين PNG و JPG و WEBP مع التحكم بلون الخلفية للصور الشفافة.",
      fr: "Convertissez entre PNG, JPG et WEBP avec gestion de la transparence.",
    },
    seoTitle: {
      en: "Convert PNG, JPG & WEBP Online Free | Toolora AI",
      ar: "تحويل الصور بين PNG و JPG و WEBP مجاناً | Toolora AI",
      fr: "Convertisseur PNG, JPG et WEBP gratuit | Toolora AI",
    },
    seoDescription: {
      en: "Switch image formats cleanly in your browser between PNG, JPG, and WEBP with zero uploads.",
      ar: "حوّل صيغ الصور بين PNG و JPG و WEBP داخل متصفحك دون رفع الملفات.",
      fr: "Changez facilement le format de vos images PNG, JPG et WEBP sans serveur.",
    },
    instructions: [
      { en: "Upload one or more PNG, JPG, or WEBP images.", ar: "ارفع صورة واحدة أو أكثر.", fr: "Importez une ou plusieurs images." },
      { en: "Select your target format and optional background color for JPG conversion.", ar: "اختر الصيغة المستهدفة ولون الخلفية الاختياري عند التحويل إلى JPG.", fr: "Choisissez le format de sortie et la couleur de fond pour JPG." },
      { en: "Convert and download your new files.", ar: "حوّل الصور وحمّل ملفاتك الجديدة.", fr: "Convertissez et téléchargez vos fichiers." },
    ],
    faqs: [
      {
        question: { en: "What happens to transparent areas when converting PNG to JPG?", ar: "ماذا يحدث للشفافية عند التحويل إلى JPG؟", fr: "Que devient la transparence vers JPG ?" },
        answer: {
          en: "JPG does not support transparency, so transparent pixels are filled cleanly with your chosen background color (white by default).",
          ar: "لا تدعم صيغة JPG الشفافية، لذلك تُملأ المساحات الشفافة بلون الخلفية الذي تختاره (الأبيض افتراضياً).",
          fr: "Le JPG ne gérant pas la transparence, les zones transparentes utilisent la couleur de fond choisie.",
        },
      },
    ],
    freeLimitNote: { en: "Up to 3 images per batch", ar: "حتى 3 صور في الدفعة", fr: "Jusqu'à 3 images par lot" },
    premiumLimitNote: { en: "Up to 10 images per batch", ar: "حتى 10 صور في الدفعة", fr: "Jusqu'à 10 images par lot" },
  },
  {
    slug: "crop-image",
    category: "image",
    processing: "local",
    iconName: "Crop",
    title: { en: "Crop Image", ar: "قص الصور", fr: "Recadrer une image" },
    shortDescription: {
      en: "Drag a precision crop box with Free, 1:1, 4:3, 16:9, and 9:16 aspect ratio presets.",
      ar: "اسحب إطار القص بدقة مع نسب جاهزة: حر، 1:1، 4:3، 16:9، و 9:16.",
      fr: "Recadrez vos images avec un cadre interactif et des ratios 1:1, 4:3, 16:9 et 9:16.",
    },
    seoTitle: {
      en: "Crop Images Online – Interactive Aspect Presets | Toolora AI",
      ar: "قص الصور أونلاين بدقة ونسب جاهزة | Toolora AI",
      fr: "Recadrer une image en ligne avec précision | Toolora AI",
    },
    seoDescription: {
      en: "Crop PNG, JPG, and WEBP images directly in your browser using interactive presets and exact pixel coordinates.",
      ar: "اقطع صور PNG و JPG و WEBP محلياً في متصفحك مع معاينة فورية للأبعاد.",
      fr: "Recadrez vos visuels localement dans votre navigateur avec des ratios prédéfinis.",
    },
    instructions: [
      { en: "Upload an image to open the interactive cropper.", ar: "ارفع صورة لفتح أداة القص التفاعلية.", fr: "Importez une image pour ouvrir le cadre de recadrage." },
      { en: "Select an aspect ratio preset or adjust sliders / drag the crop frame.", ar: "اختر نسبة العرض إلى الارتفاع أو حرّك إطار القص ومقابض الضبط.", fr: "Sélectionnez un ratio et ajustez la zone de recadrage." },
      { en: "Click Apply Crop & Download to export your image.", ar: "اضغط تطبيق القص والتحميل لتصدير الصورة.", fr: "Cliquez sur Recadrer et télécharger." },
    ],
    faqs: [
      {
        question: { en: "Are cropped images exported at full original resolution?", ar: "هل تُصدّر الصورة المقصوصة بالدقة الأصلية؟", fr: "La résolution originale est-elle préservée ?" },
        answer: {
          en: "Yes. Coordinates map directly to your image's natural pixel dimensions so no quality is lost.",
          ar: "نعم، ترتبط الإحداثيات مباشرة بأبعاد الصورة الأصلية للحفاظ على أعلى دقة.",
          fr: "Oui, les coordonnées correspondent exactement aux pixels natifs de votre image.",
        },
      },
    ],
    freeLimitNote: { en: "Full resolution export", ar: "تصدير بالدقة الكاملة", fr: "Export pleine résolution" },
    premiumLimitNote: { en: "All aspect ratios unlocked", ar: "جميع النسب متاحة", fr: "Tous les ratios inclus" },
  },

  // AI TOOLS
  {
    slug: "ai-summarize",
    category: "ai",
    processing: "ai",
    iconName: "AlignLeft",
    title: { en: "AI Summarizer", ar: "تلخيص النصوص بالذكاء الاصطناعي", fr: "Résumeur IA" },
    shortDescription: {
      en: "Turn articles, reports, and meeting notes into crisp summaries or bulleted takeaways.",
      ar: "حوّل المقالات والتقارير وملاحظات الاجتماعات إلى ملخصات واضحة أو نقاط رئيسية.",
      fr: "Transformez articles, rapports et notes en résumés clairs ou points clés.",
    },
    seoTitle: {
      en: "AI Text Summarizer – Fast & Accurate Summaries | Toolora AI",
      ar: "تلخيص النصوص بالذكاء الاصطناعي مجاناً | Toolora AI",
      fr: "Résumeur de texte IA rapide et précis | Toolora AI",
    },
    seoDescription: {
      en: "Summarize long text into concise paragraphs or key takeaways using real server-side AI.",
      ar: "لخّص النصوص الطويلة إلى فقرات موجزة أو نقاط أساسية بالذكاء الاصطناعي.",
      fr: "Résumez vos textes longs en paragraphes ou points essentiels grâce à l'IA.",
    },
    instructions: [
      { en: "Paste the article, transcript, or document text.", ar: "الصق المقال أو النص أو محضر الاجتماع.", fr: "Collez votre article, transcription ou document." },
      { en: "Select summary length (Concise, Balanced, Detailed) and format.", ar: "اختر طول الملخص والتنسيق المطلوب.", fr: "Choisissez la longueur et le format du résumé." },
      { en: "Click Summarize to generate your real AI summary, then copy or download.", ar: "اضغط تلخيص للحصول على الملخص الفوري ثم انسخه أو حمّله.", fr: "Cliquez sur Résumer puis copiez ou téléchargez le résultat." },
    ],
    faqs: [
      {
        question: { en: "Is my text stored permanently?", ar: "هل يُخزّن نصي بشكل دائم؟", fr: "Mon texte est-il conservé ?" },
        answer: {
          en: "No. Requests are sent ephemerally through our server with server-side storage disabled.",
          ar: "لا، تُرسل الطلبات بشكل مؤقت عبر الخادم مع تعطيل التخزين الدائم.",
          fr: "Non. Les requêtes sont traitées de manière éphémère sans stockage permanent.",
        },
      },
    ],
    freeLimitNote: { en: "15 AI operations / day", ar: "15 عملية ذكاء اصطناعي يومياً", fr: "15 opérations IA / jour" },
    premiumLimitNote: { en: "250 AI operations / day", ar: "250 عملية ذكاء اصطناعي يومياً", fr: "250 opérations IA / jour" },
  },
  {
    slug: "ai-translate",
    category: "ai",
    processing: "ai",
    iconName: "Languages",
    title: { en: "AI Translator", ar: "مترجم الذكاء الاصطناعي", fr: "Traducteur IA" },
    shortDescription: {
      en: "Translate naturally across English, Arabic, French, Spanish, German, Chinese, and more.",
      ar: "ترجم بدقة طبيعية بين العربية والإنجليزية والفرنسية والإسبانية والألمانية وغيرها.",
      fr: "Traduisez naturellement entre français, anglais, arabe, espagnol, allemand et plus.",
    },
    seoTitle: {
      en: "AI Text Translator – 12+ Global Languages | Toolora AI",
      ar: "ترجمة النصوص بالذكاء الاصطناعي لأكثر من 12 لغة | Toolora AI",
      fr: "Traducteur de texte IA – 12+ langues | Toolora AI",
    },
    seoDescription: {
      en: "Translate documents and messages with natural tone preservation across major world languages.",
      ar: "ترجم المستندات والرسائل مع الحفاظ على السياق والنبرة الطبيعية بالذكاء الاصطناعي.",
      fr: "Traduisez vos textes avec précision et respect du ton dans plus de 12 langues.",
    },
    instructions: [
      { en: "Paste your text and leave source language on Auto-detect or choose it manually.", ar: "الصق النص واترك لغة المصدر على الكشف التلقائي أو حددها يدوياً.", fr: "Collez votre texte et choisissez la langue source ou Détection auto." },
      { en: "Pick your target language and preferred tone.", ar: "اختر اللغة المستهدفة والأسلوب المفضل.", fr: "Sélectionnez la langue cible et le ton souhaité." },
      { en: "Run Translate to receive clean, ready-to-use output.", ar: "اضغط ترجمة للحصول على نتيجة جاهزة للاستخدام.", fr: "Lancez la traduction pour obtenir un résultat immédiat." },
    ],
    faqs: [
      {
        question: { en: "Does it support Right-to-Left languages like Arabic?", ar: "هل يدعم اللغة العربية واتجاه RTL؟", fr: "Prend-il en charge l'arabe (RTL) ?" },
        answer: {
          en: "Yes. Both the interface and translation output panel support full Right-to-Left rendering for Arabic.",
          ar: "نعم، تدعم الواجهة ومربع الترجمة عرض النصوص من اليمين إلى اليسار بالكامل.",
          fr: "Oui, la sortie arabe s'affiche automatiquement de droite à gauche (RTL).",
        },
      },
    ],
    freeLimitNote: { en: "15 AI operations / day", ar: "15 عملية ذكاء اصطناعي يومياً", fr: "15 opérations IA / jour" },
    premiumLimitNote: { en: "250 AI operations / day", ar: "250 عملية ذكاء اصطناعي يومياً", fr: "250 opérations IA / jour" },
  },
  {
    slug: "ai-rewrite",
    category: "ai",
    processing: "ai",
    iconName: "PenLine",
    title: { en: "AI Rewriter", ar: "إعادة صياغة النصوص بالذكاء الاصطناعي", fr: "Réécrivain IA" },
    shortDescription: {
      en: "Refine tone, clarity, and structure for professional, concise, friendly, or academic writing.",
      ar: "طوّر الأسلوب والوضوح بصياغة احترافية أو موجزة أو ودّية أو أكاديمية.",
      fr: "Affinez le ton et la clarté : professionnel, concis, simple, amical ou académique.",
    },
    seoTitle: {
      en: "AI Text Rewriter – Tone & Clarity Editor | Toolora AI",
      ar: "إعادة صياغة النصوص بالذكاء الاصطناعي | Toolora AI",
      fr: "Réécriture de texte IA – Ton et clarté | Toolora AI",
    },
    seoDescription: {
      en: "Rewrite emails, essays, and reports in seconds while keeping your exact meaning intact.",
      ar: "أعد صياغة الرسائل والمقالات والتقارير خلال ثوانٍ مع الحفاظ التام على المعنى.",
      fr: "Reformulez vos e-mails, rapports et essais en gardant tout le sens original.",
    },
    instructions: [
      { en: "Paste your draft text.", ar: "الصق مسودة النص.", fr: "Collez votre brouillon." },
      { en: "Select a rewriting mode such as Professional, Concise, or Simple.", ar: "اختر وضع إعادة الصياغة المناسب مثل احترافي أو موجز أو بسيط.", fr: "Choisissez le style : Professionnel, Concis, Simple, etc." },
      { en: "Review the revised output and compare word counts.", ar: "راجع الصياغة المحسّنة وقارن عدد الكلمات.", fr: "Consultez la version améliorée et comparez le nombre de mots." },
    ],
    faqs: [
      {
        question: { en: "Will the meaning of my draft change?", ar: "هل سيتغير معنى النص الأصلي؟", fr: "Le sens de mon texte va-t-il changer ?" },
        answer: {
          en: "The rewriter is instructed to preserve your original facts, claims, and language while improving flow and tone.",
          ar: "يتم توجيه النموذج للحفاظ على الحقائق والمعنى الأصلي مع تحسين الصياغة والسلاسة.",
          fr: "L'IA conserve strictement vos faits et votre message tout en améliorant la fluidité.",
        },
      },
    ],
    freeLimitNote: { en: "15 AI operations / day", ar: "15 عملية ذكاء اصطناعي يومياً", fr: "15 opérations IA / jour" },
    premiumLimitNote: { en: "250 AI operations / day", ar: "250 عملية ذكاء اصطناعي يومياً", fr: "250 opérations IA / jour" },
  },
  {
    slug: "ai-ocr",
    category: "ai",
    processing: "ai",
    iconName: "ScanText",
    title: { en: "AI Image OCR", ar: "استخراج النص من الصور (OCR)", fr: "OCR Image IA" },
    shortDescription: {
      en: "Extract clean editable text from screenshots, scanned receipts, documents, and photos.",
      ar: "استخرج نصاً قابلاً للتحرير من لقطات الشاشة والإيصالات والمستندات الممسوحة ضوئياً.",
      fr: "Extrayez du texte modifiable depuis vos captures, scans, factures et photos.",
    },
    seoTitle: {
      en: "Image to Text OCR with AI – Multilingual Extraction | Toolora AI",
      ar: "استخراج النص من الصور بدقة عالية (OCR) | Toolora AI",
      fr: "OCR image vers texte IA multilingue | Toolora AI",
    },
    seoDescription: {
      en: "Convert PNG, JPG, and WEBP images containing printed or handwritten text into editable copy.",
      ar: "حوّل صور PNG و JPG و WEBP إلى نص قابل للنسخ والتحرير بدقة عالية.",
      fr: "Convertissez vos images contenant du texte imprimé ou manuscrit en texte brut.",
    },
    instructions: [
      { en: "Upload a PNG, JPG, or WEBP image containing text.", ar: "ارفع صورة PNG أو JPG أو WEBP تحتوي على نص.", fr: "Importez une image PNG, JPG ou WEBP contenant du texte." },
      { en: "Optionally choose a language hint (e.g. Arabic, French, English).", ar: "يمكنك تحديد تلميح للغة لتعزيز الدقة.", fr: "Indiquez une langue si nécessaire pour optimiser la précision." },
      { en: "Click Extract Text, then copy or download the extracted .txt file.", ar: "اضغط استخراج النص ثم انسخه أو حمّله كملف .txt.", fr: "Lancez l'extraction puis copiez ou téléchargez le fichier .txt." },
    ],
    faqs: [
      {
        question: { en: "Does AI OCR handle handwritten notes and tables?", ar: "هل يقرأ OCR الخط اليدوي والجداول؟", fr: "L'OCR lit-il l'écriture manuscrite ?" },
        answer: {
          en: "Yes, multimodal AI recognition works well on printed documents, receipts, signs, and legible handwriting across multiple scripts.",
          ar: "نعم، يتعرف الذكاء الاصطناعي متعدد الوسائط على المستندات المطبوعة والإيصالات والكتابة اليدوية الواضحة.",
          fr: "Oui, la reconnaissance multimodale lit l'imprimé, les reçus et l'écriture manuscrite lisible.",
        },
      },
    ],
    freeLimitNote: { en: "15 AI operations / day", ar: "15 عملية ذكاء اصطناعي يومياً", fr: "15 opérations IA / jour" },
    premiumLimitNote: { en: "250 AI operations / day", ar: "250 عملية ذكاء اصطناعي يومياً", fr: "250 opérations IA / jour" },
  },

  // TEXT TOOLS
  {
    slug: "word-counter",
    category: "text",
    processing: "local",
    iconName: "FileText",
    title: { en: "Word Counter", ar: "عداد الكلمات", fr: "Compteur de mots" },
    shortDescription: {
      en: "Count words, sentences, paragraphs, reading time, speaking time, and keyword density live.",
      ar: "احسب الكلمات والجمل والفقرات ووقت القراءة والتحدث وكثافة الكلمات المفتاحية فوراً.",
      fr: "Comptez mots, phrases, paragraphes, temps de lecture et densité des mots-clés.",
    },
    seoTitle: {
      en: "Word Counter – Reading Time & Keyword Density | Toolora AI",
      ar: "عداد الكلمات ووقت القراءة وكثافة الكلمات | Toolora AI",
      fr: "Compteur de mots et temps de lecture | Toolora AI",
    },
    seoDescription: {
      en: "Instant offline word counter with sentence stats, reading estimates, and top keyword frequency.",
      ar: "أداة فورية لحساب الكلمات والجمل ووقت القراءة وتكرار الكلمات داخل المتصفح.",
      fr: "Compteur instantané avec temps de lecture, parole et fréquence des mots.",
    },
    instructions: [
      { en: "Type or paste your text into the editor.", ar: "اكتب أو الصق نصك في المحرر.", fr: "Saisissez ou collez votre texte dans l'éditeur." },
      { en: "Read live counts for words, sentences, paragraphs, and reading time.", ar: "شاهد الإحصائيات الفورية للكلمات والجمل ووقت القراءة.", fr: "Consultez les statistiques en temps réel." },
      { en: "Inspect the top keywords table to balance repetition.", ar: "استعرض جدول الكلمات الأكثر تكراراً لمراجعة أسلوبك.", fr: "Analysez la fréquence des mots les plus utilisés." },
    ],
    faqs: [
      {
        question: { en: "How is reading time estimated?", ar: "كيف يتم تقدير وقت القراءة؟", fr: "Comment est calculé le temps de lecture ?" },
        answer: {
          en: "Reading time uses an average pace of 225 words per minute and speaking time uses 135 words per minute.",
          ar: "يعتمد وقت القراءة على معدل 225 كلمة في الدقيقة ووقت التحدث على 135 كلمة في الدقيقة.",
          fr: "La lecture est estimée à 225 mots/min et la parole à 135 mots/min.",
        },
      },
    ],
    freeLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
    premiumLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
  },
  {
    slug: "character-counter",
    category: "text",
    processing: "local",
    iconName: "Hash",
    title: { en: "Character Counter", ar: "عداد الأحرف", fr: "Compteur de caractères" },
    shortDescription: {
      en: "Track exact character counts, UTF-8 bytes, and live limits for SEO, SMS, and social posts.",
      ar: "تابع عدد الأحرف والبايتات وحدود SEO والرسائل ومنصات التواصل لحظياً.",
      fr: "Suivez les caractères exacts, octets UTF-8 et limites SEO, SMS et réseaux sociaux.",
    },
    seoTitle: {
      en: "Character Counter – SEO, Social & SMS Limits | Toolora AI",
      ar: "عداد الأحرف مع حدود SEO ومنصات التواصل | Toolora AI",
      fr: "Compteur de caractères – Limites SEO et réseaux | Toolora AI",
    },
    seoDescription: {
      en: "Measure characters with and without spaces, UTF-8 bytes, and social media character limits in real time.",
      ar: "احسب الأحرف مع المسافات وبدونها وحجم UTF-8 ومؤشرات طول منشورات التواصل.",
      fr: "Mesurez les caractères, octets UTF-8 et jauges X, LinkedIn, méta-description.",
    },
    instructions: [
      { en: "Enter your headline, meta description, SMS, or social copy.", ar: "أدخل العنوان أو الوصف التعريفي أو الرسالة أو المنشور.", fr: "Entrez votre titre, méta-description, SMS ou publication." },
      { en: "Watch exact character and byte counts update with every keystroke.", ar: "راقب عداد الأحرف والبايتات مع كل حرف تكتبه.", fr: "Suivez l'évolution exacte à chaque frappe." },
      { en: "Verify you stay within recommended platform limits.", ar: "تحقق من بقاء النص ضمن الحدود الموصى بها.", fr: "Vérifiez la compatibilité avec chaque plateforme." },
    ],
    faqs: [
      {
        question: { en: "Why do UTF-8 bytes differ from character count?", ar: "لماذا يختلف حجم UTF-8 عن عدد الأحرف؟", fr: "Pourquoi les octets UTF-8 diffèrent-ils ?" },
        answer: {
          en: "Arabic, accented French characters, and emoji take 2 to 4 bytes each in UTF-8, while basic ASCII characters take 1 byte.",
          ar: "تستهلك الأحرف العربية والأحرف المشكلة والرموز التعبيرية 2 إلى 4 بايت في UTF-8.",
          fr: "Les caractères accentués, arabes et emojis utilisent 2 à 4 octets en UTF-8.",
        },
      },
    ],
    freeLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
    premiumLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
  },
  {
    slug: "case-converter",
    category: "text",
    processing: "local",
    iconName: "CaseSensitive",
    title: { en: "Case Converter", ar: "تحويل حالة الأحرف", fr: "Convertisseur de casse" },
    shortDescription: {
      en: "Switch between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and more.",
      ar: "حوّل النصوص بين الأحرف الكبيرة والصغيرة و Title Case و camelCase و snake_case وغيرها.",
      fr: "Convertissez en MAJUSCULES, minuscules, Titre, camelCase, snake_case, kebab-case.",
    },
    seoTitle: {
      en: "Case Converter – Title, camelCase, snake_case & More | Toolora AI",
      ar: "محول حالة الأحرف الإنجليزية والبرمجية | Toolora AI",
      fr: "Convertisseur de casse en ligne | Toolora AI",
    },
    seoDescription: {
      en: "Instant online case converter supporting prose and developer naming conventions.",
      ar: "تحويل فوري لحالة الأحرف للنصوص التحريرية وتسميات المتغيرات البرمجية.",
      fr: "Changez instantanément la casse de vos textes et identifiants développeur.",
    },
    instructions: [
      { en: "Paste your text into the input panel.", ar: "الصق النص في خانة الإدخال.", fr: "Collez votre texte dans le champ." },
      { en: "Click any transformation mode to apply immediately.", ar: "انقر على أي نمط تحويل لتطبيقه فوراً.", fr: "Cliquez sur un mode de transformation." },
      { en: "Copy the converted result or download it as a .txt file.", ar: "انسخ النتيجة أو حمّلها كملف نصي.", fr: "Copiez le résultat ou téléchargez en .txt." },
    ],
    faqs: [
      {
        question: { en: "Which developer casing styles are included?", ar: "ما الأنماط البرمجية المدعومة؟", fr: "Quels formats développeur sont inclus ?" },
        answer: {
          en: "camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE are all supported cleanly.",
          ar: "يدعم المحول camelCase و PascalCase و snake_case و kebab-case و CONSTANT_CASE.",
          fr: "camelCase, PascalCase, snake_case, kebab-case et CONSTANT_CASE sont disponibles.",
        },
      },
    ],
    freeLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
    premiumLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
  },
  {
    slug: "text-formatter",
    category: "text",
    processing: "local",
    iconName: "Wand2",
    title: { en: "Text Formatter", ar: "منسّق النصوص", fr: "Formateur de texte" },
    shortDescription: {
      en: "Clean extra whitespace, remove duplicates, sort lines, strip HTML, and run find & replace.",
      ar: "أزل المسافات الزائدة والأسطر المكررة، رتّب الأسطر، نظّف وسوم HTML وابحث واستبدل.",
      fr: "Nettoyez les espaces, supprimez les doublons, triez les lignes et retirez le HTML.",
    },
    seoTitle: {
      en: "Text Formatter – Clean, Deduplicate & Sort Lines | Toolora AI",
      ar: "منسّق ومُنظّف النصوص أونلاين | Toolora AI",
      fr: "Formateur de texte – Nettoyer et trier | Toolora AI",
    },
    seoDescription: {
      en: "Quickly format raw text, normalize line breaks, deduplicate lists, strip HTML tags, and replace text locally.",
      ar: "نسّق النصوص الخام، أزل التكرارات، نظّف وسوم HTML ونفذ البحث والاستبدال محلياً.",
      fr: "Nettoyez et structurez vos textes et listes en un clic dans votre navigateur.",
    },
    instructions: [
      { en: "Paste raw text or a list into the editor.", ar: "الصق النص الخام أو القائمة داخل المحرر.", fr: "Collez votre texte brut ou liste dans l'éditeur." },
      { en: "Apply one-click cleanup actions or use Find & Replace with optional regex.", ar: "استخدم أزرار التنظيف الفوري أو البحث والاستبدال.", fr: "Appliquez les actions rapides ou Rechercher/Remplacer." },
      { en: "Copy or download the clean formatted text.", ar: "انسخ أو حمّل النص بعد التنسيق.", fr: "Copiez ou téléchargez le texte propre." },
    ],
    faqs: [
      {
        question: { en: "Is my pasted text ever saved?", ar: "هل يتم حفظ النص الذي ألصقه؟", fr: "Mon texte est-il sauvegardé ?" },
        answer: {
          en: "Never. Formatting executes 100% inside your browser memory.",
          ar: "لا، تتم جميع عمليات التنسيق بالكامل داخل ذاكرة متصفحك فقط.",
          fr: "Jamais. Tout le traitement se fait localement dans la mémoire du navigateur.",
        },
      },
    ],
    freeLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
    premiumLimitNote: { en: "Unlimited local usage", ar: "استخدام محلي غير محدود", fr: "Usage local illimité" },
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category);
}
