export type BusinessNeed = "NEED_CUSTOMERS" | "NEED_MARKET" | "NEED_OPPORTUNITY" | "NEED_FINANCE" | "NEED_PROMOTION" | "NEED_CREATION" | "NEED_ANALYSIS";

export const businessNeedRoutes: Record<BusinessNeed, `/${string}`> = {
  NEED_CUSTOMERS: "/customer-maker",
  NEED_MARKET: "/market-maker",
  NEED_OPPORTUNITY: "/opportunity-maker",
  NEED_FINANCE: "/center-preview/financial",
  NEED_PROMOTION: "/my/marketing",
  NEED_CREATION: "/tools",
  NEED_ANALYSIS: "/business",
};

const rules: readonly [BusinessNeed, RegExp][] = [
  ["NEED_FINANCE", /(운영\s*자금|사업\s*자금|금융|대출|보험|정책\s*자금)/u],
  ["NEED_MARKET", /(판로|판매\s*채널|어디서\s*팔|유통\s*채널)/u],
  ["NEED_OPPORTUNITY", /(일거리|사업\s*기회|프로젝트|협업\s*기회|강의\s*기회)/u],
  ["NEED_CUSTOMERS", /(고객|손님|문의|상담\s*신청)/u],
  ["NEED_PROMOTION", /(홍보|마케팅|알리)/u],
  ["NEED_CREATION", /(만들|제작|홈페이지|콘텐츠)/u],
  ["NEED_ANALYSIS", /(분석|진단|점검|데이터)/u],
];

export function routeBusinessNeed(query: string): { need: BusinessNeed; route: `/${string}` } | null {
  const normalized = query.trim().toLocaleLowerCase("ko-KR");
  const match = rules.find(([, pattern]) => pattern.test(normalized));
  return match ? { need: match[0], route: businessNeedRoutes[match[0]] } : null;
}
