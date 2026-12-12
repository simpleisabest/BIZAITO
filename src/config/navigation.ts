export type NavigationHref = "/" | `/${string}`;

export type NavigationItem = Readonly<{
  id: string;
  label: string;
  href: NavigationHref;
  emphasis?: "primary";
}>;

export type FooterNavigationGroup = Readonly<{
  label: string;
  items: readonly NavigationItem[];
}>;

export const publicServiceNavigation = {
  home: { id: "home", label: "HOME", href: "/" },
  store: { id: "store", label: "STORE", href: "/store" },
  news: { id: "news", label: "MAGAZINE", href: "/news" },
  tools: { id: "tools", label: "TOOLS", href: "/tools" },
  pro: { id: "pro", label: "PRO", href: "/pro" },
  studio: { id: "studio", label: "STUDIO", href: "/studio/ebook" },
  affiliate: { id: "affiliate", label: "AFFILIATE", href: "/affiliate" },
  cloudtem: { id: "cloudtem", label: "CLOUDTEM", href: "/cloudtem/trial" },
  academy: { id: "academy", label: "ACADEMY", href: "/academy" },
  projects: { id: "projects", label: "PROJECTS", href: "/projects" },
  data: { id: "data", label: "DATA", href: "/data" },
  salesman365: { id: "salesman365", label: "SALESMAN 365", href: "/salesman365" },
  aiSales: { id: "ai-sales", label: "AI SALES", href: "/ai-sales" },
  physicalAi: { id: "physical-ai", label: "PHYSICAL AI", href: "/physical-ai" },
} as const satisfies Record<string, NavigationItem>;

export type PublicServiceId = keyof typeof publicServiceNavigation;

/**
 * 공개 상단 메뉴.
 * STORE를 첫 자리에 두어 "모두의 디지털 스토어"라는 포지셔닝을 먼저 보여준다.
 * /ai-sales, /physical-ai는 foundation preview 경로로 남아 있고 푸터·사이트맵에서 접근한다.
 */
export const mainNavigation = [
  { ...publicServiceNavigation.store, emphasis: "primary" as const },
  publicServiceNavigation.salesman365,
  publicServiceNavigation.news,
  publicServiceNavigation.tools,
  publicServiceNavigation.pro,
  publicServiceNavigation.academy,
  publicServiceNavigation.projects,
  publicServiceNavigation.data,
] as const satisfies readonly NavigationItem[];

const supportNavigation = [
  { id: "faq", label: "자주 묻는 질문", href: "/faq" },
  { id: "seller", label: "입점·광고 문의", href: "/seller" },
  { id: "partner", label: "파트너 포털 (판매자·마케터)", href: "/store/partner" },
  { id: "sponsor", label: "월간 스폰서 입찰", href: "/sponsor" },
  { id: "first-ad-reward", label: "첫광고 리워드", href: "/sponsor/first-ad-reward" },
  { id: "contact", label: "고객지원", href: "/contact" },
  { id: "terms", label: "이용약관", href: "/terms" },
  { id: "privacy", label: "개인정보처리방침", href: "/privacy" },
] as const satisfies readonly NavigationItem[];

const foundationNavigation = [
  publicServiceNavigation.salesman365,
  publicServiceNavigation.studio,
  publicServiceNavigation.affiliate,
  publicServiceNavigation.cloudtem,
  publicServiceNavigation.aiSales,
  publicServiceNavigation.physicalAi,
] as const satisfies readonly NavigationItem[];

export const footerNavigation = [
  { label: "서비스", items: mainNavigation },
  { label: "지원", items: supportNavigation },
  { label: "제작·제휴", items: foundationNavigation },
] as const satisfies readonly FooterNavigationGroup[];
