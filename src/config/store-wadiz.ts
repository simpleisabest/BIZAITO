/**
 * 스토어 상세페이지(와디즈 4단계 + 쿠팡형 구매 UI) 전용 표현 데이터.
 *
 * 원칙
 * - 여기에는 **확인된 사실만** 적는다. 상품 정본(가격·구성·환불)은 src/config/store.ts,
 *   서사(훅·문제·기능)는 src/config/store-detail.ts에 있고, 이 파일은 화면에 필요한
 *   "숫자 1개"와 "작동 증거 링크"만 맡는다.
 * - 없는 실적·후기·수치를 만들지 않는다. 증거는 실제로 열리는 화면 주소만 쓴다.
 */

export type StoreHeroStat = { value: string; label: string };
export type StoreEvidence = { title: string; body: string; href: string; cta: string };

/** 히어로의 숫자 1개 — 상품마다 실제 값 하나로 압축한다. */
export const storeHeroStats: Readonly<Record<string, StoreHeroStat>> = {
  "autodb-master": { label: "4부 20장 · A4 분량", value: "60쪽" },
  "autodb-coach": { label: "1:1 화면 점검", value: "30분" },
  "autodb-funnel": { label: "구축 기간", value: "7~10일" },
  "autodb-academy": { label: "라이브 8회 + 1:1 코칭 4회", value: "4주" },
  "neora-shop-full": { label: "본사 공식 제품 카탈로그", value: "53종" },
  "neora-shop-deposit": { label: "일시불 금액을 두 번에", value: "50%" },
  "neora-shop-monthly": { label: "운영·호스팅·결제 유지", value: "33,000원" },
  "neora-shop-yearly": { label: "12개월을 10개월 금액으로", value: "2개월" },
  "prime-coding-lab-starter": { label: "제작 기간", value: "3~5일" },
  "prime-coding-lab-business": { label: "게시판·다국어·포트폴리오·신청 폼", value: "4종" },
  "prime-coding-lab-ai": { label: "회원·예약·결제 연동", value: "3종" },
  "franchise-network-mall": { label: "그룹 규모 기준", value: "10인" },
};

/** 작동 증거 — 실제로 열리는 화면을 그대로 보여 준다(스크린샷 대신 주소). */
export const storeEvidence: Readonly<Record<string, readonly StoreEvidence[]>> = {
  "autodb-master": [
    {
      body: "책의 12~18장에 나오는 퍼널과 같은 구조의 무료 진단 도구가 실제로 돌아갑니다.",
      cta: "무료 진단 열기",
      href: "/seo-audit",
      title: "퍼널·진단 동작 화면",
    },
  ],
  "autodb-coach": [
    {
      body: "진단은 화면을 같이 보며 진행합니다. 먼저 무료 진단으로 어디가 막혔는지 확인할 수 있습니다.",
      cta: "무료 진단 먼저 해 보기",
      href: "/seo-audit",
      title: "진단 도구 동작 화면",
    },
  ],
  "autodb-funnel": [
    {
      body: "같은 방식으로 만든 자동 영업 퍼널을 실제 주소에서 확인할 수 있습니다.",
      cta: "온라인 세일즈맨 365 보기",
      href: "/salesman365",
      title: "퍼널·DB 수집 실제 화면",
    },
  ],
  "autodb-academy": [
    {
      body: "강의에서 다루는 퍼널·DB 구조를 실제 서비스에서 먼저 확인할 수 있습니다.",
      cta: "온라인 세일즈맨 365 보기",
      href: "/salesman365",
      title: "수업에서 쓰는 실제 퍼널",
    },
  ],
  "neora-shop-full": [
    {
      body: "같은 구조로 만든 사업자용 쇼핑몰과 소개 페이지를 실제로 열어 볼 수 있습니다.",
      cta: "니오라 파트너몰 보기",
      href: "/neora",
      title: "분양몰 실제 화면",
    },
  ],
  "neora-shop-deposit": [
    {
      body: "계약금·잔금 각각의 결제 링크가 별도 주문으로 남는지 결제 화면에서 확인할 수 있습니다.",
      cta: "니오라 파트너몰 보기",
      href: "/neora",
      title: "분양몰 실제 화면",
    },
  ],
  "neora-shop-monthly": [
    {
      body: "관리비 알림과 운영 화면은 실제 서비스에서 확인할 수 있습니다.",
      cta: "니오라 파트너몰 보기",
      href: "/neora",
      title: "운영 화면",
    },
  ],
  "neora-shop-yearly": [
    {
      body: "연간 결제는 12개월 운영을 한 번에 정리하는 방식입니다. 실제 화면에서 확인하세요.",
      cta: "니오라 파트너몰 보기",
      href: "/neora",
      title: "운영 화면",
    },
  ],
  "prime-coding-lab-starter": [
    {
      body: "같은 제작 방식으로 만든 회사 홈페이지를 그대로 볼 수 있습니다.",
      cta: "프라임코딩랩 보기",
      href: "https://primecodinglab.com",
      title: "제작 사례",
    },
  ],
  "prime-coding-lab-business": [
    {
      body: "게시판·다국어·상담 연결이 붙은 사이트를 실제로 확인할 수 있습니다.",
      cta: "프라임코딩랩 보기",
      href: "https://primecodinglab.com",
      title: "제작 사례",
    },
  ],
  "prime-coding-lab-ai": [
    {
      body: "회원·예약·결제가 붙은 서비스의 실제 화면을 확인할 수 있습니다.",
      cta: "프라임코딩랩 보기",
      href: "https://primecodinglab.com",
      title: "제작 사례",
    },
  ],
  "franchise-network-mall": [
    {
      body: "본사·사업자 분양 구조는 상담 전에 실제 분양몰 화면으로 확인할 수 있습니다.",
      cta: "니오라 파트너몰 보기",
      href: "/neora",
      title: "분양몰 실제 화면",
    },
    {
      body: "수익형 사이트 4개가 실제로 어떻게 글을 발행하는지는 이 사이트에서 바로 볼 수 있습니다.",
      cta: "비자이토 뉴스 보기",
      href: "/news",
      title: "자동 발행 실제 화면",
    },
  ],
};

/** 상품별 공유 카드(OG) — scripts/make-store-og.py가 만든 정적 PNG. */
export const storeOgSlugs: readonly string[] = [
  "autodb-master",
  "autodb-coach",
  "autodb-funnel",
  "autodb-academy",
  "prime-coding-lab-starter",
  "prime-coding-lab-business",
  "prime-coding-lab-ai",
  "franchise-network-mall",
];

/** 이 상품의 공유 카드 경로. 전용 카드가 없으면 스토어 공통 카드를 쓴다. */
export function storeOgImage(slug: string) {
  return storeOgSlugs.includes(slug) ? `/brand/og/store-${slug}.png` : "/brand/og-store.png";
}


