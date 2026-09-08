export type BusinessVertical = Readonly<{
  id: "network" | "web3" | "financial";
  name: string;
  eyebrow: string;
  description: string;
  boundary: string;
  capabilityIds: readonly string[];
  questions: readonly string[];
}>;

export const businessVerticals = {
  financial: {
    id: "financial",
    name: "금융 비즈니스",
    eyebrow: "FINANCIAL BUSINESS · NEED DISCOVERY PREVIEW",
    description: "사업자의 금융 Needs를 발견하고 검증된 정보·상담·적법한 Partner 연결을 준비하는 독립 Business Vertical입니다.",
    boundary: "실제 대출·보험 신청, 자격 판정, 금리·한도 보장, 금융거래, 수수료·배분은 구현하지 않습니다.",
    capabilityIds: ["customers", "data"],
    questions: ["운영자금이 필요하세요?", "사업에 필요한 보험을 알아볼까요?", "정책자금을 찾아볼까요?", "이번 달 자금상태를 확인할까요?", "금융 전문가와 상담할까요?"],
  },
  network: {
    id: "network",
    name: "네트워크 비즈니스",
    eyebrow: "NETWORK BUSINESS · SAFE OPERATIONS PREVIEW",
    description: "합법적인 상품·서비스 판매조직이 고객, 파트너, 교육, 콘텐츠와 실적을 운영하는 Business OS 진입점입니다.",
    boundary: "모집 자체의 수익, 신규 참여자 자금 자동분배, 지급·보상 실행은 포함하지 않습니다.",
    capabilityIds: ["customers", "academy", "content", "marketing", "data", "market"],
    questions: ["판매 조직을 관리하고 싶어요.", "파트너 교육을 하고 싶어요.", "판매원 고객을 관리하고 싶어요.", "조직 실적을 보고 싶어요."],
  },
  web3: {
    id: "web3",
    name: "Web3 비즈니스",
    eyebrow: "WEB3 BUSINESS · INFORMATION + BUSINESS ZONES",
    description: "프로젝트 정보에서 NEWS, BLOG, COMMUNITY, EDUCATION, MARKETING과 DATA로 이어지는 안전한 성장 진입점입니다.",
    boundary: "Wallet, Token Transaction, On-chain Transaction과 Asset Transfer는 격리된 Secure Web3 Zone이며 현재 구현하지 않습니다.",
    capabilityIds: ["nft_digital_ownership", "projects", "news", "blog", "academy", "marketing", "data", "expert", "market"],
    questions: ["Web3 프로젝트를 홍보하고 싶어요.", "코인 프로젝트 뉴스를 모아줘.", "프로젝트 커뮤니티를 운영하고 싶어요.", "Web3 콘텐츠를 만들어줘."],
  },
} as const satisfies Record<"network" | "web3" | "financial", BusinessVertical>;
