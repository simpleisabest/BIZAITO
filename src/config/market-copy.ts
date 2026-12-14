/**
 * 마켓플레이스(`/store`) 화면 문구 정본 — 30개 언어 확장 대비.
 *
 * 원칙
 * - 화면에 보이는 문장은 이 파일에서만 가져온다. 페이지·카드 코드에 한국어를 직접 쓰지 않는다.
 *   (30개 언어로 늘릴 때 이 파일에 언어 블록만 추가하면 화면이 그대로 따라온다)
 * - 언어가 없으면 **영어 → 한국어** 순으로 대체한다(빈 화면·깨진 문장을 만들지 않는다).
 * - 상품 이름·설명처럼 판매자가 쓴 값은 번역하지 않는다(원문 그대로 보여 준다).
 * - 브랜드 표기는 번역하지 않는다: `비자이토(BIZAITO)`는 한국어에서도 영어에서도 그대로다.
 */
import type { StoreSort } from "./store-catalog";
import type { StoreCategoryId } from "./store-categories";

export type MarketLocale = string;

export type MarketCopy = {
  /** 머리말 작은 글씨 */
  eyebrow: string;
  /** 제목: 앞부분 + 브랜드(BIZAITO) + 뒷부분. 한국어는 "비자이토(" … ") 마켓플레이스". */
  titleLead: string;
  titleTrail: string;
  /** 소개 문장 — `{rate}`에 20%~50%가 들어간다. */
  hero: (rate: string) => string;
  ctas: {
    sellerRegister: string;
    partnerManage: string;
    cart: string;
    partnerStart: string;
  };
  stats: {
    products: string;
    topRate: string;
    topReward: string;
    partnerReady: string;
  };
  search: {
    placeholder: string;
    button: string;
    clear: string;
    label: string;
  };
  sort: {
    label: string;
    options: Record<StoreSort, string>;
  };
  filters: {
    allCategories: string;
    priceLabel: string;
    allPrice: string;
    freePrice: string;
    paidPrice: string;
    count: (n: number) => string;
    searching: (query: string) => string;
    emptyTitle: string;
    emptyBody: string;
    seeAll: string;
    registerCta: string;
  };
  list: {
    title: string;
    titleSearch: (query: string) => string;
    titleCategory: (category: string) => string;
    sub: (sortLabel: string) => string;
  };
  card: {
    rateWord: string;
    freeBadge: string;
    inquiryBadge: string;
    externalBadge: string;
    notPartnerable: string;
    popularity: string;
    popularityHint: string;
    reward: string;
    rewardHint: string;
    salesType: string;
    salesTypeHint: string;
    promote: string;
    detailBuy: string;
    detailInquiry: string;
    detailFree: string;
    openSite: string;
    freeTrial: string;
    comingSoon: string;
    priceFree: string;
    newWindow: string;
  };
  salesType: {
    oneTime: string;
    monthly: string;
    yearly: string;
    free: string;
    consult: string;
    quote: string;
  };
  categories: Record<StoreCategoryId, string>;
  promote: {
    eyebrow: string;
    close: string;
    codeLabel: string;
    codePlaceholder: string;
    codeHintSet: string;
    codeHintEmpty: string;
    linkLabel: string;
    qrSave: string;
    qrSaved: string;
    copyAll: string;
    copyAllDone: string;
    copyLink: string;
    copyLinkDone: string;
    textLabel: string;
    footerBefore: string;
    footerLink: string;
    footerAfter: string;
  };
};

const ko: MarketCopy = {
  eyebrow: "MARKETPLACE · 파트너 수익형 마켓",
  titleLead: "비자이토(",
  titleTrail: ") 마켓플레이스",
  hero: (rate) =>
    `상품을 골라 내 링크로 소개하면 판매의 ${rate}를 받습니다. 수수료율·건당 수익·인기 지수로 비교하고, 홍보 링크·QR·문구를 한 번에 받으세요.`,
  ctas: {
    sellerRegister: "판매자 입점 (상품 등록)",
    partnerManage: "내 파트너 링크 관리",
    cart: "장바구니",
    partnerStart: "내 홍보 링크 만들기",
  },
  stats: {
    products: "진열 상품",
    topRate: "최고 수수료",
    topReward: "최고 건당 수익",
    partnerReady: "파트너 홍보 가능",
  },
  search: {
    placeholder: "상품·앱·SaaS를 검색하세요 (예: 전자책, DB, 영어)",
    button: "검색",
    clear: "검색어 지우기",
    label: "스토어에서 상품·앱·SaaS 검색",
  },
  sort: {
    label: "정렬",
    options: {
      recommended: "추천순",
      popular: "인기도순",
      fee: "수수료율순",
      profit: "전환수익순",
      latest: "최신순",
      reviews: "후기순",
    },
  },
  filters: {
    allCategories: "전체 카테고리",
    priceLabel: "가격",
    allPrice: "전체",
    freePrice: "무료(0원)",
    paidPrice: "유료(9,900원~)",
    count: (n) => `${n}개 상품`,
    searching: (query) => `‘${query}’ 검색`,
    emptyTitle: "조건에 맞는 상품이 없습니다.",
    emptyBody: "검색어를 줄이거나 가격·카테고리 필터를 바꿔 보세요. 없는 상품은 셀러가 직접 등록할 수 있습니다.",
    seeAll: "전체 상품 보기",
    registerCta: "셀프 입점하기",
  },
  list: {
    title: "지금 팔리는 상품",
    titleSearch: (query) => `‘${query}’ 검색 결과`,
    titleCategory: (category) => category,
    sub: (sortLabel) => `${sortLabel} 기준 · 수수료율과 건당 수익은 실제 제휴 요율·정산식으로 계산한 값입니다.`,
  },
  card: {
    rateWord: "수수료",
    freeBadge: "무료 상품",
    inquiryBadge: "상담형",
    externalBadge: "외부 서비스",
    notPartnerable: "파트너 홍보 대상 아님",
    popularity: "인기 지수",
    popularityHint: "판매량이 아니라 BIZAITO가 정한 추천 점수(0~100)",
    reward: "건당 수익",
    rewardHint: "파트너가 1건 판매할 때 실수령(원천징수 반영)",
    salesType: "판매 유형",
    salesTypeHint: "가격·제공 형태에서 정한 유형",
    promote: "홍보 링크 받기",
    detailBuy: "상세·구매하기",
    detailInquiry: "상세·상담하기",
    detailFree: "상세·무료로 받기",
    openSite: "사이트에서 열기",
    freeTrial: "무료로 체험",
    comingSoon: "출시 준비 중",
    priceFree: "0원",
    newWindow: "(새 창에서 열림)",
  },
  salesType: {
    oneTime: "1회 구매",
    monthly: "월 정기 결제",
    yearly: "연 정기 결제",
    free: "무료 체험",
    consult: "상담 후 계약",
    quote: "별도 견적",
  },
  categories: {
    ebook: "전자책·템플릿",
    agent: "AI 자동화 툴",
    saas: "SaaS·웹앱",
    pwa: "PWA·앱",
    automation: "수익형 블로그·자동화",
    education: "강의·컨설팅",
  },
  promote: {
    eyebrow: "PROMOTE",
    close: "닫기",
    codeLabel: "내 파트너 코드",
    codePlaceholder: "예: MADO2026",
    codeHintSet: "이 코드로 들어온 구매가 내 실적으로 잡힙니다. 결제 금액은 그대로입니다.",
    codeHintEmpty: "코드를 넣으면 내 실적이 잡힙니다. 없으면 파트너 포털에서 1분 만에 만들 수 있습니다.",
    linkLabel: "추천 링크",
    qrSave: "QR 저장 (PNG)",
    qrSaved: "QR 저장됨 ✓",
    copyAll: "홍보 문구 + 링크 복사",
    copyAllDone: "복사했습니다 ✓",
    copyLink: "링크만 복사",
    copyLinkDone: "링크 복사됨 ✓",
    textLabel: "복사되는 문구 (순수 텍스트)",
    footerBefore: "처음 파트너라면 ",
    footerLink: "파트너 포털에서 코드 만들기",
    footerAfter: ". 코드는 4~12자 영문·숫자입니다. 정산은 구매 확정 후 7~14일 뒤 매월 10일입니다.",
  },
};

const en: MarketCopy = {
  eyebrow: "MARKETPLACE · Affiliate-ready digital products",
  titleLead: "",
  titleTrail: " Marketplace",
  hero: (rate) =>
    `Pick a product, share your link, and earn ${rate} of every sale. Compare commission rate, earnings per sale and popularity — then grab your link, QR and copy in one tap.`,
  ctas: {
    sellerRegister: "Sell a product",
    partnerManage: "My partner links",
    cart: "Cart",
    partnerStart: "Create my promo link",
  },
  stats: {
    products: "Products",
    topRate: "Top commission",
    topReward: "Top per sale",
    partnerReady: "Open to promote",
  },
  search: {
    placeholder: "Search products, apps and SaaS (e.g. ebook, CRM, English)",
    button: "Search",
    clear: "Clear search",
    label: "Search products, apps and SaaS",
  },
  sort: {
    label: "Sort",
    options: {
      recommended: "Recommended",
      popular: "Popularity",
      fee: "Commission",
      profit: "Earnings",
      latest: "Newest",
      reviews: "Reviews",
    },
  },
  filters: {
    allCategories: "All categories",
    priceLabel: "Price",
    allPrice: "All",
    freePrice: "Free",
    paidPrice: "Paid",
    count: (n) => `${n} products`,
    searching: (query) => `Results for “${query}”`,
    emptyTitle: "No products match these filters.",
    emptyBody: "Try fewer keywords or a different price or category. Sellers can add new products any time.",
    seeAll: "See all products",
    registerCta: "Become a seller",
  },
  list: {
    title: "Products that sell",
    titleSearch: (query) => `Results for “${query}”`,
    titleCategory: (category) => category,
    sub: (sortLabel) => `Sorted by ${sortLabel} · commission and earnings are calculated from the real partner rates and payout formula.`,
  },
  card: {
    rateWord: "Commission",
    freeBadge: "Free",
    inquiryBadge: "By inquiry",
    externalBadge: "External site",
    notPartnerable: "Not open for promotion",
    popularity: "Popularity",
    popularityHint: "A curated BIZAITO score (0-100), not sales volume",
    reward: "Per sale",
    rewardHint: "Partner net payout for one sale (after withholding)",
    salesType: "Sale type",
    salesTypeHint: "Derived from price and delivery type",
    promote: "Get promo link",
    detailBuy: "Details & buy",
    detailInquiry: "Details & inquiry",
    detailFree: "Details & get free",
    openSite: "Open site",
    freeTrial: "Try free",
    comingSoon: "Coming soon",
    priceFree: "0",
    newWindow: "(opens in a new window)",
  },
  salesType: {
    oneTime: "One-time",
    monthly: "Monthly",
    yearly: "Yearly",
    free: "Free",
    consult: "Consult first",
    quote: "Custom quote",
  },
  categories: {
    ebook: "Ebooks & templates",
    agent: "AI automation",
    saas: "SaaS & web apps",
    pwa: "PWA & apps",
    automation: "Revenue blogs & automation",
    education: "Courses & coaching",
  },
  promote: {
    eyebrow: "PROMOTE",
    close: "Close",
    codeLabel: "Your partner code",
    codePlaceholder: "e.g. MADO2026",
    codeHintSet: "Purchases through this code are credited to you. The buyer pays the same price.",
    codeHintEmpty: "Add your code to get credit. You can create one in the partner portal in a minute.",
    linkLabel: "Promo link",
    qrSave: "Save QR (PNG)",
    qrSaved: "QR saved ✓",
    copyAll: "Copy text + link",
    copyAllDone: "Copied ✓",
    copyLink: "Copy link only",
    copyLinkDone: "Link copied ✓",
    textLabel: "Text that gets copied (plain text)",
    footerBefore: "New partner? ",
    footerLink: "Create your code in the partner portal",
    footerAfter: ". Codes are 4-12 letters or digits. Payouts run on the 10th of each month after a 7-14 day refund hold.",
  },
};

const dictionaries: Readonly<Record<string, MarketCopy>> = { ko, en };

/** 언어 코드에 맞는 문구. 없으면 영어, 그것도 없으면 한국어. */
export function marketCopy(locale: MarketLocale | null | undefined): MarketCopy {
  const key = (locale ?? "ko").toLowerCase().split(/[-_]/)[0] ?? "ko";
  return dictionaries[key] ?? dictionaries.en ?? ko;
}
