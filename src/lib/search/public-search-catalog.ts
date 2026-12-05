import { marketplaceProducts } from "@/config/marketplace";
import { findStoreListing } from "@/config/store-catalog";

export type PublicSearchCategory =
  | "STORE"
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
  { label: "디지털 스토어", query: "스토어" },
  { label: "AI 뉴스", query: "뉴스" },
  { label: "AI 도구", query: "도구" },
  { label: "AI 전문가", query: "전문가" },
  { label: "AI 교육", query: "교육" },
  { label: "AI 프로젝트", query: "프로젝트" },
] as const;

export const publicSearchCatalog: readonly PublicSearchItem[] = [
  {
    category: "STORE",
    title: "BIZAITO STORE",
    description: "전자책·AI 에이전트·SaaS·PWA·강의를 한곳에서 찾는 디지털 스토어입니다.",
    type: "service",
    url: "/store",
    keywords: ["스토어", "전자책", "saas", "pwa", "입점", "판매", "store"],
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
    category: "STORE",
    title: product.name,
    description: `${product.tagline} · ${product.statusLabel}`,
    type: "service",
    // 상품은 스토어의 진열 카테고리로 연결한다(마켓 카테고리와 값이 다르다).
    url: `/store?category=${findStoreListing(product.slug)?.category ?? "saas"}`,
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
