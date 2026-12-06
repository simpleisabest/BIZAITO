/**
 * Share copy (2026-12-06 대표님 지시).
 * A bare link gives no reason to tap, so each share carries one quiet sentence about what
 * the platform holds. Pasted as plain text: no markdown, no exclamation marks, nothing that
 * reads like an advert or a smishing link.
 */
const COPY: Record<string, string> = {
  ko: "업무 자동화 도구부터 AI 쇼핑몰까지 한곳에 모아둔 플랫폼이에요. 직접 써보거나 사업에 붙이기 전에 먼저 둘러보기 괜찮습니다.",
  en: "A platform that gathers work automation tools and an AI store in one place. Worth a look before you attach anything to your business.",
  ja: "業務自動化ツールからAIストアまでを一か所にまとめたプラットフォームです。仕事に組み込む前に、まず眺めてみるのがおすすめです。",
  es: "Una plataforma que reúne herramientas de automatización y una tienda de IA en un solo lugar. Merece un vistazo antes de sumarla a tu negocio.",
  de: "Eine Plattform, die Werkzeuge zur Arbeitsautomatisierung und einen KI-Store an einem Ort bündelt. Lohnt einen Blick, bevor du sie im Geschäft einsetzt.",
  fr: "Une plateforme qui réunit des outils d’automatisation et une boutique d’IA au même endroit. À parcourir avant de l’intégrer à votre activité.",
  zh: "把业务自动化工具和 AI 商店集中在一处的平台。接入业务之前先看看比较稳妥。",
  "zh-CN": "把业务自动化工具和 AI 商店集中在一处的平台。接入业务之前先看看比较稳妥。",
  "zh-TW": "把業務自動化工具和 AI 商店集中在一處的平台。接上業務之前先看看比較妥當。",
  pt: "Uma plataforma que reúne ferramentas de automação e uma loja de IA em um só lugar. Vale conhecer antes de aplicar no seu negócio.",
  it: "Una piattaforma che raccoglie strumenti di automazione e uno store di IA in un unico posto. Vale un'occhiata prima di usarla nel lavoro.",
  id: "Platform yang mengumpulkan alat otomasi kerja dan toko AI di satu tempat. Layak dilihat dulu sebelum dipakai di bisnis.",
  vi: "Nền tảng gom công cụ tự động hóa công việc và cửa hàng AI về một chỗ. Nên xem qua trước khi áp dụng vào công việc.",
  hi: "काम के ऑटोमेशन टूल और AI स्टोर एक ही जगह पर। कारोबार में जोड़ने से पहले एक बार देख लेना ठीक रहता है।",
  ru: "Платформа, где собраны инструменты автоматизации работы и магазин ИИ. Стоит посмотреть, прежде чем подключать к делу.",
};

export function shareTextFor(locale: string): string {
  const base = locale.slice(0, 2).toLowerCase();
  return COPY[locale] ?? COPY[base] ?? COPY.en ?? "";
}

export function buildShareText(locale: string, url: string): string {
  return `${shareTextFor(locale)}\n${url}`;
}
