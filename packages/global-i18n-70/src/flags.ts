/**
 * 언어 코드 → 표준 유니코드 국기 이모지.
 *
 * 대표님 지시: "국기를 이미지로 그리지 말고 표준 국기 이모지를 그대로 쓰고,
 * 언어와 국기가 절대 어긋나면 안 된다."
 * - 여기 한 곳에서만 매칭을 정의하고 모든 화면(헤더 팝오버·70개 언어 창)이 같은 표를 쓴다.
 * - 지역이 여러 곳인 언어(영어·스페인어·포르투갈어·아랍어)는 대표 국기를 쓴다.
 * - 표에 없는 언어는 세계 지도(🌐)로 표시한다.
 */
const FLAGS: Readonly<Record<string, string>> = {
  ko: "🇰🇷",
  en: "🇺🇸",
  ja: "🇯🇵",
  "zh-CN": "🇨🇳",
  "zh-TW": "🇹🇼",
  zh: "🇨🇳",
  es: "🇪🇸",
  fr: "🇫🇷",
  de: "🇩🇪",
  pt: "🇵🇹",
  vi: "🇻🇳",
  th: "🇹🇭",
  id: "🇮🇩",
  ar: "🇸🇦",
  hi: "🇮🇳",
  ru: "🇷🇺",
  it: "🇮🇹",
  nl: "🇳🇱",
  pl: "🇵🇱",
  tr: "🇹🇷",
  uk: "🇺🇦",
  sv: "🇸🇪",
  da: "🇩🇰",
  no: "🇳🇴",
  fi: "🇫🇮",
  cs: "🇨🇿",
  sk: "🇸🇰",
  hu: "🇭🇺",
  ro: "🇷🇴",
  bg: "🇧🇬",
  el: "🇬🇷",
  he: "🇮🇱",
  fa: "🇮🇷",
  ur: "🇵🇰",
  bn: "🇧🇩",
  ta: "🇮🇳",
  te: "🇮🇳",
  ml: "🇮🇳",
  kn: "🇮🇳",
  gu: "🇮🇳",
  mr: "🇮🇳",
  pa: "🇮🇳",
  ne: "🇳🇵",
  si: "🇱🇰",
  km: "🇰🇭",
  lo: "🇱🇦",
  my: "🇲🇲",
  ms: "🇲🇾",
  tl: "🇵🇭",
  fil: "🇵🇭",
  sw: "🇰🇪",
  am: "🇪🇹",
  ha: "🇳🇬",
  yo: "🇳🇬",
  ig: "🇳🇬",
  zu: "🇿🇦",
  af: "🇿🇦",
  sr: "🇷🇸",
  hr: "🇭🇷",
  sl: "🇸🇮",
  lt: "🇱🇹",
  lv: "🇱🇻",
  et: "🇪🇪",
  ca: "🇪🇸",
  eu: "🇪🇸",
  gl: "🇪🇸",
  is: "🇮🇸",
  ga: "🇮🇪",
  cy: "🇬🇧",
  mt: "🇲🇹",
  sq: "🇦🇱",
  mk: "🇲🇰",
  bs: "🇧🇦",
  az: "🇦🇿",
  kk: "🇰🇿",
  uz: "🇺🇿",
  ky: "🇰🇬",
  tg: "🇹🇯",
  mn: "🇲🇳",
  ka: "🇬🇪",
  hy: "🇦🇲",
  so: "🇸🇴",
};

const REGION_FALLBACK: readonly (readonly [string, string])[] = [
  ["Asia-Pacific", "🌏"],
  ["Europe", "🇪🇺"],
  ["Middle East", "🌍"],
  ["Africa", "🌍"],
  ["Americas", "🌎"],
  ["Global", "🌐"],
];

/** 언어 코드의 국기 이모지. 정확히 일치하는 코드 → 기본 언어 코드(ko-KR → ko) 순으로 찾는다. */
export function flagFor(code: string, region?: string): string {
  const exact = FLAGS[code];
  if (exact) return exact;
  const base = code.split("-")[0];
  const baseFlag = FLAGS[base];
  if (baseFlag) return baseFlag;
  if (region) {
    for (const [name, flag] of REGION_FALLBACK) if (region === name) return flag;
  }
  return "🌐";
}
