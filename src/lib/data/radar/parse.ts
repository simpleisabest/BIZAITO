import type { RadarCategoryId, RawEntry } from "./types.ts";

const ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: "\"",
};

export function decodeEntities(value: string) {
  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z][a-z0-9]*);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match);
}

export function stripTags(value: string) {
  return decodeEntities(
    String(value)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function cdata(value: string) {
  const match = String(value).match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return match ? match[1] : value;
}

function rssTag(block: string, name: string) {
  const match = block.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return match ? cdata(match[1]).trim() : "";
}

/** RSS 2.0/Atom 피드에서 제목·링크·발행시각만 뽑는다. 본문은 읽지 않는다. */
export function parseRssFeed(xml: string) {
  const blocks = [...String(xml).matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((match) => match[0]);
  const entries = blocks.length > 0 ? blocks : [...String(xml).matchAll(/<entry\b[\s\S]*?<\/entry>/gi)].map((match) => match[0]);
  return entries
    .map((block) => {
      const atomHref = [...block.matchAll(/<link\b([^>]*)\/?>/gi)]
        .map((match) => match[1].match(/href\s*=\s*"([^"]+)"/i)?.[1] ?? "")
        .find(Boolean) ?? "";
      return {
        externalId: stripTags(rssTag(block, "guid")) || stripTags(rssTag(block, "id")) || stripTags(rssTag(block, "link")),
        link: stripTags(rssTag(block, "link")) || decodeEntities(atomHref),
        publishedAt: normalizeTimestamp(
          rssTag(block, "pubDate") || rssTag(block, "published") || rssTag(block, "updated") || rssTag(block, "dc:date"),
        ),
        title: stripTags(rssTag(block, "title")),
      };
    })
    .filter((entry) => entry.title.length > 0 && entry.link.length > 0);
}

/** 중소벤처기업부 RSS는 `20261208080845` 형식, 일반 피드는 RFC822/ISO를 쓴다. */
export function normalizeTimestamp(value: string): string | null {
  const raw = stripTags(value);
  if (!raw) return null;
  const compact = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?(\d{2})?$/);
  if (compact) {
    const [, year, month, day, hour = "00", minute = "00", second = "00"] = compact;
    // 피드는 한국 시간(KST)으로 발행된다.
    const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}+09:00`;
    return toIsoDate(iso) ? iso : null;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T00:00:00+09:00`;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

const BUSINESS_SCOPE = "지원사업 공고에 대한";

/**
 * 기업마당 지원사업 공고 목록(비로그인 공개 목록)을 읽는다.
 * 표의 열: 번호 · 지원분야 · 지원사업명 · 신청기간 · 소관부처·지자체 · 사업수행기관 · 등록일 · 조회수
 */
export function parseBizinfoList(html: string, sourceId: string): RawEntry[] {
  const body = String(html);
  const caption = body.indexOf(BUSINESS_SCOPE);
  const scopeStart = caption >= 0 ? body.lastIndexOf("<table", caption) : -1;
  const scopeEnd = caption >= 0 ? body.indexOf("</tbody>", caption) : -1;
  const scope = scopeStart >= 0 && scopeEnd > scopeStart ? body.slice(scopeStart, scopeEnd) : body;

  const rows = [...scope.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((match) => match[1]);
  const entries: RawEntry[] = [];

  for (const row of rows) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((match) => match[1]);
    if (cells.length < 7) continue;
    const titleCell = cells[2];
    const href = titleCell.match(/href\s*=\s*"([^"]+)"/i)?.[1];
    const title = stripTags(titleCell);
    if (!href || !title) continue;
    const url = absoluteUrl(decodeEntities(href), "https://www.bizinfo.go.kr");
    const externalId = url?.match(/pblancId=([A-Za-z0-9_]+)/)?.[1];
    if (!url || !externalId) continue;

    entries.push({
      agency: stripTags(cells[4]),
      categoryText: stripTags(cells[1]),
      externalId,
      kind: "grant",
      operator: stripTags(cells[5]),
      periodText: stripTags(cells[3]),
      publishedAt: normalizeTimestamp(stripTags(cells[6])),
      sourceId,
      summary: "",
      title,
      url,
    });
  }

  return entries;
}

export function absoluteUrl(href: string, base: string): string | null {
  try {
    const url = new URL(href, base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export type Period = Readonly<{ startDate: string | null; endDate: string | null }>;

const OPEN_ENDED = /상시|예산\s*소진|소진\s*시|모집\s*완료|완료\s*시|연중|수시|채용\s*시\s*까지/i;
const DATE = /(\d{4})[-./](\d{2})[-./](\d{2})/g;

/** `2026-12-04 ~ 2026-12-28`, `상시 접수`, `예산 소진시까지` 같은 표기를 다룬다. */
export function parsePeriod(text: string): Period {
  const cleaned = stripTags(text);
  const dates = [...cleaned.matchAll(DATE)].map((match) => `${match[1]}-${match[2]}-${match[3]}`);
  if (dates.length >= 2) return { startDate: dates[0], endDate: dates[1] };
  if (dates.length === 1) return { startDate: null, endDate: dates[0] };
  if (OPEN_ENDED.test(cleaned)) return { startDate: null, endDate: null };
  return { startDate: null, endDate: null };
}

export function isOpenEndedPeriod(text: string) {
  return !/\d{4}/.test(text) && OPEN_ENDED.test(text);
}

const REGION_NAMES: readonly (readonly [string, string])[] = [
  ["전남광주", "전남광주"],
  ["서울", "서울"],
  ["부산", "부산"],
  ["대구", "대구"],
  ["인천", "인천"],
  ["광주", "광주"],
  ["대전", "대전"],
  ["울산", "울산"],
  ["세종", "세종"],
  ["경기", "경기"],
  ["강원", "강원"],
  ["충북", "충북"],
  ["충남", "충남"],
  ["전북", "전북"],
  ["전남", "전남"],
  ["경북", "경북"],
  ["경남", "경남"],
  ["제주", "제주"],
  ["경상북도", "경북"],
  ["경상남도", "경남"],
  ["전라북도", "전북"],
  ["전라남도", "전남"],
  ["충청북도", "충북"],
  ["충청남도", "충남"],
  ["경기도", "경기"],
  ["강원특별자치도", "강원"],
  ["제주특별자치도", "제주"],
  ["서울특별시", "서울"],
  ["부산광역시", "부산"],
  ["대구광역시", "대구"],
  ["인천광역시", "인천"],
  ["광주광역시", "광주"],
  ["대전광역시", "대전"],
  ["울산광역시", "울산"],
  ["세종특별자치시", "세종"],
] as const;

const NON_REGION_LABELS = /공고|안내|모집|변경|연장|재공고|긴급|공지|알림|추가|수정|정정|예고/;

function regionOf(text: string): string | null {
  for (const [token, canonical] of REGION_NAMES) {
    if (text.includes(token)) return canonical;
  }
  return null;
}

/** 제목 선두 `[전북]` 표기를 우선 쓰고, 없으면 소관 기관명에서 광역 단위를 찾는다. */
export function detectRegion(title: string, agency: string): string {
  const bracket = title.match(/^\s*\[([^\]]{1,14})\]/);
  if (bracket) {
    const inner = bracket[1];
    const fromBracket = regionOf(inner);
    if (fromBracket) return fromBracket;
    if (!NON_REGION_LABELS.test(inner)) {
      // 기초자치단체만 적힌 경우(예: `[관악구]`)는 소관 기관에서 광역을 찾는다.
      const fromAgency = regionOf(agency);
      if (fromAgency) return fromAgency;
    }
  }
  return regionOf(agency) ?? "전국";
}

const CATEGORY_BY_TEXT: readonly (readonly [RegExp, RadarCategoryId])[] = [
  [/금융/, "finance"],
  [/창업/, "startup"],
  [/기술/, "tech"],
  [/인력/, "hiring"],
  [/수출/, "export"],
  [/내수/, "domestic"],
  [/경영/, "management"],
];

const CATEGORY_BY_KEYWORD: readonly (readonly [RegExp, RadarCategoryId])[] = [
  [/수출|해외|전시회|무역|글로벌|해외진출/, "export"],
  [/융자|보증|자금|대출|금리|투자|펀드|보조금|정책자금/, "finance"],
  [/창업|사업화|액셀러레이터|멘토링|보육/, "startup"],
  [/R&D|연구|기술|특허|시험|인증|스마트공장|AI|인공지능|데이터/, "tech"],
  [/채용|고용|인력|일자리|교육|양성/, "hiring"],
  [/판로|유통|마케팅|홍보|입점|내수|온라인|쇼핑몰|컨설팅/, "domestic"],
  [/소상공인|자영업|전통시장|골목/, "management"],
];

/** 원문 분야 표기가 있으면 그대로 쓰고, 없으면 제목 키워드로 분류한다(자동 분류임을 화면에 표시). */
export function categorize(categoryText: string, title: string, kind: RawEntry["kind"]): RadarCategoryId {
  for (const [pattern, id] of CATEGORY_BY_TEXT) {
    if (pattern.test(categoryText)) return id;
  }
  for (const [pattern, id] of CATEGORY_BY_KEYWORD) {
    if (pattern.test(title)) return id;
  }
  return kind === "press" ? "policy" : "other";
}

const TAG_RULES: readonly (readonly [string, RegExp])[] = [
  ["소상공인·1인", /소상공인|자영업|소공인|1인|골목|전통시장/],
  ["디지털·온라인", /온라인|디지털|이커머스|쇼핑몰|스마트|AI|인공지능|데이터|홈페이지|앱|플랫폼|SNS|콘텐츠/],
  ["판로·마케팅", /판로|마케팅|홍보|전시|입점|유통|광고|브랜딩/],
  ["자금·보증", /융자|보증|자금|대출|금리|투자|보조금|바우처|지원금/],
  ["창업·사업화", /창업|사업화|멘토링|액셀러레이팅|보육/],
  ["수출·해외", /수출|해외|글로벌|무역/],
  ["시설·장비", /시설|장비|설비|공간|임차|리모델링|스마트공장/],
  ["교육·컨설팅", /교육|컨설팅|멘토링|아카데미|연수/],
];

export function tagsOf(title: string, summary = ""): string[] {
  const haystack = `${title} ${summary}`;
  return TAG_RULES.filter(([, pattern]) => pattern.test(haystack)).map(([tag]) => tag);
}

function toIsoDate(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/** 수집 결과를 화면·통계에서 쓸 날짜(YYYY-MM-DD, KST)로 바꾼다. */
export function kstDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const shifted = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}
