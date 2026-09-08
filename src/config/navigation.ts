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
  data: { id: "data", label: "DATA", href: "/data" },
  pro: { id: "pro", label: "PRO", href: "/pro" },
  tools: { id: "tools", label: "TOOLS", href: "/tools" },
  news: { id: "news", label: "NEWS", href: "/news" },
  academy: { id: "academy", label: "ACADEMY", href: "/academy" },
  projects: { id: "projects", label: "PROJECTS", href: "/projects" },
  market: { id: "market", label: "MARKET", href: "/market" },
  aiSales: { id: "ai-sales", label: "AI SALES", href: "/ai-sales" },
  physicalAi: { id: "physical-ai", label: "PHYSICAL AI", href: "/physical-ai" },
  organizations: { id: "organizations", label: "협회 · 단체 · 모임", href: "/organizations", emphasis: "primary" },
  community: { id: "community", label: "비즈니스 광장", href: "/community" },
} as const satisfies Record<string, NavigationItem>;

export type PublicServiceId = keyof typeof publicServiceNavigation;

export const mainNavigation = [
  publicServiceNavigation.organizations,
  publicServiceNavigation.community,
  publicServiceNavigation.data,
  publicServiceNavigation.tools,
  publicServiceNavigation.pro,
  publicServiceNavigation.academy,
  publicServiceNavigation.projects,
  publicServiceNavigation.market,
  publicServiceNavigation.news,
  publicServiceNavigation.aiSales,
  publicServiceNavigation.physicalAi,
] as const satisfies readonly NavigationItem[];

export function navigationHrefForPath(pathname: string, item: NavigationItem) {
  if (item.id !== "organizations") return item.href;
  const locale = pathname.split("/").filter(Boolean)[0];
  return locale && ["ko", "en", "ja", "zh-CN", "es", "de", "fr", "vi"].includes(locale)
    ? `/${locale}/organizations` as NavigationHref
    : item.href;
}

const supportNavigation = [
  { id: "terms", label: "이용약관", href: "/legal#terms" },
  { id: "privacy", label: "개인정보처리방침", href: "/legal#privacy-policy" },
] as const satisfies readonly NavigationItem[];

export const footerNavigation = [
  { label: "서비스", items: mainNavigation },
  { label: "지원", items: supportNavigation },
] as const satisfies readonly FooterNavigationGroup[];
