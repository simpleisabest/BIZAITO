export const organizationTypes = ["ASSOCIATION", "ORGANIZATION", "MEETUP", "COMMUNITY", "CLUB", "EDUCATION", "BUSINESS_NETWORK", "OTHER"] as const;
export type OrganizationType = (typeof organizationTypes)[number];

export const organizationTypeLabels: Record<OrganizationType, string> = {
  ASSOCIATION: "협회", ORGANIZATION: "단체", MEETUP: "모임", COMMUNITY: "커뮤니티",
  CLUB: "동호회", EDUCATION: "교육기관", BUSINESS_NETWORK: "기업/사업자단체", OTHER: "기타",
};

export const organizationPurposes = ["MEMBER_MANAGEMENT", "EDUCATION", "COMMUNITY", "PROMOTION", "DATA_CRM", "COMMERCIALIZATION", "CENTER_CONNECTION"] as const;

export function normalizeInviteCode(value: string) { return value.trim().toUpperCase(); }
export function isValidOrganizationInviteCode(value: string) { return /^ORG-[A-Z0-9]{8}$/.test(normalizeInviteCode(value)); }
export function organizationSignupPath(locale: string, returnTo = `/${locale}/organizations?apply=1`) { return `/signup?next=${encodeURIComponent(returnTo)}`; }
export function organizationJoinSignupPath(code: string) { const normalized = normalizeInviteCode(code); return `/signup?next=${encodeURIComponent(`/join/${normalized}`)}`; }

export const organizationValueCards = [
  ["회원관리", "구성원 가입 · 역할 · 상태", "01"], ["전용 DATA", "우리 조직의 회원·활동 데이터", "02"],
  ["공지·소통", "공지 · 일정 · 모임", "03"], ["교육", "AI 교육 · 자체 교육", "04"],
  ["CRM", "관심 · 활동 · 상담 관리", "05"], ["전용 초대", "QR · 링크 · 추천코드", "06"],
  ["콘텐츠", "NEWS · 자료 · 콘텐츠 공유", "07"], ["비즈니스", "상품 · 서비스 · 센터 연계", "08"],
] as const;

export const organizationFlow = ["단체", "초대", "회원", "DATA", "CRM", "교육", "비즈니스"] as const;
