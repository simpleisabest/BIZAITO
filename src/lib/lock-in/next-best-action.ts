export type LockInAudience = "FREE" | "STARTER" | "PRO" | "BUSINESS" | "CENTER" | "ORGANIZATION_OWNER";
export type LockInSignals = Readonly<{ profileCompletion: number; customerCount: number; referralCount: number; recentActivityCount: number }>;
export type NextAction = Readonly<{ label: string; description: string; href: string }>;

export function getNextBestActions(audience: LockInAudience, signals: LockInSignals): readonly NextAction[] {
  const actions: NextAction[] = [];
  if (signals.profileCompletion < 100) actions.push({ label: "프로필 완성하기", description: "신뢰할 수 있는 내 BIZAITO 기반을 완성하세요.", href: "/my/profile" });
  if (audience === "ORGANIZATION_OWNER") actions.push({ label: "조직 등록 이어가기", description: "초대와 구성원 DATA의 기반을 준비하세요.", href: "/ko/organizations#organization-application" });
  else if (audience === "CENTER") actions.push({ label: "센터 운영 확인", description: "회원·Consultant·리드의 변화를 확인하세요.", href: "/ko/center/admin" });
  else if (audience === "PRO") actions.push({ label: "전문가 활동 확장", description: "콘텐츠와 프로젝트로 전문성을 연결하세요.", href: "/my/content" });
  else if (audience === "BUSINESS") actions.push({ label: "비즈니스 운영 시작", description: "고객과 후속 활동을 연결하세요.", href: "/my/customers" });
  else if (signals.customerCount === 0) actions.push({ label: "첫 고객 DATA 만들기", description: "고객과 리드의 다음 행동을 기록하세요.", href: "/my/customers" });
  if (signals.referralCount === 0) actions.push({ label: "추천 링크 확인", description: "직접 추천만 지원하며 다단계 보상은 없습니다.", href: "/my/referrals" });
  if (signals.recentActivityCount === 0) actions.push({ label: "NEWS에서 관심 찾기", description: "관심 분야를 발견하고 다음 활동을 시작하세요.", href: "/news" });
  return actions.slice(0, 3);
}

export const roleGrowth: Record<LockInAudience, Readonly<{ current: string; next: string; available: readonly string[]; unlocks: readonly string[] }>> = {
  FREE: { current: "FREE", next: "STARTER", available: ["NEWS", "기본 커뮤니티", "일부 DATA"], unlocks: ["더 많은 운영 기능 발견"] },
  STARTER: { current: "STARTER", next: "PRO", available: ["DATA 시작", "콘텐츠", "커뮤니티"], unlocks: ["Professional 활동", "Consultant·기자·Creator 확장"] },
  PRO: { current: "PRO", next: "BUSINESS", available: ["전문가 활동", "콘텐츠", "프로젝트"], unlocks: ["판매", "CRM/Funnel", "사업 운영"] },
  BUSINESS: { current: "BUSINESS", next: "CENTER", available: ["판매", "CRM/Funnel", "사업 운영"], unlocks: ["지역 운영", "회원·Consultant·정산"] },
  CENTER: { current: "CENTER", next: "CENTER", available: ["지역 운영", "회원", "Consultant", "정산"], unlocks: ["센터 운영 가치 축적"] },
  ORGANIZATION_OWNER: { current: "ORGANIZATION", next: "BUSINESS", available: ["조직", "초대", "회원"], unlocks: ["DATA/CRM", "교육", "사업"] },
};
