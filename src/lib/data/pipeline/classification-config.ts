import type { PipelineCategory } from "./types.ts";

export const classificationThresholds = {
  autoClassified: 0.7,
  autoVerifiedCandidate: 0.9,
} as const;

export const categoryKeywords: Readonly<Record<PipelineCategory, readonly string[]>> = {
  company: ["기업", "회사", "법인", "사업체", "스타트업", "startup", "company", "corporation"],
  product: ["상품", "제품", "품목", "모델", "product", "goods"],
  service: ["서비스", "상담", "지원사업", "교육과정", "service", "consulting"],
  professional: ["전문가", "인재", "강사", "컨설턴트", "expert", "professional", "talent"],
  public: ["공공", "정부", "행정", "공공데이터", "open data", "government"],
  market: ["시장", "산업", "통계", "동향", "지표", "market", "industry", "statistics"],
  ai_it: ["ai", "인공지능", "it", "소프트웨어", "software", "saas", "클라우드", "모델", "technology"],
  marketing: ["마케팅", "잠재고객", "리드", "광고", "캠페인", "marketing", "lead", "campaign"],
};
