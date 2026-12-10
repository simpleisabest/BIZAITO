/**
 * 무료 홈페이지 HTML·SEO 자가진단 — 실제 서버 실측 채점 엔진.
 *
 * 2026-12-10 대표님 지시:
 * - 신청 폼만 받는 퍼널이 아니라, 주소만 넣으면 5초 만에 100점 만점 점수와
 *   항목별 O/X 진단표를 보여 주는 **진짜 진단 도구**여야 한다.
 * - 재료는 서버가 직접 가져온다: 공개 HTML + `/robots.txt` + `/sitemap.xml`.
 *   6~8초 타임아웃, 세 요청은 동시에 보낸다.
 *
 * 안전(SSRF)
 * - http/https 공개 주소만 허용한다. 사설 IP·루프백·링크로컬·내부 도메인·특이 포트는 거부한다.
 * - 리다이렉트는 따라가되(최대 3회) 매 홉마다 같은 검사를 다시 한다.
 *   `Location: http://127.0.0.1/` 같은 우회를 막기 위해서다.
 * - Cloudflare 배포에서는 `global_fetch_strictly_public` 플래그가 한 겹 더 막아 준다.
 *
 * 개인정보
 * - 진단은 주소만 받는다. 방문자 IP는 남기지 않는다.
 * - 크롤러에게는 정체를 밝힌다(`BIZAITO-SEO-Audit` UA). 남의 사이트에 부하를 주지 않도록
 *   한 번 진단에 최대 3요청만 보낸다.
 */

export type AuditStatus = "pass" | "warn" | "fail";

export type AuditCategoryKey = "speed" | "crawl" | "mobile" | "trust" | "security";

export type SeoAuditItem = {
  id: string;
  category: AuditCategoryKey;
  label: string;
  status: AuditStatus;
  earned: number;
  max: number;
  /** 실제로 확인된 값 — 화면에 그대로 보여 준다. */
  detail: string;
  /** 고치는 방법(짧게). */
  fix: string;
};

export type SeoAuditCategory = {
  key: AuditCategoryKey;
  title: string;
  hint: string;
  earned: number;
  max: number;
};

export type SeoAuditPriority = {
  id: string;
  label: string;
  gain: number;
  detail: string;
  fix: string;
};

export type SeoAuditResult = {
  inputUrl: string;
  finalUrl: string;
  host: string;
  score: number;
  grade: string;
  gradeNote: string;
  fetchedAt: string;
  durationMs: number;
  httpStatus: number;
  encoding: string;
  responseMs: number;
  robotsStatus: number;
  sitemapStatus: number;
  title: string;
  categories: SeoAuditCategory[];
  items: SeoAuditItem[];
  priorities: SeoAuditPriority[];
  /** 시험 삼아 넣은 사실 메모(예: 리다이렉트로 최종 주소가 바뀜). */
  notes: string[];
};

export type SeoAuditErrorCode =
  | "invalid_url"
  | "blocked_url"
  | "fetch_failed"
  | "timeout"
  | "not_html";

export class SeoAuditError extends Error {
  readonly code: SeoAuditErrorCode;
  constructor(code: SeoAuditErrorCode, message: string) {
    super(message);
    this.name = "SeoAuditError";
    this.code = code;
  }
}

export const AUDIT_CATEGORY_META: Record<AuditCategoryKey, { title: string; hint: string; icon: string }> = {
  speed: {
    title: "인코딩 · 서버 응답 속도",
    hint: "한글이 깨지지 않는지, 첫 화면이 빨리 뜨는지, 캐시가 살아 있는지 봅니다.",
    icon: "⚡",
  },
  crawl: {
    title: "검색엔진 · AI 봇 수집",
    hint: "구글·네이버·AI가 사이트를 찾아 읽을 수 있는 구조인지 봅니다.",
    icon: "🔎",
  },
  mobile: {
    title: "모바일 UX · 접근성",
    hint: "휴대폰에서 두 손가락으로 키울 수 있는지, 앱처럼 설치되는지 봅니다.",
    icon: "📱",
  },
  trust: {
    title: "공유 · 신뢰도",
    hint: "카톡·문자로 링크를 보냈을 때 제목·설명·사진이 제대로 뜨는지 봅니다.",
    icon: "🤝",
  },
  security: {
    title: "기본 보안 · 신뢰",
    hint: "자물쇠(https)와 오래된 서버 정보 노출을 봅니다.",
    icon: "🛡",
  },
};

const USER_AGENT = "Mozilla/5.0 (compatible; BIZAITO-SEO-Audit/1.0; +https://www.bizaito.com/seo-audit)";
const HTML_TIMEOUT_MS = 7000;
const FILE_TIMEOUT_MS = 6000;
const MAX_HTML_BYTES = 700_000;
const MAX_FILE_BYTES = 200_000;
const MAX_REDIRECTS = 3;

/* ── 주소 검사(SSRF 방어) ───────────────────────────────────────────── */

function parseIpv4Part(part: string): number | null {
  if (!part) return null;
  if (/^0x[0-9a-f]+$/i.test(part)) {
    const value = Number.parseInt(part.slice(2), 16);
    return Number.isFinite(value) && value <= 255 ? value : null;
  }
  if (/^0[0-7]+$/.test(part)) {
    const value = Number.parseInt(part.slice(1), 8);
    return Number.isFinite(value) && value <= 255 ? value : null;
  }
  if (/^\d+$/.test(part)) {
    const value = Number(part);
    return value <= 255 ? value : null;
  }
  return null;
}

/** `127.0.0.1`, `2130706433`, `0x7f000001`처럼 IPv4로 읽히는 표기를 모두 배열로 바꾼다. */
function parseIpv4(host: string): number[] | null {
  const parts = host.split(".");
  if (parts.length === 1 && /^\d+$/.test(host)) {
    const value = Number(host);
    if (!Number.isFinite(value) || value > 0xffffffff) return null;
    return [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
  }
  if (parts.length !== 4) return null;
  const octets: number[] = [];
  for (const part of parts) {
    const value = parseIpv4Part(part);
    if (value === null) return null;
    octets.push(value);
  }
  return octets;
}

function isBlockedIpv4(octets: readonly number[]): boolean {
  const [a = 0, b = 0, c = 0] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // 캐리어 NAT
  if (a === 169 && b === 254) return true; // 링크로컬(클라우드 메타데이터)
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // 문서용
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  if (a >= 224) return true; // 멀티캐스트·예약
  return false;
}

function isBlockedIpv6(raw: string): boolean {
  const value = raw.toLowerCase().split("%")[0] ?? "";
  if (value === "::" || value === "::1") return true;
  if (/^fe[89ab]/.test(value)) return true; // 링크로컬
  if (/^f[cd]/.test(value)) return true; // 유니크 로컬
  if (value.startsWith("ff")) return true; // 멀티캐스트
  if (value.startsWith("64:ff9b:")) return true;
  if (value.startsWith("2001:db8")) return true;
  if (value.startsWith("::ffff:")) {
    const embedded = parseIpv4(value.slice("::ffff:".length));
    return embedded ? isBlockedIpv4(embedded) : true;
  }
  return false;
}

/** 공개 인터넷 주소인가? 내부망·로컬호스트·내부 도메인이면 true(차단). */
export function isBlockedHostname(rawHostname: string): boolean {
  const host = rawHostname.trim().toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (host.includes("\u0000")) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".intranet") ||
    host.endsWith(".lan") ||
    host.endsWith(".corp") ||
    host.endsWith(".home.arpa")
  ) {
    return true;
  }
  if (host.startsWith("[") || host.includes(":")) {
    return isBlockedIpv6(host.replace(/^\[/, "").replace(/\]$/, ""));
  }
  const ipv4 = parseIpv4(host);
  if (ipv4) return isBlockedIpv4(ipv4);
  // 점이 없는 이름(intranet, nas, router …)은 공개 주소가 아니다.
  if (!host.includes(".")) return true;
  return false;
}

/** 사용자가 붙여 넣은 주소를 진단용 URL로 정리한다. 안전하지 않으면 SeoAuditError. */
export function normalizeAuditUrl(raw: string): URL {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) throw new SeoAuditError("invalid_url", "진단할 홈페이지 주소를 입력해 주세요.");
  if (trimmed.length > 500) throw new SeoAuditError("invalid_url", "주소가 너무 깁니다. 사이트 대표 주소만 넣어 주세요.");

  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new SeoAuditError("invalid_url", "주소 형식을 확인해 주세요. 예: www.example.co.kr");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SeoAuditError("blocked_url", "http 또는 https 홈페이지 주소만 진단할 수 있습니다.");
  }
  if (url.username || url.password) {
    throw new SeoAuditError("blocked_url", "아이디·비밀번호가 들어간 주소는 진단할 수 없습니다.");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new SeoAuditError("blocked_url", "일반 홈페이지 포트(80·443)만 진단할 수 있습니다.");
  }
  if (!url.hostname || isBlockedHostname(url.hostname)) {
    throw new SeoAuditError("blocked_url", "공개된 홈페이지 주소만 진단할 수 있습니다. 내부망·로컬 주소는 열지 않습니다.");
  }
  url.hash = "";
  return url;
}

/* ── 가져오기 ───────────────────────────────────────────────────────── */

type FetchedPage = {
  url: string;
  status: number;
  headers: Headers;
  bytes: Uint8Array;
  truncated: boolean;
  ms: number;
};

async function readCapped(response: Response, maxBytes: number): Promise<{ bytes: Uint8Array; truncated: boolean }> {
  const reader = response.body?.getReader();
  if (!reader) return { bytes: new Uint8Array(0), truncated: false };
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      const room = maxBytes - total;
      if (value.byteLength >= room) {
        chunks.push(value.subarray(0, room));
        total = maxBytes;
        truncated = true;
        await reader.cancel().catch(() => undefined);
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } catch {
    // 중간에 끊겨도 읽은 만큼은 쓴다(진단은 계속).
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { bytes: merged, truncated };
}

async function fetchResource(url: string, timeoutMs: number, maxBytes: number): Promise<FetchedPage> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5",
        "accept-language": "ko-KR,ko;q=0.9,en;q=0.7",
      },
    });
    const { bytes, truncated } = await readCapped(response, maxBytes);
    return {
      url: response.url || url,
      status: response.status,
      headers: response.headers,
      bytes,
      truncated,
      ms: Date.now() - started,
    };
  } catch (error) {
    const aborted = controller.signal.aborted || (error instanceof Error && error.name === "AbortError");
    if (aborted) {
      throw new SeoAuditError("timeout", "사이트가 6~8초 안에 응답하지 않았습니다. 잠시 뒤 다시 시도해 주세요.");
    }
    const fetchError = new SeoAuditError(
      "fetch_failed",
      "사이트에 접속하지 못했습니다. 주소가 맞는지, 외부 접속을 막아 두지 않았는지 확인해 주세요.",
    );
    throw fetchError;
  } finally {
    clearTimeout(timer);
  }
}

/** 리다이렉트를 직접 따라가며 홉마다 SSRF 검사를 다시 한다. */
async function fetchPage(start: URL): Promise<FetchedPage> {
  let current = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const page = await fetchResource(current.toString(), HTML_TIMEOUT_MS, MAX_HTML_BYTES);
    if (page.status >= 300 && page.status < 400) {
      const location = page.headers.get("location");
      if (!location) return page;
      let next: URL;
      try {
        next = new URL(location, current);
      } catch {
        return page;
      }
      if (next.protocol !== "http:" && next.protocol !== "https:") return page;
      if (next.hostname && isBlockedHostname(next.hostname)) {
        throw new SeoAuditError("blocked_url", "홈페이지가 내부망 주소로 넘겨 주려 했습니다. 안전을 위해 진단을 멈췄습니다.");
      }
      current = next;
      continue;
    }
    if (page.status >= 400) {
      throw new SeoAuditError(
        "fetch_failed",
        `홈페이지가 ${page.status} 응답을 돌려줬습니다. 주소를 확인하시고, 막혀 있다면 사이트 관리자에게 문의해 주세요.`,
      );
    }
    return page;
  }
  throw new SeoAuditError("fetch_failed", "주소 이동(리다이렉트)이 너무 많아 진단을 멈췄습니다.");
}

/* ── HTML 읽기 ─────────────────────────────────────────────────────── */

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_match, code: string) => {
      const point = Number(code);
      return Number.isFinite(point) && point > 0 && point < 0x110000 ? String.fromCodePoint(point) : "";
    });
}

function parseAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    const key = (match[1] ?? "").toLowerCase();
    if (!key || key in attrs) continue;
    attrs[key] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

function eachTag(html: string, tag: string, visit: (attrs: Record<string, string>) => void): void {
  const pattern = new RegExp(`<${tag}\\b([^>]*)>`, "gi");
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html))) {
    visit(parseAttributes(match[1] ?? ""));
  }
}

export type HtmlSignals = {
  lang: string;
  title: string;
  declaredCharset: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  hasJsonLd: boolean;
  viewport: string;
  hasManifest: boolean;
  hasCanonical: boolean;
  hasLegalLinks: boolean;
  assetUrlCount: number;
  cacheBustingRefs: string[];
};

const TIMESTAMP_QUERY_PATTERNS: readonly RegExp[] = [
  /(?:19|20)\d{2}[-_.]?\d{2}[-_.]?\d{2}/, // 2026-12-10 · 20261210
  /\d{10,}/, // 유닉스 타임스탬프
  /(?:오전|오후)\s*\d{1,2}:\d{2}/, // ASP.NET 출력: 오후 12:17:51
  /\b\d{1,2}:\d{2}:\d{2}\b/,
];

/** `?2026-12-10 오후 12:17:51`처럼 붙은 주소는 매번 새 주소가 되어 캐시가 통째로 무력화된다. */
function looksCacheBusting(ref: string): boolean {
  const queryIndex = ref.indexOf("?");
  if (queryIndex < 0) return false;
  const query = decodeURIComponent(ref.slice(queryIndex + 1));
  if (!query) return false;
  return TIMESTAMP_QUERY_PATTERNS.some((pattern) => pattern.test(query));
}

export function parseHtmlSignals(html: string): HtmlSignals {
  const signals: HtmlSignals = {
    lang: "",
    title: "",
    declaredCharset: "",
    metaDescription: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    hasJsonLd: false,
    viewport: "",
    hasManifest: false,
    hasCanonical: false,
    hasLegalLinks: false,
    assetUrlCount: 0,
    cacheBustingRefs: [],
  };

  const htmlMatch = /<html\b([^>]*)>/i.exec(html);
  if (htmlMatch) {
    const lang = parseAttributes(htmlMatch[1] ?? "").lang ?? "";
    signals.lang = lang.trim();
  }

  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  if (titleMatch) signals.title = decodeEntities((titleMatch[1] ?? "").trim()).slice(0, 200);

  eachTag(html, "meta", (attrs) => {
    if (!signals.declaredCharset && attrs.charset) signals.declaredCharset = attrs.charset.trim();
    const key = (attrs.name || attrs.property || attrs["http-equiv"] || "").trim().toLowerCase();
    const content = (attrs.content ?? "").trim();
    if (key === "content-type" && content.toLowerCase().includes("charset=")) {
      const charset = content.split(/charset=/i)[1]?.split(/[;"']/)[0]?.trim();
      if (charset && !signals.declaredCharset) signals.declaredCharset = charset;
    }
    if (key === "viewport") signals.viewport = content;
    if (key === "description" && !signals.metaDescription) signals.metaDescription = content;
    if (key === "og:title" && !signals.ogTitle) signals.ogTitle = content;
    if (key === "og:description" && !signals.ogDescription) signals.ogDescription = content;
    if (key === "og:image" && !signals.ogImage) signals.ogImage = content;
  });

  eachTag(html, "link", (attrs) => {
    const rel = (attrs.rel ?? "").toLowerCase();
    const href = (attrs.href ?? "").trim();
    if (rel.split(/\s+/).includes("manifest") && href) signals.hasManifest = true;
    if (rel.split(/\s+/).includes("canonical") && href) signals.hasCanonical = true;
    if (rel.split(/\s+/).includes("stylesheet") && href) {
      signals.assetUrlCount += 1;
      if (looksCacheBusting(href)) signals.cacheBustingRefs.push(href);
    }
  });

  eachTag(html, "script", (attrs) => {
    const type = (attrs.type ?? "").toLowerCase();
    if (type.includes("ld+json")) signals.hasJsonLd = true;
    const src = (attrs.src ?? "").trim();
    if (src) {
      signals.assetUrlCount += 1;
      if (looksCacheBusting(src)) signals.cacheBustingRefs.push(src);
    }
  });

  const lower = html.toLowerCase();
  signals.hasLegalLinks =
    /href\s*=\s*["'][^"']*(privacy|terms|policy|agreement|personal|legal)[^"']*["']/i.test(html) ||
    lower.includes("이용약관") ||
    lower.includes("개인정보처리방침") ||
    lower.includes("개인정보 처리방침");

  signals.cacheBustingRefs = Array.from(new Set(signals.cacheBustingRefs)).slice(0, 5);
  return signals;
}

/* ── 채점 ──────────────────────────────────────────────────────────── */

type ScoreInput = {
  inputUrl: string;
  finalUrl: string;
  httpStatus: number;
  responseMs: number;
  headers: Headers;
  signals: HtmlSignals;
  encoding: { validUtf8: boolean; used: string };
  robots: { status: number; text: string };
  sitemap: { status: number; text: string };
  notes?: string[];
};

function statusOf(ok: boolean, partial: boolean): AuditStatus {
  if (ok) return "pass";
  return partial ? "warn" : "fail";
}

function clip(value: string, length = 110): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > length ? `${clean.slice(0, length)}…` : clean;
}

export function scoreAudit(input: ScoreInput): SeoAuditResult {
  const { signals } = input;
  const items: SeoAuditItem[] = [];
  const push = (item: SeoAuditItem) => items.push(item);

  /* ── ① 인코딩 · 서버 응답 속도 (20점) ── */
  const declared = input.signals.declaredCharset.toLowerCase();
  const europeanCharset = /euc-?kr|ks_c_5601|windows-949|cp949|iso-2022-kr/.test(declared);
  const utf8Declared = declared.includes("utf-8") || declared.includes("utf8");
  const utf8Ok = input.encoding.validUtf8 && !europeanCharset;

  push({
    id: "charset",
    category: "speed",
    label: "문자 인코딩 (UTF-8)",
    status: utf8Ok ? (utf8Declared ? "pass" : "warn") : "fail",
    earned: utf8Ok ? (utf8Declared ? 8 : 6) : 0,
    max: 8,
    detail: europeanCharset
      ? `EUC-KR(완성형) 인코딩입니다. 선언값: ${clip(input.signals.declaredCharset || "EUC-KR", 30)}`
      : utf8Ok
        ? utf8Declared
          ? "UTF-8로 선언되어 있고 실제 바이트도 정상 UTF-8입니다."
          : "바이트는 UTF-8이지만 선언(meta charset)이 없어 브라우저마다 다르게 읽힐 수 있습니다."
        : "UTF-8이 아닌 인코딩으로 저장되어 한글이 깨질 수 있습니다.",
    fix: "모든 페이지를 UTF-8로 저장하고 <meta charset=\"utf-8\">를 <head> 첫 줄에 둡니다.",
  });

  const fast = input.responseMs <= 1200;
  const slow = input.responseMs > 3000;
  push({
    id: "response-time",
    category: "speed",
    label: "서버 응답 속도",
    status: statusOf(fast, !slow),
    earned: fast ? 4 : slow ? 0 : 2,
    max: 4,
    detail: `첫 HTML 응답까지 약 ${(input.responseMs / 1000).toFixed(2)}초 (측정 위치에 따라 조금 다를 수 있습니다).`,
    fix: "캐시(CDN)를 앞에 두고, 첫 화면에 필요한 것만 먼저 보냅니다.",
  });

  const cacheControl = (input.headers.get("cache-control") ?? "").toLowerCase();
  const cacheable = /(s-maxage|max-age)\s*=\s*[1-9]/.test(cacheControl) && !cacheControl.includes("no-store");
  const cacheBlocked = /no-store|no-cache|must-revalidate/.test(cacheControl) || !cacheControl;
  push({
    id: "cache-control",
    category: "speed",
    label: "캐시 헤더 (Cache-Control)",
    status: statusOf(cacheable, cacheBlocked),
    earned: cacheable ? 4 : cacheBlocked ? 1 : 2,
    max: 4,
    detail: cacheControl
      ? `Cache-Control: ${clip(cacheControl, 90)}`
      : "Cache-Control 헤더가 없습니다. 브라우저와 검색 로봇이 매번 서버를 다시 찾습니다.",
    fix: "이미지·CSS·JS에는 길게(1년), HTML에는 짧게(5~10분) 캐시를 둡니다.",
  });

  const busting = signals.cacheBustingRefs;
  push({
    id: "cache-busting",
    category: "speed",
    label: "캐시 무력화 주소",
    status: busting.length > 0 ? "fail" : "pass",
    earned: busting.length > 0 ? 0 : 4,
    max: 4,
    detail:
      busting.length > 0
        ? `CSS·JS 주소에 날짜·시간이 붙어 있습니다: ${clip(busting[0], 90)}`
        : "CSS·JS 주소에 날짜·시간 쿼리스트링이 없습니다.",
    fix: "?2026-12-10 12:17:51 같은 날짜·시간 쿼리스트링을 빼고, 파일 내용이 바뀔 때만 파일명을 바꿉니다.",
  });

  /* ── ② 검색엔진 · AI 봇 수집 (30점) ── */
  const robotsOk = input.robots.status === 200 && !/<html/i.test(input.robots.text);
  const robotsBlocksAll = /^\s*disallow:\s*\/\s*$/im.test(input.robots.text) && !/^\s*allow:\s*\//im.test(input.robots.text);
  push({
    id: "robots",
    category: "crawl",
    label: "robots.txt",
    status: robotsOk ? (robotsBlocksAll ? "warn" : "pass") : "fail",
    earned: robotsOk ? (robotsBlocksAll ? 4 : 8) : 0,
    max: 8,
    detail: robotsOk
      ? robotsBlocksAll
        ? "robots.txt는 있지만 전체 수집을 막고 있습니다(Disallow: /)."
        : "robots.txt가 정상(200)으로 열립니다."
      : `robots.txt가 ${input.robots.status} 응답입니다. 검색 로봇이 규칙을 확인하지 못합니다.`,
    fix: "루트에 robots.txt를 두고 Sitemap: https://내주소/sitemap.xml 한 줄을 넣습니다.",
  });

  const sitemapOk = input.sitemap.status === 200 && /<(urlset|sitemapindex)/i.test(input.sitemap.text);
  const sitemapHtml = input.sitemap.status === 200 && /<html/i.test(input.sitemap.text);
  push({
    id: "sitemap",
    category: "crawl",
    label: "sitemap.xml",
    status: sitemapOk ? "pass" : sitemapHtml ? "warn" : "fail",
    earned: sitemapOk ? 6 : sitemapHtml ? 2 : 0,
    max: 6,
    detail: sitemapOk
      ? "sitemap.xml이 정상(200)으로 열립니다."
      : `sitemap.xml이 ${input.sitemap.status} 응답입니다. 새 글·상품 주소를 검색엔진이 스스로 찾아야 합니다.`,
    fix: "사이트맵을 자동 생성해 /sitemap.xml에 두고, robots.txt와 서치콘솔에 제출합니다.",
  });

  const description = signals.metaDescription.trim();
  const descriptionLength = Array.from(description).length;
  push({
    id: "meta-description",
    category: "crawl",
    label: "검색 결과 설명 (meta description)",
    status: descriptionLength >= 50 && descriptionLength <= 170 ? "pass" : descriptionLength > 0 ? "warn" : "fail",
    earned: descriptionLength >= 50 && descriptionLength <= 170 ? 6 : descriptionLength > 0 ? 3 : 0,
    max: 6,
    detail:
      descriptionLength > 0
        ? `${descriptionLength}자: ${clip(description, 80)}`
        : "meta description이 없습니다. 구글·네이버 검색 결과에 아무 설명이나 붙습니다.",
    fix: "각 페이지마다 50~160자 설명을 넣습니다. 손님이 검색에서 눌러 볼 이유를 한 문장으로.",
  });

  const ogDescription = signals.ogDescription.trim();
  push({
    id: "og-description",
    category: "crawl",
    label: "AI·SNS용 요약 (og:description)",
    status: ogDescription.length >= 20 ? "pass" : ogDescription.length > 0 ? "warn" : "fail",
    earned: ogDescription.length >= 20 ? 5 : ogDescription.length > 0 ? 2 : 0,
    max: 5,
    detail: ogDescription.length > 0 ? `${ogDescription.length}자: ${clip(ogDescription, 80)}` : "og:description이 없거나 비어 있습니다.",
    fix: "og:description에 사업 소개 한두 문장을 넣습니다. 카톡·AI 검색이 이 문장을 읽습니다.",
  });

  push({
    id: "json-ld",
    category: "crawl",
    label: "구조화 데이터 (JSON-LD)",
    status: signals.hasJsonLd ? "pass" : "fail",
    earned: signals.hasJsonLd ? 5 : 0,
    max: 5,
    detail: signals.hasJsonLd
      ? "schema.org 구조화 데이터(JSON-LD)가 있습니다."
      : "JSON-LD가 없습니다. 검색·AI가 업체명·주소·영업시간을 기계적으로 읽지 못합니다.",
    fix: "Organization·LocalBusiness·상품 정보를 JSON-LD로 넣습니다.",
  });

  /* ── ③ 모바일 UX · 접근성 (20점) ── */
  const viewport = signals.viewport;
  const viewportWidth = /width\s*=\s*device-width/i.test(viewport);
  push({
    id: "viewport",
    category: "mobile",
    label: "모바일 화면 설정 (viewport)",
    status: viewportWidth ? "pass" : viewport ? "warn" : "fail",
    earned: viewportWidth ? 8 : viewport ? 4 : 0,
    max: 8,
    detail: viewport ? `viewport: ${clip(viewport, 90)}` : "viewport meta 태그가 없습니다. 휴대폰에서 PC 화면이 그대로 축소돼 보입니다.",
    fix: "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
  });

  const zoomBlocked = /user-scalable\s*=\s*(no|0)/i.test(viewport) || /maximum-scale\s*=\s*(1|1\.0)\b/i.test(viewport);
  push({
    id: "zoom",
    category: "mobile",
    label: "두 손가락 확대 허용",
    status: zoomBlocked ? "fail" : "pass",
    earned: zoomBlocked ? 0 : 6,
    max: 6,
    detail: zoomBlocked
      ? "`user-scalable=no`(또는 maximum-scale=1)로 확대를 막고 있습니다. 40~60대 손님이 글씨를 키울 수 없습니다."
      : "확대가 허용되어 있습니다.",
    fix: "user-scalable=no와 maximum-scale=1을 지웁니다.",
  });

  push({
    id: "manifest",
    category: "mobile",
    label: "홈 화면 설치 (PWA manifest)",
    status: signals.hasManifest ? "pass" : "fail",
    earned: signals.hasManifest ? 6 : 0,
    max: 6,
    detail: signals.hasManifest ? "manifest 파일이 연결되어 있습니다." : "manifest가 없어 앱처럼 홈 화면에 설치할 수 없습니다.",
    fix: "manifest.webmanifest와 아이콘을 추가해 홈 화면 설치를 엽니다.",
  });

  /* ── ④ 공유 · 신뢰도 (15점) ── */
  push({
    id: "og-title",
    category: "trust",
    label: "공유 제목 (og:title)",
    status: signals.ogTitle.trim() ? "pass" : "fail",
    earned: signals.ogTitle.trim() ? 5 : 0,
    max: 5,
    detail: signals.ogTitle.trim() ? clip(signals.ogTitle, 70) : "og:title이 없어 카톡·문자 공유 시 주소만 보입니다.",
    fix: "og:title에 업체명과 핵심 혜택 한 줄을 넣습니다.",
  });

  push({
    id: "og-image",
    category: "trust",
    label: "공유 이미지 (og:image)",
    status: signals.ogImage.trim() ? "pass" : "fail",
    earned: signals.ogImage.trim() ? 5 : 0,
    max: 5,
    detail: signals.ogImage.trim() ? clip(signals.ogImage, 80) : "og:image가 없어 링크를 보냈을 때 미리보기 사진이 없습니다.",
    fix: "1200×630 공유 이미지를 만들고 og:image에 절대 주소로 넣습니다.",
  });

  push({
    id: "legal",
    category: "trust",
    label: "법적 고지 (이용약관·개인정보)",
    status: signals.hasLegalLinks ? "pass" : "fail",
    earned: signals.hasLegalLinks ? 5 : 0,
    max: 5,
    detail: signals.hasLegalLinks
      ? "이용약관·개인정보처리방침 링크가 확인됩니다."
      : "이용약관·개인정보처리방침 링크를 찾지 못했습니다.",
    fix: "푸터에 이용약관·개인정보처리방침·사업자 정보를 표시합니다(전자상거래법).",
  });

  /* ── ⑤ 기본 보안 · 신뢰 (15점) ── */
  const isHttps = new URL(input.finalUrl).protocol === "https:";
  push({
    id: "https",
    category: "security",
    label: "HTTPS 보안 연결",
    status: isHttps ? "pass" : "fail",
    earned: isHttps ? 8 : 0,
    max: 8,
    detail: isHttps ? "자물쇠(https) 연결입니다." : "http 주소입니다. 브라우저가 '안전하지 않음'을 표시합니다.",
    fix: "무료 TLS(Cloudflare·Let's Encrypt)를 붙이고 http→https로 넘깁니다.",
  });

  const server = input.headers.get("server") ?? "";
  const poweredBy = input.headers.get("x-powered-by") ?? "";
  const disclosure = `${server} ${poweredBy}`.trim();
  const revealsVersion = /\d+\.\d+/.test(disclosure);
  const legacyStack = /php\/[0-7]\.|apache\/1\.|apache\/2\.[0-2]|iis\/[5-7]\.|asp\.net/i.test(disclosure);
  push({
    id: "server-disclosure",
    category: "security",
    label: "서버 정보 노출",
    status: legacyStack ? "fail" : revealsVersion ? "warn" : "pass",
    earned: legacyStack ? 0 : revealsVersion ? 2 : 4,
    max: 4,
    detail: disclosure
      ? `응답 헤더: ${clip(disclosure, 90)}`
      : "서버 종류·버전이 드러나지 않습니다.",
    fix: "ServerTokens/ServerSignature를 끄고 X-Powered-By 헤더를 지웁니다.",
  });

  const hsts = input.headers.get("strict-transport-security") ?? "";
  push({
    id: "hsts",
    category: "security",
    label: "HSTS 보안 헤더",
    status: hsts ? "pass" : "fail",
    earned: hsts ? 3 : 0,
    max: 3,
    detail: hsts ? clip(hsts, 80) : "Strict-Transport-Security 헤더가 없습니다.",
    fix: "Strict-Transport-Security: max-age=31536000; includeSubDomains 헤더를 추가합니다.",
  });

  /* ── 집계 ── */
  const categories: SeoAuditCategory[] = (Object.keys(AUDIT_CATEGORY_META) as AuditCategoryKey[]).map((key) => {
    const meta = AUDIT_CATEGORY_META[key];
    const list = items.filter((item) => item.category === key);
    return {
      key,
      title: meta.title,
      hint: meta.hint,
      earned: list.reduce((sum, item) => sum + item.earned, 0),
      max: list.reduce((sum, item) => sum + item.max, 0),
    };
  });

  const score = Math.max(
    0,
    Math.min(100, categories.reduce((sum, category) => sum + category.earned, 0)),
  );
  const grade = score >= 85 ? "아주 좋음" : score >= 70 ? "양호" : score >= 50 ? "주의" : "심각";
  const gradeNote =
    score >= 85
      ? "기본은 잘 갖춰져 있습니다. 남은 몇 가지만 손보면 검색·AI 노출이 더 넓어집니다."
      : score >= 70
        ? "뼈대는 있습니다. 아래 '먼저 고칠 것' 세 가지만 해도 검색 유입이 달라집니다."
        : score >= 50
          ? "절반은 새고 있습니다. 검색엔진과 AI가 이 사이트를 제대로 읽지 못하고 있습니다."
          : "지금 구조로는 검색·AI에서 찾아지기 어렵습니다. 손볼 곳이 많지만, 순서대로 하면 됩니다.";

  const priorities: SeoAuditPriority[] = items
    .filter((item) => item.earned < item.max)
    .map((item) => ({
      id: item.id,
      label: item.label,
      gain: item.max - item.earned,
      detail: item.detail,
      fix: item.fix,
    }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 5);

  return {
    inputUrl: input.inputUrl,
    finalUrl: input.finalUrl,
    host: new URL(input.finalUrl).host,
    score,
    grade,
    gradeNote,
    fetchedAt: new Date().toISOString(),
    durationMs: 0,
    httpStatus: input.httpStatus,
    encoding: input.signals.declaredCharset || input.encoding.used,
    responseMs: input.responseMs,
    robotsStatus: input.robots.status,
    sitemapStatus: input.sitemap.status,
    title: input.signals.title,
    categories,
    items,
    priorities,
    notes: input.notes ?? [],
  };
}

/* ── 실행 ──────────────────────────────────────────────────────────── */

function decodeHtml(bytes: Uint8Array): { text: string; validUtf8: boolean; used: string } {
  let validUtf8 = true;
  let text = "";
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    validUtf8 = false;
    try {
      text = new TextDecoder("euc-kr").decode(bytes);
    } catch {
      text = new TextDecoder("utf-8").decode(bytes);
    }
  }
  return { text, validUtf8, used: validUtf8 ? "utf-8" : "euc-kr" };
}

function decodeFile(page: FetchedPage): string {
  if (page.bytes.byteLength === 0) return "";
  return new TextDecoder("utf-8").decode(page.bytes);
}

/** 실제 사이트를 열어 보고 채점한다. 실패는 SeoAuditError로 알린다. */
export async function auditWebsite(rawUrl: string): Promise<SeoAuditResult> {
  const started = Date.now();
  const target = normalizeAuditUrl(rawUrl);
  const page = await fetchPage(target);
  const htmlMs = page.ms;

  const contentType = (page.headers.get("content-type") ?? "").toLowerCase();
  if (contentType && !contentType.includes("html") && !contentType.includes("text/")) {
    throw new SeoAuditError(
      "not_html",
      "홈페이지 HTML이 아니라 파일(이미지·PDF 등)이 돌아왔습니다. 사이트 대표 주소를 넣어 주세요.",
    );
  }

  const decoded = decodeHtml(page.bytes);
  const signals = parseHtmlSignals(decoded.text);

  const finalUrl = page.url || target.toString();
  const base = new URL(finalUrl);
  const robotsUrl = new URL("/robots.txt", base.origin).toString();
  const sitemapUrl = new URL("/sitemap.xml", base.origin).toString();

  const [robotsPage, sitemapPage] = await Promise.all([
    fetchResource(robotsUrl, FILE_TIMEOUT_MS, MAX_FILE_BYTES).catch(() => null),
    fetchResource(sitemapUrl, FILE_TIMEOUT_MS, MAX_FILE_BYTES).catch(() => null),
  ]);

  const notes: string[] = [];
  if (finalUrl !== target.toString()) notes.push(`입력한 주소가 ${finalUrl} 로 이동되어, 그 주소를 기준으로 진단했습니다.`);
  if (page.truncated) notes.push("HTML이 매우 커서 앞부분만 읽고 진단했습니다.");

  const result = scoreAudit({
    inputUrl: target.toString(),
    finalUrl,
    httpStatus: page.status,
    responseMs: htmlMs,
    headers: page.headers,
    signals,
    encoding: decoded,
    robots: { status: robotsPage ? robotsPage.status : 0, text: robotsPage ? decodeFile(robotsPage) : "" },
    sitemap: { status: sitemapPage ? sitemapPage.status : 0, text: sitemapPage ? decodeFile(sitemapPage) : "" },
    notes,
  });

  result.durationMs = Date.now() - started;
  return result;
}
