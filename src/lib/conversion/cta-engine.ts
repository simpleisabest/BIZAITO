export type ConversionAudience = "ANONYMOUS" | "FREE" | "STARTER" | "PRO" | "BUSINESS" | "CENTER";
export type ConversionContext = "HOME" | "NEWS" | "DATA" | "ACADEMY" | "COMMUNITY" | "PRO" | "REPORTER" | "CREATOR" | "CENTER" | "MARKET" | "DEFAULT";

export type ConversionCta = Readonly<{
  eyebrow: string;
  headline: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}>;

const anonymousBase: ConversionCta = {
  eyebrow: "FROM AI TO BUSINESS",
  headline: "AI 정보를 보는 것에서 끝내지 마세요.",
  description: "BIZAITO에서 AI 정보·데이터·교육·비즈니스를 하나로 연결하세요.",
  primaryLabel: "무료로 시작하기",
  primaryHref: "/signup",
  secondaryLabel: "BIZAITO 둘러보기",
  secondaryHref: "/#services",
};

const contextActions: Record<ConversionContext, Pick<ConversionCta, "primaryLabel" | "primaryHref" | "secondaryLabel" | "secondaryHref">> = {
  HOME: { primaryLabel: "무료로 시작하기", primaryHref: "/signup", secondaryLabel: "서비스 둘러보기", secondaryHref: "/#services" },
  NEWS: { primaryLabel: "이 정보를 내 비즈니스에 적용하기", primaryHref: "/signup", secondaryLabel: "관련 서비스 보기", secondaryHref: "/#services" },
  DATA: { primaryLabel: "내 고객DB 관리 시작", primaryHref: "/signup", secondaryLabel: "DATA 둘러보기", secondaryHref: "/data" },
  ACADEMY: { primaryLabel: "교육 시작", primaryHref: "/signup", secondaryLabel: "Consultant 찾기", secondaryHref: "/pro" },
  COMMUNITY: { primaryLabel: "내 문제 해결하기", primaryHref: "/signup", secondaryLabel: "관련 HELP 보기", secondaryHref: "/ko/help" },
  PRO: { primaryLabel: "Consultant·Professional 찾기", primaryHref: "/pro", secondaryLabel: "Professional로 활동", secondaryHref: "/signup" },
  REPORTER: { primaryLabel: "NEWS 둘러보기", primaryHref: "/news", secondaryLabel: "기자단 지원", secondaryHref: "/challenge-preview/journalist" },
  CREATOR: { primaryLabel: "제작 의뢰", primaryHref: "/projects", secondaryLabel: "제작자로 활동", secondaryHref: "/signup" },
  CENTER: { primaryLabel: "가까운 센터", primaryHref: "/center-preview", secondaryLabel: "센터 사업 알아보기", secondaryHref: "/challenge-preview/center-manager" },
  MARKET: { primaryLabel: "상품 보기", primaryHref: "/market", secondaryLabel: "BIZAITO 둘러보기", secondaryHref: "/#services" },
  DEFAULT: { primaryLabel: "무료로 시작하기", primaryHref: "/signup", secondaryLabel: "BIZAITO 둘러보기", secondaryHref: "/#services" },
};

export function inferConversionContext(pathname: string): ConversionContext {
  if (pathname === "/" || /^\/[a-z]{2}$/.test(pathname)) return "HOME";
  if (pathname.includes("/news")) return "NEWS";
  if (pathname.includes("/data")) return "DATA";
  if (pathname.includes("/academy")) return "ACADEMY";
  if (pathname.includes("/qna") || pathname.includes("/community")) return "COMMUNITY";
  if (pathname.includes("/pro")) return "PRO";
  if (pathname.includes("/center")) return "CENTER";
  if (pathname.includes("/market")) return "MARKET";
  if (pathname.includes("/projects")) return "COMMUNITY";
  if (pathname.includes("/organizations")) return "COMMUNITY";
  return "DEFAULT";
}

export function getConversionCta(audience: ConversionAudience, context: ConversionContext): ConversionCta {
  if (audience === "ANONYMOUS" && context === "NEWS") return { ...anonymousBase, ...contextActions.NEWS, headline: "AI 뉴스만 읽고 나가시겠습니까?", description: "BIZAITO에서는 AI 정보를 교육·데이터·콘텐츠·고객·비즈니스로 연결할 수 있습니다." };
  if (audience === "ANONYMOUS") return { ...anonymousBase, ...contextActions[context] };
  if (audience === "FREE") return { eyebrow: "FREE MEMBER", headline: "내 BIZAITO를 만들어 보세요.", description: "TOOLS·DATA·교육을 연결해 첫 AI 비즈니스 흐름을 만드세요.", primaryLabel: "내 DATA 쌓기", primaryHref: "/my/data", secondaryLabel: "내 비즈니스 홈", secondaryHref: "/my" };
  if (audience === "STARTER") return { eyebrow: "NEXT: PRO", headline: "전문가 기능으로 다음 성장을 준비하세요.", description: "검증된 전문성과 프로젝트 기회를 연결해 보세요.", primaryLabel: "PRO 기능 발견", primaryHref: "/pro", secondaryLabel: "내 워크스페이스", secondaryHref: "/my" };
  if (audience === "PRO") return { eyebrow: "NEXT: BUSINESS", headline: "전문성을 운영 가능한 비즈니스로 확장하세요.", description: "고객·데이터·센터 사업을 하나의 운영 흐름으로 연결하세요.", primaryLabel: "전문가 활동 확장", primaryHref: "/my/content", secondaryLabel: "내 비즈니스 홈", secondaryHref: "/my" };
  if (audience === "CENTER") return { eyebrow: "CENTER OPERATIONS", headline: "지역 운영의 변화를 한곳에서 확인하세요.", description: "회원·Consultant·리드·판매·정산 흐름을 센터 범위 안에서 관리하세요.", primaryLabel: "센터 운영하기", primaryHref: "/ko/center/admin", secondaryLabel: "내 비즈니스 홈", secondaryHref: "/my" };
  return { eyebrow: "BUSINESS OPERATIONS", headline: "데이터에서 실행까지 한곳에서 운영하세요.", description: "DATA·CRM·Funnel 운영도구로 고객 흐름을 관리하세요.", primaryLabel: "비즈니스 운영 시작", primaryHref: "/my/business", secondaryLabel: "DATA 관리", secondaryHref: "/my/data" };
}

export function getRelatedService(category: string) {
  const value = category.toUpperCase();
  if (value.includes("COD") || value.includes("COMPUT")) return { label: "바이브코딩·개발 서비스", href: "/academy" };
  if (value.includes("MARKET")) return { label: "마케팅·콘텐츠 Funnel", href: "/ai-sales" };
  if (value.includes("VIDEO") || value.includes("CREATOR")) return { label: "콘텐츠 제작 연결", href: "/projects" };
  if (value.includes("EDUCATION") || value.includes("ACADEMY") || value.includes("PEOPLE")) return { label: "AI 교육·Consultant 찾기", href: "/academy" };
  if (value.includes("BUSINESS")) return { label: "AI 비즈니스·센터", href: "/center-preview" };
  return { label: "관련 AI 서비스 둘러보기", href: "/#services" };
}
