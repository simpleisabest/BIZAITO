/**
 * 확보된 제휴 프로그램 (2026-12-12 기준, work/affiliate-links.md)
 *
 * - Gumroad Discover: `?a=497731939` — 디지털 상품(전자책·템플릿·프롬프트) 마켓
 * - Systeme.io: `?sa=sa0225...` — 퍼널·이메일·온라인 코스 올인원
 *
 * 원칙
 * 1. 정보성 페이지(매거진·블로그·무료 도구)에만 붙인다. 고단가 B2B CPA·결제 랜딩
 *    (`/salesman365`, `/enterprise`, `/p/*`, 스토어 결제)에는 붙이지 않는다.
 * 2. 링크는 `rel="sponsored nofollow noopener noreferrer"` 로 내보내고, 같은 영역에
 *    제휴 고지를 확정형("받습니다")으로 표시한다(공정위 추천보증 심사지침).
 * 3. 수익·효과를 보장하는 문구는 쓰지 않는다. 가격·조건은 제휴처에서 확인하게 한다.
 */

export type AffiliatePartnerId = "gumroad" | "systeme";

export type AffiliatePartner = Readonly<{
  id: AffiliatePartnerId;
  name: string;
  /** 카드 상단 짧은 분류 */
  badge: string;
  /** 한 줄 소개 */
  tagline: string;
  /** 무엇에 쓰는지 두 문장 이내 */
  description: string;
  /** 추적 파라미터가 붙은 확정 링크 */
  href: string;
  /** 버튼 문구 */
  action: string;
}>;

export const affiliatePartners: Readonly<Record<AffiliatePartnerId, AffiliatePartner>> = {
  gumroad: {
    id: "gumroad",
    name: "Gumroad",
    badge: "디지털 상품",
    tagline: "전자책·템플릿·프롬프트를 사고파는 마켓",
    description:
      "내가 만든 전자책·노션 템플릿·이미지 팩을 파일 하나로 올려 팔 수 있는 마켓입니다. Discover에서 다른 셀러의 디지털 상품을 둘러볼 수 있습니다.",
    href: "https://gumroad.com/discover?a=497731939",
    action: "Discover 둘러보기",
  },
  systeme: {
    id: "systeme",
    name: "Systeme.io",
    badge: "올인원 퍼널",
    tagline: "랜딩·이메일·코스를 한 계정에서",
    description:
      "신청 폼·랜딩 페이지·이메일 자동화·온라인 코스를 한 곳에서 만드는 도구입니다. 무료 요금제로 시작해 필요한 만큼 올릴 수 있습니다.",
    href: "https://systeme.io/?sa=sa022529705300d9c4fe068fc4de4a4562c384b279",
    action: "무료로 시작하기",
  },
} as const;

/** 제휴 고지 — 링크가 보이는 영역마다 그대로 노출한다. */
export const AFFILIATE_DISCLOSURE =
  "이 영역의 링크는 제휴 프로그램을 통해 연결됩니다. 링크를 통해 가입이나 구매가 이뤄지면 비자이토가 제휴처로부터 일정액의 수수료를 받습니다. 상품의 가격과 조건은 제휴처에서 확인하세요.";

/**
 * 글 분류 → 추천 순서.
 * 매거진 카테고리 id(`src/lib/news/magazine.ts`)와 도구 화면의 느슨한 분류를 함께 받는다.
 */
const orderByCategory: Readonly<Record<string, readonly AffiliatePartnerId[]>> = {
  ai: ["gumroad", "systeme"],
  "ai-prompt": ["gumroad", "systeme"],
  "ai-image": ["gumroad", "systeme"],
  "ai-agent": ["systeme", "gumroad"],
  it: ["systeme", "gumroad"],
  "it-tools": ["systeme", "gumroad"],
  "it-cost": ["gumroad", "systeme"],
  "it-docs": ["gumroad", "systeme"],
  marketing: ["systeme", "gumroad"],
  "marketing-search": ["systeme", "gumroad"],
  "marketing-ad": ["systeme", "gumroad"],
  "marketing-crm": ["systeme", "gumroad"],
  business: ["systeme", "gumroad"],
  "business-ebook": ["gumroad", "systeme"],
  "business-shop": ["gumroad", "systeme"],
  "business-legal": ["systeme", "gumroad"],
  life: ["gumroad", "systeme"],
  "life-grant": ["systeme", "gumroad"],
  "life-cost": ["gumroad", "systeme"],
  "life-rental": ["gumroad", "systeme"],
};

const defaultOrder: readonly AffiliatePartnerId[] = ["gumroad", "systeme"];

/** 분류에 맞는 추천 목록. 모르는 분류면 기본 순서. */
export function recommendationsFor(category: string | null | undefined, limit = 2): AffiliatePartner[] {
  const order = (category && orderByCategory[category]) || defaultOrder;
  return order.slice(0, limit).map((id) => affiliatePartners[id]);
}
