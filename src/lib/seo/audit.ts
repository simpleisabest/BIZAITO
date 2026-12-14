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
  /**
   * 사이트 규모(추정 페이지 수) — 2026-12-10 대표님 지시.
   * 사이트 지도(sitemap.xml)와 첫 화면 안쪽 링크를 함께 세어 추정한다.
   * 이 값으로 맞춤 견적 구간(소형 33만 / 중형 55만 / 31p+ 별도)을 고른다.
   */
  scale: SeoAuditScale;
  /** 시험 삼아 넣은 사실 메모(예: 리다이렉트로 최종 주소가 바뀜). */
  notes: string[];
};

export type SeoAuditScale = {
  /** 추정 페이지 수(모르면 null). */
  pages: number | null;
  grade: "small" | "medium" | "large" | "unknown";
  /** 화면에 그대로 쓰는 이름: 소형 · 중형 · 대형. */
  label: string;
  source: "sitemap" | "links" | "none";
};

export type SeoAuditErrorCode =
  | "invalid_url"
  | "blocked_url"
  | "fetch_failed"
  | "timeout"
  | "not_html"
  /** 같은 주소로 되돌아가거나 주소 이동이 끝없이 이어져 첫 화면을 열지 못함(치명적). */
  | "redirect_loop";

export class SeoAuditError extends Error {
  readonly code: SeoAuditErrorCode;
  /** 운영 로그에만 쓰는 상세 값(HTTP 상태 코드 등). 사장님 화면에는 보내지 않는다. */
  readonly detail?: string;
  /** 진단하려던 사이트 주소(안내 문장에 사이트 이름을 넣기 위해). */
  readonly host?: string;
  constructor(code: SeoAuditErrorCode, message: string, detail?: string, host?: string) {
    super(message);
    this.name = "SeoAuditError";
    this.code = code;
    this.detail = detail;
    this.host = host;
  }
}

/**
 * 사이트가 돌려준 HTTP 상태 코드를 사장님이 읽을 수 있는 말로 바꾼다.
 *
 * 2026-12-10 대표님 지시: `"홈페이지가 530 응답을 돌려줬습니다"`처럼 코드를 그대로 보여 주지 않는다.
 * 오타(`www.neokr.kr`)나 주소가 사라진 경우가 대부분이라, 먼저 철자를 확인하게 안내한다.
 * 실제 코드는 SeoAuditError.detail 로 남겨 운영에서만 본다.
 */
/**
 * 검색 로봇이 들어가지 못하는 사이트에 보여 줄 안내 — 2026-12-12 대표님 지시.
 *
 * “주소 이동(리다이렉트)이 너무 많아 진단을 멈췄습니다” 같은 개발자 말 대신,
 * 사장님이 바로 이해하는 원인과 서버에 요청할 일을 한 묶음으로 돌려준다.
 */
export type SeoAuditBlockedGuide = {
  /** 화면 맨 위 한 문장 — 무슨 일이 일어나고 있는지. */
  headline: string;
  /** 왜 그런지 — 쉬운 설명. */
  reason: string;
  /** 손님·검색 로봇에게 실제로 벌어지는 일(3단계). */
  flow: string[];
  /** 서버·호스팅에서 손볼 일. */
  fixes: string[];
  /** 서버 관리자에게 그대로 보낼 문장(복사용 순수 텍스트). */
  requestText: string;
};

const REDIRECT_GUIDE_REASON =
  "쿠키 없는 검색 로봇(구글·네이버)이나 해외 접속을 차단·반복 이동시키는 서버 설정 문제일 가능성이 높습니다. 이 상태에서는 검색 노출이 되지 않으므로 서버와 호스팅 설정을 점검해야 합니다.";

function redirectRequestText(host: string, kind: "loop" | "chain"): string {
  const where = host ? `${host} 사이트` : "저희 홈페이지";
  if (kind === "loop") {
    return [
      `안녕하세요. ${where}가 접속할 때마다 같은 주소로 계속 되돌아가는 상태입니다.`,
      "(예: 주소를 열면 서버가 다시 같은 주소로 보내기를 끝없이 반복합니다.)",
      "일반 컴퓨터에서는 열려도 검색 로봇(쿠키 없는 접속)과 해외 접속에서는 화면이 열리지 않아, 구글·네이버 검색에 노출되지 않고 있습니다.",
      "서버의 주소 이동 설정과 해외·봇 차단 설정을 점검해 주세요.",
    ].join(" ");
  }
  return [
    `안녕하세요. ${where}가 접속할 때마다 주소를 계속 바꿔 다른 곳으로 보내고 있습니다.`,
    "(예: 주소를 열면 서버가 다른 주소로 넘기고, 그 주소가 다시 또 다른 주소로 넘기는 일이 끝없이 이어집니다.)",
    "검색 로봇(구글·네이버)은 끝까지 들어가지 못해 검색 결과에 사이트가 나오지 않습니다.",
    "서버의 주소 이동 규칙이 서로 맞물려 반복되지 않는지 점검해 주세요.",
  ].join(" ");
}

export function redirectBlockedGuide(host: string, kind: "loop" | "chain" = "loop"): SeoAuditBlockedGuide {
  return {
    headline:
      kind === "loop"
        ? "이 사이트가 같은 주소를 반복 이동해 검색 로봇이 못 들어가고 있습니다"
        : "이 사이트가 접속할 때마다 주소를 계속 바꿔 검색 로봇이 들어가지 못하고 있습니다",
    reason: REDIRECT_GUIDE_REASON,
    flow: [
      "손님이 주소를 눌러 사이트에 들어옵니다.",
      kind === "loop"
        ? "서버가 ‘이 주소로 다시 가세요’라며 같은 주소를 계속 돌려보냅니다."
        : "서버가 다른 주소로 넘기고, 그 주소가 다시 또 다른 주소로 넘기는 일이 끝없이 이어집니다.",
      "브라우저와 검색 로봇(구글·네이버)은 결국 포기합니다. 그래서 검색 결과에 이 사이트가 나오지 않습니다.",
    ],
    fixes: [
      "홈페이지를 관리하는 업체(또는 호스팅사)에 ‘같은 주소로 계속 되돌아가는 상태’라고 알려 주세요. 아래 문장을 그대로 보내셔도 됩니다.",
      "검색 로봇(쿠키 없는 접속)·해외 접속을 막는 보안 설정이나 방화벽 규칙이 있는지 함께 확인해 주세요.",
      "휴대폰 데이터(와이파이를 끈 상태)에서도 첫 화면이 열리는지 확인해 보세요. 열리지 않으면 손님도 들어올 수 없습니다.",
    ],
    requestText: redirectRequestText(host, kind),
  };
}

/**
 * 오류 하나를 사장님 화면용 안내로 바꾼다. 지금은 무한 이동만 카드로 보여 준다.
 */
export function blockedGuideFor(error: SeoAuditError): (SeoAuditBlockedGuide & { kind: "redirect" }) | null {
  if (error.code !== "redirect_loop") return null;
  const kind = error.detail === "chain" ? "chain" : "loop";
  const host = (error.host ?? "").trim();
  return { kind: "redirect", ...redirectBlockedGuide(host, kind) };
}

export function httpFailureMessage(status: number): string {
  if (status === 401 || status === 403 || status === 407) {
    return "홈페이지가 외부 접속을 막고 있습니다. 주소가 맞다면 사이트 관리자에게 문의해 주세요.";
  }
  if (status === 404 || status === 410) {
    return "입력하신 주소에 홈페이지가 없습니다. 주소 끝부분까지 철자를 다시 확인해 주세요.";
  }
  if (status === 429) {
    return "홈페이지 접속 요청이 잠시 몰렸습니다. 1~2분 뒤 다시 시도해 주세요.";
  }
  if (status >= 500) {
    return "입력하신 주소를 찾을 수 없거나 현재 접속이 되지 않습니다. 철자와 주소를 다시 확인해 주세요. 주소가 맞다면 사이트가 잠시 점검 중일 수 있으니 조금 뒤 다시 시도해 주세요.";
  }
  return "입력하신 주소를 찾을 수 없거나 현재 접속이 되지 않습니다. 철자와 주소를 다시 확인해 주세요.";
}

export const AUDIT_CATEGORY_META: Record<AuditCategoryKey, { title: string; hint: string; icon: string }> = {
  speed: {
    title: "한글 표시와 화면 속도",
    hint: "한글이 깨지지 않는지, 첫 화면이 빨리 뜨는지, 다시 찾아왔을 때도 빠른지 봅니다.",
    icon: "⚡",
  },
  crawl: {
    title: "검색에 잘 잡히는가",
    hint: "구글·네이버·AI가 우리 가게를 찾아 읽을 수 있는 상태인지 봅니다.",
    icon: "🔎",
  },
  mobile: {
    title: "휴대폰에서 보기 편한가",
    hint: "휴대폰에서 글씨가 잘 보이는지, 손가락으로 키울 수 있는지, 앱처럼 설치되는지 봅니다.",
    icon: "📱",
  },
  trust: {
    title: "카톡·문자 공유와 신뢰",
    hint: "주소를 보냈을 때 제목·소개 글·대표 사진이 제대로 뜨는지, 사업자 정보가 밝혀져 있는지 봅니다.",
    icon: "🤝",
  },
  security: {
    title: "안전한 사이트로 보이는가",
    hint: "주소창의 자물쇠 표시와 최신 보안 기준을 갖췄는지 봅니다.",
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
      "입력하신 주소를 찾을 수 없거나 현재 접속이 되지 않습니다. 철자와 주소를 다시 확인해 주세요. 주소가 맞다면 사이트가 잠시 점검 중일 수 있으니 조금 뒤 다시 시도해 주세요.",
      "network_error",
    );
    throw fetchError;
  } finally {
    clearTimeout(timer);
  }
}

/** 같은 주소인지 비교할 때 쓰는 열쇠 — 끝 슬래시·#조각 차이는 같은 주소로 본다. */
function redirectKey(url: URL): string {
  const copy = new URL(url.toString());
  copy.hash = "";
  if (copy.pathname === "") copy.pathname = "/";
  return copy.toString();
}

/**
 * 주소 이동을 직접 따라가며 홉마다 SSRF 검사를 다시 한다.
 *
 * 2026-12-12 대표님 지시: `www.oson5.com`처럼 **같은 주소로 되돌아가는(무한 이동)** 사이트는
 * “리다이렉트가 너무 많다”는 개발자 말 대신, 검색 로봇이 못 들어간다는 사실을 쉬운 말로 알린다.
 *  - 같은 주소가 다시 나오면 즉시 멈춘다(서버에 쓸데없는 요청을 더 보내지 않는다).
 *  - 서로 다른 주소를 계속 넘기는 경우(4번 초과)는 `chain`으로 구분해 안내 문장을 조금 바꾼다.
 *  - http→https→www 같은 정상 정리 이동은 주소가 모두 달라 걸리지 않는다.
 */
async function fetchPage(start: URL): Promise<FetchedPage> {
  let current = start;
  const seen = new Set<string>([redirectKey(start)]);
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
      const key = redirectKey(next);
      if (seen.has(key)) {
        // 같은 주소로 다시 돌아왔다 = 무한 이동. 여기서 멈추고 사장님께 쉬운 말로 알린다.
        throw new SeoAuditError(
          "redirect_loop",
          redirectBlockedGuide(next.host, "loop").headline + " (치명적 오류)",
          "loop",
          next.host,
        );
      }
      seen.add(key);
      current = next;
      continue;
    }
    if (page.status >= 400) {
      throw new SeoAuditError("fetch_failed", httpFailureMessage(page.status), `http_${page.status}`);
    }
    return page;
  }
  throw new SeoAuditError(
    "redirect_loop",
    redirectBlockedGuide(start.host, "chain").headline + " (치명적 오류)",
    "chain",
    start.host,
  );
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
  /\b(?:19|20)\d{2}[-_.]?\d{2}[-_.]?\d{2}\b/, // 2026-12-10 · 20261210
  /^\d{10}$|^\d{13}$/, // 유닉스 타임스탬프(초·밀리초)
  /(?:오전|오후)\s*\d{1,2}:\d{2}/, // ASP.NET 출력: 오후 12:17:51
  /\b\d{1,2}:\d{2}:\d{2}\b/,
];

/** `?2026-12-10 오후 12:17:51`처럼 붙은 주소는 매번 새 주소가 되어 캐시가 통째로 무력화된다. */
function looksCacheBusting(ref: string): boolean {
  const queryIndex = ref.indexOf("?");
  if (queryIndex < 0) return false;
  let query: string;
  try {
    query = decodeURIComponent(ref.slice(queryIndex + 1));
  } catch {
    query = ref.slice(queryIndex + 1);
  }
  if (!query) return false;

  // 값 전체가 날짜·시각인 경우만 잡는다. `client=ca-pub-6775…`처럼 긴 숫자 ID가 섞인
  // 정상 파라미터를 날짜로 오인하지 않도록, 파라미터 값 단위로 정확히 판정한다.
  const values = query
    .split("&")
    .map((pair) => pair.slice(pair.indexOf("=") + 1).trim())
    .filter(Boolean);
  return values.some((value) => TIMESTAMP_QUERY_PATTERNS.some((pattern) => pattern.test(value)));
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
    label: "한글 글자 표시 방식",
    status: utf8Ok ? (utf8Declared ? "pass" : "warn") : "fail",
    earned: utf8Ok ? (utf8Declared ? 8 : 6) : 0,
    max: 8,
    detail: europeanCharset
      ? "옛날 방식 글자 체계를 쓰고 있어 해외 검색·최신 AI 검색에서 내용이 깨지거나 불리할 수 있습니다. 최신 글로벌 표준으로 바꿔야 합니다."
      : utf8Ok
        ? utf8Declared
          ? "최신 글로벌 표준 글자 방식으로 되어 있어, 국내외 어느 기기에서든 한글이 그대로 보입니다."
          : "글자 자체는 최신 방식인데, 그 사실을 밝혀 두지 않아 기기·프로그램에 따라 다르게 보일 수 있습니다. 최신 표준이라고 분명히 표시해야 합니다."
        : "글자를 담는 방식이 최신 표준이 아니라, 해외 검색·AI가 내용을 깨진 글자로 읽을 수 있습니다. 최신 글로벌 표준으로 바꿔야 합니다.",
    fix: "홈페이지를 관리하는 업체에 '모든 페이지의 글자 방식을 최신 글로벌 표준으로 바꿔 달라'고 요청하셔야 합니다.",
  });

  const fast = input.responseMs <= 1200;
  const slow = input.responseMs > 3000;
  push({
    id: "response-time",
    category: "speed",
    label: "첫 화면이 뜨는 속도",
    status: statusOf(fast, !slow),
    earned: fast ? 4 : slow ? 0 : 2,
    max: 4,
    detail: slow
      ? `주소를 눌렀을 때 첫 화면이 뜨기까지 약 ${(input.responseMs / 1000).toFixed(2)}초 걸렸습니다. 3초가 넘으면 손님의 절반 가까이가 기다리지 않고 나갑니다.`
      : `주소를 눌렀을 때 첫 화면이 뜨기까지 약 ${(input.responseMs / 1000).toFixed(2)}초 걸렸습니다(측정 위치에 따라 조금 다를 수 있습니다).`,
    fix: "첫 화면에 꼭 필요한 내용만 먼저 뜨게 정리해야 합니다. 화면이 느리면 광고비를 써도 손님이 들어오지 않습니다.",
  });

  const cacheControl = (input.headers.get("cache-control") ?? "").toLowerCase();
  const cacheable = /(s-maxage|max-age)\s*=\s*[1-9]/.test(cacheControl) && !cacheControl.includes("no-store");
  const cacheBlocked = /no-store|no-cache|must-revalidate/.test(cacheControl) || !cacheControl;
  push({
    id: "cache-control",
    category: "speed",
    label: "다시 찾아왔을 때 빨리 뜨는가",
    status: statusOf(cacheable, cacheBlocked),
    earned: cacheable ? 4 : cacheBlocked ? 1 : 2,
    max: 4,
    detail: cacheable
      ? "자주 바뀌지 않는 그림·디자인 요소를 잠시 기억해 두도록 되어 있어, 다시 찾아온 손님에게 더 빨리 뜹니다."
      : "화면을 매번 처음부터 새로 그려 보냅니다. 페이지를 옮길 때마다 디자인 파일을 다시 불러와 화면이 느리게 뜹니다.",
    fix: "자주 바뀌지 않는 그림·디자인 요소는 잠시 기억해 두도록 홈페이지 설정을 바꿔야 합니다.",
  });

  const busting = signals.cacheBustingRefs;
  push({
    id: "cache-busting",
    category: "speed",
    label: "디자인 파일 다시 불러오기",
    status: busting.length > 0 ? "fail" : "pass",
    earned: busting.length > 0 ? 0 : 4,
    max: 4,
    detail:
      busting.length > 0
        ? "페이지를 옮길 때마다 디자인 파일을 처음부터 다시 불러와 화면이 느리게 뜹니다."
        : "디자인 파일을 한 번 받아 두고 그대로 다시 써서, 페이지를 옮겨도 화면이 빠릅니다.",
    fix: "디자인 파일 주소에 붙은 날짜·시간을 빼 달라고 홈페이지 관리 업체에 요청하셔야 합니다.",
  });

  /* ── ② 검색엔진 · AI 봇 수집 (30점) ── */
  const robotsOk = input.robots.status === 200 && !/<html/i.test(input.robots.text);
  const robotsBlocksAll = /^\s*disallow:\s*\/\s*$/im.test(input.robots.text) && !/^\s*allow:\s*\//im.test(input.robots.text);
  push({
    id: "robots",
    category: "crawl",
    label: "검색 로봇 안내판",
    status: robotsOk ? (robotsBlocksAll ? "warn" : "pass") : "fail",
    earned: robotsOk ? (robotsBlocksAll ? 4 : 8) : 0,
    max: 8,
    detail: robotsOk
      ? robotsBlocksAll
        ? "구글·네이버 검색 로봇에게 '우리 가게는 읽지 마라'고 되어 있어 검색에 나오지 못합니다. 이 잠금을 바로 풀어야 합니다."
        : "구글·네이버 검색 로봇에게 우리 가게 문을 열어주는 안내판이 제대로 붙어 있습니다."
      : "구글·네이버 검색 로봇에게 우리 가게 문을 열어주는 안내판이 빠져 있어 검색에 잘 안 잡힙니다. 검색 엔진이 매일 찾아오도록 새로 달아야 합니다.",
    fix: "검색 로봇이 우리 가게를 마음껏 읽고 돌아갈 수 있도록 안내판을 새로 달아야 합니다.",
  });

  const sitemapOk = input.sitemap.status === 200 && /<(urlset|sitemapindex)/i.test(input.sitemap.text);
  const sitemapHtml = input.sitemap.status === 200 && /<html/i.test(input.sitemap.text);
  push({
    id: "sitemap",
    category: "crawl",
    label: "가게 지도",
    status: sitemapOk ? "pass" : sitemapHtml ? "warn" : "fail",
    earned: sitemapOk ? 6 : sitemapHtml ? 2 : 0,
    max: 6,
    detail: sitemapOk
      ? "가게 안을 한눈에 보여 주는 지도가 있어, 새로 올린 글과 상품을 검색엔진이 빠르게 찾아갑니다."
      : "구글·네이버 검색 로봇에게 우리 가게 안을 보여 주는 가게 지도가 빠져 있어, 새 글과 상품을 손님이 늦게 발견합니다. 검색 엔진이 매일 찾아오도록 새로 달아야 합니다.",
    fix: "새 글·새 상품이 생길 때마다 지도가 자동으로 갱신되도록 붙여야 합니다.",
  });

  const description = signals.metaDescription.trim();
  const descriptionLength = Array.from(description).length;
  push({
    id: "meta-description",
    category: "crawl",
    label: "검색 결과에 보이는 소개 문장",
    status: descriptionLength >= 50 && descriptionLength <= 170 ? "pass" : descriptionLength > 0 ? "warn" : "fail",
    earned: descriptionLength >= 50 && descriptionLength <= 170 ? 6 : descriptionLength > 0 ? 3 : 0,
    max: 6,
    detail:
      descriptionLength > 0
        ? `${descriptionLength}자 소개: ${clip(description, 80)}`
        : "검색 결과에 붙는 소개 문장이 없어, 손님에게 엉뚱한 문장이 보이거나 아무 설명도 보이지 않습니다.",
    fix: "손님이 검색에서 눌러 볼 이유를 한 문장(50~160자)으로 적어 넣어야 합니다.",
  });

  const ogDescription = signals.ogDescription.trim();
  push({
    id: "og-description",
    category: "crawl",
    label: "카톡·문자 공유 소개글",
    status: ogDescription.length >= 20 ? "pass" : ogDescription.length > 0 ? "warn" : "fail",
    earned: ogDescription.length >= 20 ? 5 : ogDescription.length > 0 ? 2 : 0,
    max: 5,
    detail:
      ogDescription.length >= 20
        ? `카톡·문자로 주소를 보냈을 때 소개 글이 함께 뜹니다: ${clip(ogDescription, 80)}`
        : ogDescription.length > 0
          ? "소개 글이 너무 짧아 카톡·문자에서 반쯤 빈칸처럼 보입니다."
          : "카톡이나 문자로 홈페이지 주소를 보냈을 때 소개 글이 안 떠서, 주소만 달랑 보이고 클릭률이 떨어집니다.",
    fix: "카톡·문자로 주소를 받은 사람에게 보일 한두 문장 소개를 넣어야 합니다.",
  });

  push({
    id: "json-ld",
    category: "crawl",
    label: "검색·AI에게 알려 주는 가게 정보",
    status: signals.hasJsonLd ? "pass" : "fail",
    earned: signals.hasJsonLd ? 5 : 0,
    max: 5,
    detail: signals.hasJsonLd
      ? "가게 이름·주소·영업시간·상품 정보를 검색엔진과 AI가 정확히 읽도록 정리해 두었습니다."
      : "가게 이름·주소·영업시간·상품 정보를 검색엔진과 AI가 알아듣게 정리해 두지 않아, 지도·AI 답변에 잘 나오지 않습니다.",
    fix: "가게 기본 정보와 상품 정보를 검색엔진이 읽는 형식으로 한 번 정리해 두어야 합니다.",
  });

  /* ── ③ 모바일 UX · 접근성 (20점) ── */
  const viewport = signals.viewport;
  const viewportWidth = /width\s*=\s*device-width/i.test(viewport);
  push({
    id: "viewport",
    category: "mobile",
    label: "휴대폰 화면 크기에 맞춤",
    status: viewportWidth ? "pass" : viewport ? "warn" : "fail",
    earned: viewportWidth ? 8 : viewport ? 4 : 0,
    max: 8,
    detail: viewportWidth
      ? "손님이 쓰는 휴대폰 화면 크기에 맞춰 자동으로 예쁘게 정리됩니다."
      : viewport
        ? "휴대폰 대응 설정이 일부만 맞춰져 있어, 기기에 따라 화면이 잘리거나 작게 보일 수 있습니다."
        : "휴대폰에서 보면 컴퓨터 화면이 그대로 작아져 글씨를 읽기 어렵습니다. 손님은 금방 나가 버립니다.",
    fix: "휴대폰에서도 글씨가 제대로 보이도록 화면 설정을 맞춰야 합니다.",
  });

  const zoomBlocked = /user-scalable\s*=\s*(no|0)/i.test(viewport) || /maximum-scale\s*=\s*(1|1\.0)\b/i.test(viewport);
  push({
    id: "zoom",
    category: "mobile",
    label: "손가락으로 화면 키우기",
    status: zoomBlocked ? "fail" : "pass",
    earned: zoomBlocked ? 0 : 6,
    max: 6,
    detail: zoomBlocked
      ? "스마트폰에서 손가락으로 화면을 확대할 수 없게 막혀 있어 어르신이나 고객이 글자를 읽기 불편합니다."
      : "스마트폰에서 두 손가락으로 화면을 키울 수 있어, 작은 글씨도 편하게 읽으실 수 있습니다.",
    fix: "화면 확대를 막아 둔 설정을 풀어야 합니다.",
  });

  push({
    id: "manifest",
    category: "mobile",
    label: "홈 화면에 앱처럼 설치",
    status: signals.hasManifest ? "pass" : "fail",
    earned: signals.hasManifest ? 6 : 0,
    max: 6,
    detail: signals.hasManifest
      ? "손님이 휴대폰 홈 화면에 앱처럼 아이콘을 받아 둘 수 있어 다시 찾아오기 쉬워집니다."
      : "홈 화면에 앱처럼 설치할 수 없어, 다시 찾아오려는 손님이 매번 주소를 검색해야 합니다.",
    fix: "손님이 홈 화면에 아이콘으로 받아 둘 수 있는 기능을 붙여야 합니다.",
  });

  /* ── ④ 공유 · 신뢰도 (15점) ── */
  push({
    id: "og-title",
    category: "trust",
    label: "공유할 때 뜨는 제목",
    status: signals.ogTitle.trim() ? "pass" : "fail",
    earned: signals.ogTitle.trim() ? 5 : 0,
    max: 5,
    detail: signals.ogTitle.trim()
      ? `카톡·문자로 주소를 보냈을 때 제목이 함께 뜹니다: ${clip(signals.ogTitle, 70)}`
      : "카톡이나 문자로 주소를 보냈을 때 제목 없이 주소만 덩그러니 보입니다.",
    fix: "주소를 받은 사람이 한눈에 알 수 있는 제목을 넣어야 합니다.",
  });

  push({
    id: "og-image",
    category: "trust",
    label: "공유할 때 뜨는 사진",
    status: signals.ogImage.trim() ? "pass" : "fail",
    earned: signals.ogImage.trim() ? 5 : 0,
    max: 5,
    detail: signals.ogImage.trim()
      ? "카톡·문자로 주소를 보냈을 때 대표 사진이 함께 떠서 클릭률이 올라갑니다."
      : "카톡이나 문자로 홈페이지 주소를 보냈을 때 예쁜 사진과 소개 글이 안 떠서 클릭률이 떨어집니다.",
    fix: "가게를 잘 보여 주는 대표 사진을 공유용으로 한 장 준비해야 합니다.",
  });

  push({
    id: "legal",
    category: "trust",
    label: "사업자 정보·약관 안내",
    status: signals.hasLegalLinks ? "pass" : "fail",
    earned: signals.hasLegalLinks ? 5 : 0,
    max: 5,
    detail: signals.hasLegalLinks
      ? "이용약관과 개인정보 처리방침이 홈페이지 안에 제대로 밝혀져 있습니다."
      : "이용약관·개인정보 처리방침이 보이지 않아 손님이 결제를 망설이고, 법적으로도 문제가 될 수 있습니다.",
    fix: "아래쪽에 사업자 정보·이용약관·개인정보 처리방침을 밝혀야 합니다.",
  });

  /* ── ⑤ 기본 보안 · 신뢰 (15점) ── */
  const isHttps = new URL(input.finalUrl).protocol === "https:";
  push({
    id: "https",
    category: "security",
    label: "보안 자물쇠 표시",
    status: isHttps ? "pass" : "fail",
    earned: isHttps ? 8 : 0,
    max: 8,
    detail: isHttps
      ? "주소창에 자물쇠 표시가 떠 있어 손님이 안심하고 들어옵니다."
      : "자물쇠가 없어 브라우저가 '안전하지 않음'을 띄웁니다. 손님이 결제를 망설입니다.",
    fix: "보안 연결(자물쇠 표시)을 붙여야 합니다.",
  });

  const server = input.headers.get("server") ?? "";
  const poweredBy = input.headers.get("x-powered-by") ?? "";
  const disclosure = `${server} ${poweredBy}`.trim();
  const revealsVersion = /\d+\.\d+/.test(disclosure);
  const legacyStack = /php\/[0-7]\.|apache\/1\.|apache\/2\.[0-2]|iis\/[5-7]\.|asp\.net/i.test(disclosure);
  push({
    id: "server-disclosure",
    category: "security",
    label: "서버 정보 가리기",
    status: legacyStack ? "fail" : revealsVersion ? "warn" : "pass",
    earned: legacyStack ? 0 : revealsVersion ? 2 : 4,
    max: 4,
    detail: legacyStack
      ? "외부에 오래된 서버 종류와 버전이 그대로 드러나 있어, 공격 대상이 되기 쉽습니다. 외부에 불필요한 서버 정보는 가리고 최신 보안 잠금 기준을 맞춰야 신뢰도가 올라갑니다."
      : revealsVersion
        ? "외부에 서버 종류와 버전이 일부 드러납니다. 불필요한 서버 정보는 가리는 편이 좋습니다."
        : "외부에 불필요한 서버 정보는 가리고 최신 보안 잠금 기준을 맞춰야 신뢰도가 올라갑니다.",
    fix: "서버 정보가 밖으로 보이지 않게 막아야 합니다.",
  });

  const hsts = input.headers.get("strict-transport-security") ?? "";
  push({
    id: "hsts",
    category: "security",
    label: "최신 보안 잠금 기준",
    status: hsts ? "pass" : "fail",
    earned: hsts ? 3 : 0,
    max: 3,
    detail: hsts
      ? "최신 보안 잠금 기준을 갖추어, 손님이 안전하지 않은 길로 접속할 수 없게 막아 두었습니다."
      : "최신 보안 잠금 기준이 빠져 있어, 손님이 안전하지 않은 길로 접속할 수 있습니다. 최신 보안 잠금 기준을 맞춰야 신뢰도가 올라갑니다.",
    fix: "보안 잠금을 최신 기준으로 맞춰야 합니다.",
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
          : "지금 구조로는 검색·AI에서 찾아지기 어렵습니다. 손볼 곳이 많지만 순서대로 하면 됩니다.";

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
    scale: { pages: null, grade: "unknown", label: "규모 확인 중", source: "none" },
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
      "홈페이지 화면이 아니라 파일(이미지·PDF 등)이 돌아왔습니다. 사이트 대표 주소를 넣어 주세요.",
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
  if (finalUrl !== target.toString()) notes.push(`입력하신 주소가 ${finalUrl} 로 바뀌어, 그 주소를 기준으로 살펴봤습니다.`);
  if (page.truncated) notes.push("첫 화면 분량이 매우 많아 앞부분만 살펴봤습니다.");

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
  result.scale = estimateScale(decoded.text, sitemapPage ? decodeFile(sitemapPage) : "", new URL(finalUrl).origin);
  return result;
}

/**
 * 사이트 규모 추정 — 2026-12-10 대표님 지시(진단 결과로 맞춤 견적).
 * 1) sitemap.xml 의 <loc> 개수(사이트 지도에 적힌 페이지 수)를 먼저 본다.
 * 2) 사이트 지도가 없거나 색인(sitemapindex)이면, 첫 화면의 같은 주소 안쪽 링크를 센다.
 * 3) 둘 중 큰 값. 둘 다 없어도 첫 화면 자체가 1페이지이므로 **최소 1페이지(소형)**로 본다.
 */
export function estimateScale(html: string, sitemapText: string, origin: string): SeoAuditScale {
  const sitemapLocs = (sitemapText.match(/<loc>\s*[^<]+/gi) ?? []).length;
  const isIndex = /<sitemapindex/i.test(sitemapText);
  const linkHrefs = html.match(/href=["']([^"']+)["']/gi) ?? [];
  const internal = new Set<string>();
  for (const raw of linkHrefs) {
    const value = raw.replace(/^href=["']/i, "").replace(/["']$/, "").trim();
    if (!value || value.startsWith("#") || value.startsWith("mailto:") || value.startsWith("tel:") || value.startsWith("javascript:")) continue;
    try {
      const resolved = new URL(value, origin);
      if (resolved.origin === origin) internal.add(resolved.pathname + resolved.search);
    } catch {
      // 주소가 아니면 건너뛴다.
    }
  }
  const pagesFromLinks = internal.size;
  const pagesFromSitemap = isIndex ? 0 : sitemapLocs;
  // 첫 화면 자체가 1페이지다. 사이트 지도도 없고 안쪽 링크도 안 보이면 1페이지(소형)로 본다.
  const pages = Math.max(1, pagesFromSitemap, pagesFromLinks);
  const source: SeoAuditScale["source"] = pagesFromSitemap >= pagesFromLinks && pagesFromSitemap > 0 ? "sitemap" : "links";
  if (pages <= 10) return { pages, grade: "small", label: "소형", source };
  if (pages <= 30) return { pages, grade: "medium", label: "중형", source };
  return { pages, grade: "large", label: "대형", source };
}
