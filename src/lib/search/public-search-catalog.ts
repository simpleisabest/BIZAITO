import { marketplaceProducts } from "@/config/marketplace";

export type PublicSearchCategory =
  | "MARKET"
  | "PRO"
  | "TOOLS"
  | "NEWS"
  | "ACADEMY"
  | "PROJECTS";

export type PublicSearchItem = {
  category: PublicSearchCategory;
  description: string;
  image?: string;
  keywords: readonly string[];
  title: string;
  type: "service";
  url: string;
};

export type PublicSearchRecommendation = {
  label: string;
  query: string;
};

export const publicSearchRecommendations: readonly PublicSearchRecommendation[] = [
  { label: "SaaS 마켓", query: "SaaS" },
  { label: "AI 뉴스", query: "뉴스" },
  { label: "AI 도구", query: "도구" },
  { label: "AI 전문가", query: "전문가" },
  { label: "AI 교육", query: "교육" },
  { label: "AI 프로젝트", query: "프로젝트" },
] as const;

export const publicSearchCatalog: readonly PublicSearchItem[] = [
  {
    category: "MARKET",
    title: "BIZAITO MARKET",
    description: "전문가가 SaaS를 등록하고 AI 상세페이지로 판매하는 SaaS 마켓입니다.",
    type: "service",
    url: "/market",
    keywords: ["마켓", "스토어", "saas", "입점", "판매", "marketplace"],
  },
  {
    category: "PRO",
    title: "AI 전문가",
    description: "AI 전문가 서비스 페이지를 둘러봅니다.",
    type: "service",
    url: "/pro",
    keywords: ["전문가", "프로", "강사", "consultant"],
  },
  {
    category: "TOOLS",
    title: "AI 도구",
    description: "BIZAITO의 AI 도구 서비스 페이지를 확인합니다.",
    type: "service",
    url: "/tools",
    keywords: ["도구", "툴", "software", "saas"],
  },
  {
    category: "NEWS",
    title: "AI 비즈니스 뉴스",
    description: "AI와 비즈니스 뉴스 서비스 페이지를 확인합니다.",
    type: "service",
    url: "/news",
    keywords: ["뉴스", "소식", "기사", "트렌드"],
  },
  {
    category: "ACADEMY",
    title: "BIZAITO ACADEMY",
    description: "AI 비즈니스 교육 서비스 페이지를 둘러봅니다.",
    type: "service",
    url: "/academy",
    keywords: ["교육", "강의", "과정", "학습", "academy"],
  },
  {
    category: "PROJECTS",
    title: "AI 프로젝트",
    description: "전문가와 비즈니스를 연결하는 프로젝트 페이지를 확인합니다.",
    type: "service",
    url: "/projects",
    keywords: ["프로젝트", "의뢰", "지원", "협업", "projects"],
  },
  ...marketplaceProducts.map<PublicSearchItem>((product) => ({
    category: "MARKET",
    title: product.name,
    description: `${product.tagline} · ${product.statusLabel}`,
    type: "service",
    url: `/market?category=${product.category}`,
    keywords: [product.nameEn, product.tagline, ...product.highlights],
  })),
] as const;

export function searchPublicCatalog(query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase("ko");

  if (!normalizedQuery) {
    return [];
  }

  return publicSearchCatalog.filter((item) =>
    [item.category, item.title, item.description, ...item.keywords]
      .join(" ")
      .toLocaleLowerCase("ko")
      .includes(normalizedQuery),
  );
}
