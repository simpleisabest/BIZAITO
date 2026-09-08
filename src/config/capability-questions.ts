export type HomeQuestionGroup = Readonly<{
  id: "customers" | "market" | "opportunity" | "financial" | "promotion" | "create" | "analyze" | "sell" | "learn" | "more";
  question: string;
  followUps: readonly Readonly<{ label: string; capabilityId: string }>[];
}>;

export const capabilityQuestionGroups = [
  { id: "customers", question: "고객을 늘릴까요?", followUps: [{ label: "고객 만들기를 시작할까요?", capabilityId: "customer_maker" }, { label: "기존 고객을 관리할까요?", capabilityId: "customers" }, { label: "고객 DATA를 살펴볼까요?", capabilityId: "data" }] },
  { id: "market", question: "상품 판로를 찾아볼까요?", followUps: [{ label: "판로 찾기를 시작할까요?", capabilityId: "market_maker" }, { label: "BIZAITO Market을 볼까요?", capabilityId: "market" }, { label: "판매용 Landing을 준비할까요?", capabilityId: "site_preview" }] },
  { id: "opportunity", question: "일거리나 사업기회가 필요하세요?", followUps: [{ label: "사업기회 찾기를 시작할까요?", capabilityId: "opportunity_maker" }, { label: "프로젝트를 살펴볼까요?", capabilityId: "projects" }, { label: "전문가 활동을 시작할까요?", capabilityId: "expert" }] },
  { id: "financial", question: "사업자금이나 금융 도움이 필요하세요?", followUps: [{ label: "운영자금이 필요하세요?", capabilityId: "financial_business" }, { label: "보험을 알아볼까요?", capabilityId: "financial_business" }, { label: "정책자금을 찾아볼까요?", capabilityId: "financial_business" }] },
  { id: "promotion", question: "사업을 홍보해볼까요?", followUps: [{ label: "홍보 계획을 준비할까요?", capabilityId: "marketing" }, { label: "블로그 글을 써볼까요?", capabilityId: "blog" }, { label: "콘텐츠를 만들어볼까요?", capabilityId: "content" }] },
  { id: "create", question: "무언가 만들어드릴까요?", followUps: [{ label: "홈페이지가 필요하세요?", capabilityId: "site_preview" }, { label: "블로그 글을 써볼까요?", capabilityId: "blog" }, { label: "숏폼을 만들어볼까요?", capabilityId: "tools" }, { label: "홍보 이미지를 만들어볼까요?", capabilityId: "tools" }, { label: "PPT를 만들어볼까요?", capabilityId: "tools" }, { label: "음악을 만들어볼까요?", capabilityId: "tools" }] },
  { id: "analyze", question: "사업을 점검해볼까요?", followUps: [{ label: "사업 진단 준비 상태를 볼까요?", capabilityId: "business_score" }, { label: "근거 DATA를 살펴볼까요?", capabilityId: "data" }] },
  { id: "sell", question: "판매를 시작해볼까요?", followUps: [{ label: "판로 찾기를 시작할까요?", capabilityId: "market_maker" }, { label: "마켓을 둘러볼까요?", capabilityId: "market" }, { label: "예상 수익을 계산할까요?", capabilityId: "revenue_calculator" }] },
  { id: "learn", question: "강의하거나 배우고 싶으세요?", followUps: [{ label: "교육을 둘러볼까요?", capabilityId: "academy" }, { label: "전문가를 찾아볼까요?", capabilityId: "expert" }] },
  { id: "more", question: "다른 도움이 필요하신가요?", followUps: [{ label: "사업기회 찾기를 시작할까요?", capabilityId: "opportunity_maker" }, { label: "최신 정보를 찾을까요?", capabilityId: "news" }, { label: "프로젝트 기회를 볼까요?", capabilityId: "projects" }] },
] as const satisfies readonly HomeQuestionGroup[];

const primaryIds = new Set<HomeQuestionGroup["id"]>(["customers", "market", "opportunity", "financial", "promotion"]);
export const primaryHomeQuestionGroups = capabilityQuestionGroups.filter((group) => primaryIds.has(group.id));
