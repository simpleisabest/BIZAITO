export type PublicSearchCategory =
  | "PRO"
  | "TOOLS"
  | "NEWS"
  | "ACADEMY"
  | "PROJECTS";

export type PublicSearchItem = {
  category: PublicSearchCategory;
  description: string;
  href: string;
  keywords: readonly string[];
  title: string;
};

export const publicSearchCatalog: readonly PublicSearchItem[] = [
  {
    category: "PRO",
    title: "AI 전문가",
    description: "AI 전문가 서비스 페이지를 둘러봅니다.",
    href: "/pro",
    keywords: ["전문가", "프로", "강사", "consultant"],
  },
  {
    category: "TOOLS",
    title: "AI 도구",
    description: "BIZAITO의 AI 도구 서비스 페이지를 확인합니다.",
    href: "/tools",
    keywords: ["도구", "툴", "software", "saas"],
  },
  {
    category: "NEWS",
    title: "AI 비즈니스 뉴스",
    description: "AI와 비즈니스 뉴스 서비스 페이지를 확인합니다.",
    href: "/news",
    keywords: ["뉴스", "소식", "기사", "트렌드"],
  },
  {
    category: "ACADEMY",
    title: "BIZAITO ACADEMY",
    description: "AI 비즈니스 교육 서비스 페이지를 둘러봅니다.",
    href: "/academy",
    keywords: ["교육", "강의", "과정", "학습", "academy"],
  },
  {
    category: "PROJECTS",
    title: "AI 프로젝트",
    description: "전문가와 비즈니스를 연결하는 프로젝트 페이지를 확인합니다.",
    href: "/projects",
    keywords: ["프로젝트", "의뢰", "지원", "협업", "projects"],
  },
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
