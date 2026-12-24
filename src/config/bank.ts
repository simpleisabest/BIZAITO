import { allInOnePack, paidPacks, starter } from "@/lib/bank/packs";

/**
 * 비밀 프롬프트 뱅크 — 판매·입금·안내 문구의 단일 출처.
 *
 * - 가격은 오직 여기서 정한다. 구매 API는 클라이언트가 보낸 금액을 쓰지 않는다.
 * - 무통장 입금 계좌는 대표님이 지정한 사업용 계좌다(토스뱅크 1002-2933-0860 유광호).
 * - 포트원 PG를 붙일 때는 이 파일의 금액과 `bank_orders` 구조를 그대로 쓰고,
 *   결제 웹훅에서 `confirmOrder()`만 호출하면 즉시 발급으로 바뀐다.
 */
export const bankConfig = {
  name: "비밀 프롬프트 뱅크",
  nameEn: "BIZAITO PROMPT BANK",
  url: "https://www.bizaito.com/bank",
  /** 무료 체험 팩 id */
  freePackId: starter.id,
  transfer: {
    bank: "토스뱅크",
    accountNumber: "1002-2933-0860",
    holder: "유광호",
  },
  /** 입금 확인 연락을 받는 대표 문의 메일. 개인 번호 대신 이 주소로만 안내한다. */
  contactEmail: "support@bizaito.com",
  /** 무료 체험 Access Key 유효 기간(일). 0이면 무기한. */
  freeKeyDays: 0,
  loginHints: [
    "직접 입력하지 말고 복사해서 붙여넣으세요.",
    "모바일 팁: 앞뒤 공백은 자동으로 제거됩니다.",
    "메일로 받은 코드는 메일함(스팸함·프로모션함)도 함께 확인해 주세요.",
  ],
} as const;

export type BankOffer = {
  id: string;
  priceKrw: number;
  /** 카드에 붙는 짧은 표시. */
  badge?: string;
  /** 정가 대비 안내. */
  anchor?: string;
  /** 목록에서 강조할지. */
  featured?: boolean;
};

const priceById: Record<string, Omit<BankOffer, "id">> = {
  [starter.id]: { priceKrw: 0, badge: "무료", anchor: "회원가입 즉시 발급" },
  vibe: { priceKrw: 29000, anchor: "프롬프트 8개" },
  blog: { priceKrw: 29000, anchor: "프롬프트 8개" },
  shorts: { priceKrw: 19000, badge: "가장 많이 삼", anchor: "프롬프트 8개" },
  funnel: { priceKrw: 39000, anchor: "프롬프트 8개" },
  commerce: { priceKrw: 29000, anchor: "프롬프트 8개" },
  saju: { priceKrw: 19000, anchor: "프롬프트 8개" },
  all: { priceKrw: 49000, badge: "가장 이득", anchor: "정가 164,000원 · 48개 전체", featured: true },
};

export const bankOffers: BankOffer[] = [starter, ...paidPacks, allInOnePack].map((pack) => ({
  id: pack.id,
  ...priceById[pack.id],
}));

export function findOffer(packId: string): BankOffer | undefined {
  return bankOffers.find((offer) => offer.id === packId);
}

export const paidOffers = bankOffers.filter((offer) => offer.priceKrw > 0);

export function won(amount: number): string {
  return `${amount.toLocaleString("ko-KR")}원`;
}

/** 입금 확인 메일에 그대로 붙여 넣을 순수 텍스트. */
export function depositMemo(orderNo: string, orderName: string): string {
  return `${orderNo} ${orderName}`;
}

export const bankFaqs = [
  {
    question: "무료 체험은 정말 0원인가요?",
    answer:
      "네. 회원가입만 하면 무료 맛보기 5종 Access Key가 바로 발급됩니다. 카드 정보를 받지 않고, 결제도 일어나지 않습니다.",
  },
  {
    question: "유료 팩은 어떻게 사나요?",
    answer:
      "지금은 무통장 입금으로 받습니다. 신청하면 주문번호와 입금 금액, 계좌가 화면에 나옵니다. 입금하고 그 내용을 support@bizaito.com 으로 보내 주시면 확인 후 전용 Access Key를 이메일로 발급합니다. 카드 결제(포트원)는 준비 중입니다.",
  },
  {
    question: "코드를 잃어버렸어요.",
    answer:
      "가입한 이메일로 다시 로그인하면 내 코드 화면에서 언제든 확인할 수 있습니다. 이메일로 받은 코드는 스팸함·프로모션함도 확인해 주세요.",
  },
  {
    question: "환불은 되나요?",
    answer:
      "코드를 발급받아 자료실을 한 번이라도 연 경우에는 디지털 콘텐츠 특성상 환불이 제한됩니다. 자료실을 열지 않은 상태라면 입금 후 7일 이내에 전액 환불해 드립니다. 자세한 기준은 이용약관을 따릅니다.",
  },
  {
    question: "프롬프트를 그대로 써도 되나요?",
    answer:
      "네. 사업과 콘텐츠 제작에 자유롭게 쓰실 수 있습니다. 다만 프롬프트 묶음을 그대로 복제해 재판매하거나 배포하는 것은 금지합니다.",
  },
  {
    question: "새 프롬프트는 계속 추가되나요?",
    answer:
      "네. 팩을 구매하면 이후 같은 팩에 추가되는 프롬프트를 추가 결제 없이 계속 볼 수 있습니다. 올인원은 새 팩이 나와도 그대로 열립니다.",
  },
];

export const bankSteps = [
  { step: "1", title: "무료로 먼저 확인", line: "가입하면 무료 맛보기 5종 코드가 바로 나옵니다." },
  { step: "2", title: "필요한 팩 고르기", line: "6개 팩 또는 전체 올인원. 19,000원부터." },
  { step: "3", title: "입금하고 코드 받기", line: "주문번호와 금액을 support@bizaito.com 으로 보내면 확인 후 전용 코드 발급." },
  { step: "4", title: "코드 한 칸으로 입장", line: "복사해서 붙여넣고, 카테고리별 프롬프트를 원클릭 복사." },
];
