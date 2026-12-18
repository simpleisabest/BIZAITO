/**
 * BIZAITO 스토어 단일 카탈로그.
 *
 * /market을 /store로 통합하면서, 서로 다른 세 갈래의 상품을 **하나의 진열 단위
 * (StoreListing)** 로 묶는다.
 *
 *  1) 전자책·세팅·강의  — `src/config/store.ts`의 storeProducts (BIZAITO가 직접 판매·결제)
 *  2) 외부 SaaS·웹서비스 — `src/config/marketplace.ts`의 marketplaceProducts (공식 사이트로 연결)
 *  3) 무료 PWA          — 이 파일의 `freeAppListings` (배포 전이면 `preparing`)
 *
 * 원칙
 * - 확인되지 않은 가격·평점·후기는 만들지 않는다. 값이 없으면 `quote`(별도 안내)로 둔다.
 * - 열리지 않은 상품은 `preparing`으로 표시하고 누를 수 있는 링크를 만들지 않는다.
 * - 카테고리 섹션·필터·개수는 상품의 `category` 값에서 자동으로 만들어진다.
 * - 유료는 9,900원 이상, 무료는 0원만 허용한다. (src/config/store-categories.ts)
 */
import { marketplaceProducts, type MarketplaceProduct } from "./marketplace";
import { storeProducts, type StoreProduct } from "./store";
import {
  STORE_MIN_PAID_PRICE_KRW,
  storeCategories,
  type StoreCategory,
  type StoreCategoryId,
} from "./store-categories";

export {
  STORE_MIN_PAID_PRICE_KRW,
  storeCategories,
  storeCategoryLabel,
  isStoreCategory,
} from "./store-categories";
export type { StoreCategory, StoreCategoryId } from "./store-categories";

export type StoreListingStatus = "live" | "preparing";

/** 가격 표기. 숫자는 원 단위이며 VAT 포함이다. */
export type StoreListingPrice =
  | { kind: "free"; label: string }
  | { kind: "paid"; priceKrw: number; label: string }
  | { kind: "quote"; label: string };

export type StoreListing = {
  slug: string;
  name: string;
  nameEn: string;
  monogram: string;
  summary: string;
  description: string;
  category: StoreCategoryId;
  price: StoreListingPrice;
  /** 제공 형태 한 줄. 예: 전자책 PDF · 세팅 용역 · PWA */
  formLabel: string;
  seller: string;
  highlights: readonly string[];
  accent: string;
  status: StoreListingStatus;
  /** internal: /store/[slug] · external: 공식 사이트 · none: 아직 열리지 않음 */
  linkKind: "internal" | "external" | "none";
  href: string | null;
  /**
   * 내부 상품의 구매 방식.
   * cart: 기존 스토어 결제(정적 상품) · inquiry: 셀러 유료 상품(1:1 문의) ·
   * free-download: 셀러 무료 상품(로그인 후 다운로드)
   */
  purchaseMode?: "cart" | "inquiry" | "free-download";
  /** 최신순 정렬 기준(YYYY-MM-DD). */
  publishedAt: string;
  /** 정가(원). 할인 상품일 때만 채우고, 화면에서는 취소선으로만 보여 준다. */
  listPriceKrw?: number;
  /** 할인 배지 문구. */
  discountLabel?: string;
  /** 인기순 정렬 기준(0~100). 사람이 정한 큐레이션 점수이며 판매량이 아니다. */
  popularity: number;
  featured: boolean;
  /** 상태가 preparing일 때 이유 한 줄. */
  releaseNote?: string;
  /** 사전 캐싱용 다국어 문안(30개 언어 확장 대비). */
  translations?: Record<string, { title: string; summary: string }>;
  /** 카드·상세 상단 썸네일(로컬 PNG). 없으면 모노그램 카드로 그린다. */
  thumbnail?: string;
  /** internal 카드의 CTA 문구를 바꿀 때. 기본은 구매 방식에 따라 정해진다. */
  ctaLabel?: string;
};

export type StorePriceFilter = "all" | "free" | "paid";
export type StoreSort = "recommended" | "latest" | "popular" | "reviews" | "fee" | "profit";

export const storeSortOptions: readonly { id: StoreSort; label: string }[] = [
  { id: "recommended", label: "추천순" },
  { id: "popular", label: "인기도순" },
  { id: "fee", label: "수수료율순" },
  { id: "profit", label: "전환수익순" },
  { id: "latest", label: "최신순" },
  { id: "reviews", label: "후기순" },
] as const;

export const storePriceFilters: readonly { id: StorePriceFilter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "free", label: "무료(0원)" },
  { id: "paid", label: `유료(${STORE_MIN_PAID_PRICE_KRW.toLocaleString("ko-KR")}원~)` },
] as const;

export function formatListingPrice(price: StoreListingPrice) {
  if (price.kind === "paid") {
    return `${new Intl.NumberFormat("ko-KR").format(price.priceKrw)}원`;
  }
  return price.label;
}

/** 스토어 상품의 진열 메타데이터. 상품 자체(store.ts)는 판매·결제 정본이고, 이 표는 진열만 맡는다. */
const storeProductListingMeta: Record<
  string,
  {
    formLabel: string;
    monogram: string;
    nameEn?: string;
    accent: string;
    featured?: boolean;
  }
> = {
  "autodb-master": {
    formLabel: "전자책 PDF · 세팅 키트",
    monogram: "AD",
    nameEn: "AUTODB MASTER",
    accent: "from-[#fb923c] to-[#ea580c]",
    featured: true,
  },
  "autodb-coach": {
    formLabel: "전자책 + 30분 1:1 진단",
    monogram: "1:1",
    nameEn: "AUTODB COACH",
    accent: "from-[#f97316] to-[#c2410c]",
  },
  "autodb-funnel": {
    formLabel: "세팅 대행 · 7~10영업일",
    monogram: "FN",
    nameEn: "FUNNEL SETUP",
    accent: "from-[#8b5cf6] to-[#4c1d95]",
  },
  "autodb-academy": {
    formLabel: "4주 과정 · 라이브 8회",
    monogram: "4W",
    nameEn: "ACADEMY",
    accent: "from-[#0f766e] to-[#064e3b]",
  },
  "neora-shop-full": {
    formLabel: "마케팅 쇼핑몰 · 일시불",
    monogram: "NI",
    nameEn: "NEORA MALL",
    accent: "from-[#0ea5e9] to-[#0369a1]",
    featured: true,
  },
  "neora-shop-deposit": {
    formLabel: "마케팅 쇼핑몰 · 계약금·잔금 50%",
    monogram: "N50",
    nameEn: "NEORA 50%",
    accent: "from-[#38bdf8] to-[#0284c7]",
  },
  "neora-shop-monthly": {
    formLabel: "월 관리비 · 1개월",
    monogram: "NM",
    nameEn: "NEORA MONTHLY",
    accent: "from-[#22d3ee] to-[#0891b2]",
  },
  "neora-shop-yearly": {
    formLabel: "연 관리비 · 12개월",
    monogram: "NY",
    nameEn: "NEORA YEARLY",
    accent: "from-[#818cf8] to-[#4338ca]",
  },
  "prime-coding-lab-starter": {
    formLabel: "홈페이지 제작 · 3~5일",
    monogram: "PS",
    nameEn: "PRIME STARTER",
    accent: "from-[#a3e635] to-[#4d7c0f]",
  },
  "prime-coding-lab-business": {
    formLabel: "홈페이지 제작 · 게시판·다국어",
    monogram: "PB",
    nameEn: "PRIME BUSINESS",
    accent: "from-[#34d399] to-[#047857]",
    featured: true,
  },
  "prime-coding-lab-ai": {
    formLabel: "플랫폼 제작 · AI·결제·전 세계 언어",
    monogram: "PA",
    nameEn: "PRIME AI",
    accent: "from-[#c084fc] to-[#6d28d9]",
  },
  "franchise-network-mall": {
    formLabel: "네트워크 홈페이지 1개 · 수익형 사이트 4개",
    monogram: "FG",
    nameEn: "NETWORK REVENUE BLOG",
    accent: "from-[#f59e0b] to-[#b45309]",
    featured: true,
  },
};

/**
 * 외부 솔루션의 진열 메타데이터.
 *
 * - `price`: 확인된 가격이 없으면 `quote`. (가격을 만들어 쓰지 않는다)
 * - `category`: 솔루션 성격에 맞춰 storeCategories 중 하나로 배치한다.
 */
const marketplaceListingMeta: Record<
  string,
  {
    category: StoreCategoryId;
    price: StoreListingPrice;
    formLabel: string;
    publishedAt: string;
    popularity: number;
    featured?: boolean;
  }
> = {
  "prime-coding-lab": {
    category: "education",
    price: { kind: "quote", label: "별도 견적" },
    formLabel: "교육·출강 · 제작",
    publishedAt: "2026-11-15",
    popularity: 84,
    featured: true,
  },
  cloudtem: {
    category: "agent",
    price: { kind: "free", label: "무료 체험" },
    formLabel: "AI 쇼핑몰 자동화 · 웹",
    publishedAt: "2026-12-04",
    popularity: 90,
    featured: true,
  },
  "backlink-signal": {
    category: "automation",
    price: { kind: "quote", label: "요금제 별도" },
    formLabel: "SaaS · SEO 진단",
    publishedAt: "2026-11-12",
    popularity: 76,
  },
  dbtalk: {
    category: "agent",
    price: { kind: "quote", label: "월 29,700원" },
    formLabel: "SaaS · 모객 관리",
    publishedAt: "2026-11-22",
    popularity: 70,
  },
  funding365: {
    category: "saas",
    price: { kind: "free", label: "무료" },
    formLabel: "웹 서비스 · 지원금 검색",
    publishedAt: "2026-12-05",
    popularity: 68,
  },
  winnertradingx: {
    category: "saas",
    price: { kind: "free", label: "무료" },
    formLabel: "웹 서비스 · 페이퍼 트레이딩",
    publishedAt: "2026-10-07",
    popularity: 66,
  },
  neostools: {
    category: "pwa",
    price: { kind: "free", label: "무료" },
    formLabel: "웹 도구 모음 · 설치 불필요",
    publishedAt: "2026-10-02",
    popularity: 74,
  },
  fixworld: {
    category: "pwa",
    price: { kind: "free", label: "무료" },
    formLabel: "가이드 웹 · 설치 불필요",
    publishedAt: "2026-10-08",
    popularity: 54,
  },
  indexworld: {
    category: "pwa",
    price: { kind: "free", label: "무료" },
    formLabel: "데이터 탐색 웹",
    publishedAt: "2026-11-12",
    popularity: 56,
  },
  kkotbaro: {
    category: "saas",
    price: { kind: "free", label: "무료" },
    formLabel: "웹 서비스 · 꽃 주문",
    publishedAt: "2026-10-13",
    popularity: 48,
  },
};

function storeProductToListing(product: StoreProduct): StoreListing {
  const meta = storeProductListingMeta[product.slug];
  return {
    slug: product.slug,
    name: product.shortTitle,
    nameEn: meta?.nameEn ?? "BIZAITO STORE",
    monogram: meta?.monogram ?? "BI",
    summary: product.subtitle,
    description: product.summary,
    category: product.category,
    price:
      product.priceKrw === 0
        ? { kind: "free", label: "무료" }
        : {
            kind: "paid",
            priceKrw: product.priceKrw,
            label: `${new Intl.NumberFormat("ko-KR").format(product.priceKrw)}원`,
          },
    formLabel: meta?.formLabel ?? "디지털 상품",
    seller: "비자이토",
    highlights: product.includes.slice(0, 3),
    accent: meta?.accent ?? "from-[#fb923c] to-[#ea580c]",
    status: "live",
    linkKind: "internal",
    href: `/store/${product.slug}`,
    publishedAt: product.publishedAt,
    popularity: product.popularity,
    featured: meta?.featured ?? false,
    listPriceKrw: product.listPriceKrw,
    discountLabel: product.discountLabel,
    translations: product.translations,
    thumbnail: `/store/thumbs/${product.slug}.png`,
  };
}

function marketplaceProductToListing(product: MarketplaceProduct): StoreListing {
  const meta = marketplaceListingMeta[product.slug] ?? {
    category: "saas" as StoreCategoryId,
    price: { kind: "quote" as const, label: "별도 안내" },
    formLabel: "웹 서비스",
    publishedAt: "2026-12-05",
    popularity: 50,
  };
  const isLive = product.status === "live";
  return {
    slug: product.slug,
    name: product.name,
    nameEn: product.nameEn,
    monogram: product.monogram,
    summary: product.tagline,
    description: product.description,
    category: meta.category,
    price: meta.price,
    formLabel: meta.formLabel,
    seller: "비자이토",
    highlights: product.highlights,
    accent: product.accent,
    status: isLive ? "live" : "preparing",
    linkKind: isLive ? "external" : "none",
    href: isLive ? product.url : null,
    publishedAt: meta.publishedAt,
    popularity: meta.popularity,
    featured: meta.featured ?? false,
    releaseNote: isLive ? undefined : product.statusLabel,
  };
}

/**
 * 무료 PWA·웹앱. BIZAITO 스토어가 직접 소개하는 무료 앱이다.
 *
 * 배포 도메인이 아직 없으므로 `preparing`으로 두고 링크를 만들지 않는다.
 * 도메인이 확정되면 `status: "live"`, `linkKind: "external"`, `href`만 채우면
 * 카드가 바로 "무료로 체험"으로 바뀌고 무료 필터에 잡힌다.
 */
const freeAppListings: readonly StoreListing[] = [
  {
    slug: "sound-talk-talk",
    name: "사운드 톡톡",
    nameEn: "SOUND TALK TALK",
    monogram: "ST",
    summary: "6가지 목소리로 듣고 따라 말하는 무료 영어 회화 PWA",
    description:
      "6명의 목소리 선생님과 6가지 상황, 48개 영어 문장. 0.8x~1.2x 속도로 듣고 마이크로 따라 말하면 빠진 단어와 참고 점수를 알려 줍니다. 설치·로그인·결제가 없습니다.",
    category: "pwa",
    price: { kind: "free", label: "무료" },
    formLabel: "PWA · 반응형 웹",
    seller: "비자이토",
    highlights: ["6가지 목소리", "48문장 · 6상황", "설치형 PWA · 무료"],
    accent: "from-[#0ea5e9] to-[#4f46e5]",
    status: "preparing",
    linkKind: "none",
    href: null,
    publishedAt: "2026-12-05",
    popularity: 60,
    featured: false,
    releaseNote: "배포 도메인 확정 후 열립니다",
  },
  {
    slug: "solopaycalc",
    name: "솔로페이캘크",
    nameEn: "SOLO PAY CALC",
    monogram: "SP",
    summary: "미국 프리랜서·1인 사업자를 위한 세금·실수령액 계산기",
    description:
      "1099 자영업 세금, 실수령액, 프리랜서 시급, 분기 예정세를 계산하는 무료 웹 계산기 모음입니다. 가입 없이 브라우저에서 바로 계산합니다.",
    category: "pwa",
    price: { kind: "free", label: "무료" },
    formLabel: "웹 계산기 · 반응형",
    seller: "비자이토",
    highlights: ["1099 세금 계산", "실수령액·시급 계산", "가입 없는 무료 도구"],
    accent: "from-[#22c55e] to-[#047857]",
    status: "preparing",
    linkKind: "none",
    href: null,
    publishedAt: "2026-12-05",
    popularity: 44,
    featured: false,
    releaseNote: "영문 도메인 연결 후 열립니다",
  },
  {
    slug: "aimodelfee",
    name: "에이아이모델피",
    nameEn: "AI MODEL FEE",
    monogram: "AF",
    summary: "LLM API 단가 비교·비용 계산기",
    description:
      "OpenAI·Claude 등 주요 LLM의 입력·출력 단가를 비교하고, 예상 사용량으로 월 비용을 계산하는 무료 웹 도구입니다.",
    category: "pwa",
    price: { kind: "free", label: "무료" },
    formLabel: "웹 계산기 · 반응형",
    seller: "비자이토",
    highlights: ["모델별 단가 비교", "사용량 기반 비용 계산", "가입 없는 무료 도구"],
    accent: "from-[#f59e0b] to-[#b45309]",
    status: "preparing",
    linkKind: "none",
    href: null,
    publishedAt: "2026-12-05",
    popularity: 42,
    featured: false,
    releaseNote: "도메인 연결 후 열립니다",
  },
] as const;

/**
 * 스토어에서 바로 파는 상품이 아니라, 퍼널 페이지로 보내는 대표 서비스 카드.
 * 2026-12-10 대표님 지시 — 니오라 대신 온라인 세일즈맨 365를 스토어 첫 자리에 둔다.
 */
const flagshipServiceListings: readonly StoreListing[] = [
  {
    slug: "salesman365",
    name: "온라인 세일즈맨 365",
    nameEn: "ONLINE SALESMAN 365",
    monogram: "365",
    summary: "Gmail 하나로 전 세계 언어 자동 블로그·도구 시스템",
    description:
      "아무것도 안 하셔도 됩니다. Gmail 하나만 준비하세요. 전 세계 언어 지원 엔진으로 전 세계에 사업을 홍보하는 자동 블로그·도구 시스템을 통째로 구축합니다.",
    category: "automation",
    price: { kind: "paid", priceKrw: 550000, label: "550,000원부터" },
    formLabel: "구축 + 월 자동 발행",
    seller: "비자이토",
    highlights: ["구축 550,000원부터 (VAT 포함)", "하루 1~10편 자동 발행", "전 세계 언어·20종 라인업"],
    accent: "from-[#315dff] to-[#db2777]",
    status: "live",
    linkKind: "internal",
    href: "/salesman365",
    purchaseMode: "inquiry",
    ctaLabel: "견적 계산하기",
    publishedAt: "2026-12-10",
    popularity: 98,
    featured: true,
    thumbnail: "/store/thumbs/salesman365.png",
  },
];

export const storeListings: readonly StoreListing[] = [
  ...flagshipServiceListings,
  ...storeProducts.filter((product) => !product.hidden).map(storeProductToListing),
  // 2026-12-11 대표님 지시 — 도메인 연결·활성화 전(`preparing`) 상품은 스토어에 걸지 않는다.
  // "도메인 연결 후 열립니다" 카드가 진열되면 방문자는 빈 매장을 본다. 활성화 후 넣는다.
  ...marketplaceProducts
    .filter((product) => !product.hidden && product.status === "live")
    .map(marketplaceProductToListing),
  ...freeAppListings.filter((product) => product.status === "live"),
];

export function isStoreSort(value: string | undefined): value is StoreSort {
  return storeSortOptions.some((option) => option.id === value);
}

export function isStorePriceFilter(value: string | undefined): value is StorePriceFilter {
  return storePriceFilters.some((option) => option.id === value);
}

export function findStoreListing(slug: string) {
  return storeListings.find((listing) => listing.slug === slug);
}

/** 무료(0원) 필터는 `free`만, 유료 필터는 확정 가격이 9,900원 이상인 상품만 잡는다. */
export function matchesPriceFilter(listing: StoreListing, price: StorePriceFilter) {
  if (price === "free") return listing.price.kind === "free";
  if (price === "paid") return listing.price.kind === "paid" && listing.price.priceKrw >= STORE_MIN_PAID_PRICE_KRW;
  return true;
}

function normalizeQuery(value: string) {
  return value.trim().toLocaleLowerCase("ko").replace(/\s+/g, " ");
}

/** 이름·소개·태그·카테고리·제공 형태를 모두 뒤진다. */
export function searchStoreListings(listings: readonly StoreListing[], query: string) {
  const needle = normalizeQuery(query);
  if (!needle) return [...listings];
  return listings.filter((listing) => {
    const haystack = [
      listing.name,
      listing.nameEn,
      listing.summary,
      listing.description,
      listing.formLabel,
      listing.seller,
      ...listing.highlights,
    ]
      .join(" ")
      .toLocaleLowerCase("ko");
    return haystack.includes(needle);
  });
}

/** 후기 수·평점. DB 조회 결과를 호출자가 넘긴다(없으면 0). */
export type StoreReviewStats = Readonly<Record<string, { count: number; ratingSum: number }>>;

export function sortStoreListings(
  listings: readonly StoreListing[],
  sort: StoreSort,
  reviewStats: StoreReviewStats = {},
) {
  const copy = [...listings];
  if (sort === "latest") {
    copy.sort(
      (a, b) =>
        b.publishedAt.localeCompare(a.publishedAt) ||
        b.popularity - a.popularity ||
        a.name.localeCompare(b.name, "ko"),
    );
    return copy;
  }
  if (sort === "popular") {
    copy.sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name, "ko"));
    return copy;
  }
  if (sort === "reviews") {
    const stats = (slug: string) => reviewStats[slug] ?? { count: 0, ratingSum: 0 };
    copy.sort((a, b) => {
      const left = stats(a.slug);
      const right = stats(b.slug);
      const leftRating = left.count > 0 ? left.ratingSum / left.count : 0;
      const rightRating = right.count > 0 ? right.ratingSum / right.count : 0;
      return (
        right.count - left.count ||
        rightRating - leftRating ||
        b.popularity - a.popularity ||
        a.name.localeCompare(b.name, "ko")
      );
    });
    return copy;
  }
  copy.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      b.popularity - a.popularity ||
      a.name.localeCompare(b.name, "ko"),
  );
  return copy;
}

export type StoreListingFilters = {
  query?: string;
  price?: StorePriceFilter;
  category?: StoreCategoryId;
  sort?: StoreSort;
  reviewStats?: StoreReviewStats;
};

export function filterStoreListings(
  listings: readonly StoreListing[],
  { query = "", price = "all", category, sort = "recommended", reviewStats }: StoreListingFilters = {},
) {
  const byCategory = category ? listings.filter((listing) => listing.category === category) : listings;
  const byPrice = byCategory.filter((listing) => matchesPriceFilter(listing, price));
  return sortStoreListings(searchStoreListings(byPrice, query), sort, reviewStats);
}

export type StoreCategorySection = {
  category: StoreCategory;
  listings: StoreListing[];
};

/** 카테고리 순서대로 섹션을 만든다. 상품이 없는 카테고리는 섹션을 만들지 않는다. */
export function groupStoreListingsByCategory(
  listings: readonly StoreListing[],
): StoreCategorySection[] {
  return storeCategories
    .map((category) => ({
      category,
      listings: listings.filter((listing) => listing.category === category.id),
    }))
    .filter((section) => section.listings.length > 0);
}

export function countStoreListings(listings: readonly StoreListing[]) {
  const free = listings.filter((listing) => listing.price.kind === "free").length;
  const paid = listings.filter(
    (listing) => listing.price.kind === "paid" && listing.price.priceKrw >= STORE_MIN_PAID_PRICE_KRW,
  ).length;
  return { total: listings.length, free, paid, quote: listings.length - free - paid };
}

/** /store 링크를 만든다. 빈 값은 URL에서 뺀다. */
export function storeListHref({
  query = "",
  price = "all",
  category,
  sort = "recommended",
}: StoreListingFilters = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (price !== "all") params.set("price", price);
  if (category) params.set("category", category);
  if (sort !== "recommended") params.set("sort", sort);
  const queryString = params.toString();
  return queryString ? `/store?${queryString}` : "/store";
}

/** 언어 코드에 맞는 문안. 사전 캐싱 값이 없으면 한국어 원문을 쓴다(런타임 번역 비용 0원). */
export function localizeStoreListing(listing: StoreListing, locale = "ko") {
  if (locale !== "ko") {
    const cached = listing.translations?.[locale];
    if (cached) return { title: cached.title, summary: cached.summary };
  }
  return { title: listing.name, summary: listing.summary };
}
