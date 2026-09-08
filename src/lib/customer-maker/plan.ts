export const customerMakerQuestions = [
  { id: "business", label: "무슨 사업을 하세요?", placeholder: "예: 인천에서 작은 카페를 운영해요" },
  { id: "region", label: "어느 지역에서 하세요?", placeholder: "예: 인천 송도" },
  { id: "customer", label: "어떤 고객을 원하세요?", placeholder: "예: 근처에서 일하는 직장인" },
  { id: "offer", label: "무엇을 판매하세요?", placeholder: "예: 점심 샌드위치와 커피 세트" },
  { id: "goal", label: "목표는 무엇인가요?", placeholder: "예: 이번 달 신규 문의를 늘리고 싶어요" },
] as const;

export type CustomerMakerAnswer = Record<(typeof customerMakerQuestions)[number]["id"], string>;

export function createCustomerMakerPlan(answer: CustomerMakerAnswer) {
  return {
    target: `${answer.region}의 ${answer.customer}`,
    offer: answer.offer,
    channel: "지역 검색과 도움되는 콘텐츠부터 검토",
    content: `${answer.business}의 실제 강점과 ${answer.offer}를 설명하는 콘텐츠`,
    cta: "문의 또는 상담처럼 사용자가 선택할 수 있는 다음 행동",
    landing: "제안·근거·문의 경로가 명확한 단일 Landing",
    leadCapture: "동의 목적이 분명한 최소 문의 정보",
    followUp: "동의한 문의에 필요한 다음 안내",
  } as const;
}
