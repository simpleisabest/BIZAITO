/**
 * 해외 AI·업무툴 한국어 큐레이션 (2026-12-17 대표님 지시).
 *
 * - `/store`에 별도 섹션으로 진열하고, 카드를 누르면 `/store/[slug]` 한국어 상세 페이지가 열린다.
 * - 상세 페이지는 와디즈형(강한 첫 문장 → 문제 공감 → 기능·사용 흐름 → 추천 대상 → 가격은 맨 마지막 → 공식 링크 CTA).
 *
 * 원칙 (지키지 않으면 상품을 넣지 않는다)
 * 1. **링크는 실제 발급된 제휴 링크만** 쓴다. 승인 전 네트워크의 링크를 만들어 넣지 않는다.
 * 2. 가격·무료 체험·환불은 **공식 사이트에서 확인한 값만** 적는다. 확인일을 함께 남긴다(`verifiedAt`).
 * 3. 수익·매출 보장 문구는 쓰지 않는다. 판매자 주장(예: "월 $20K")은 인용하지 않는다.
 * 4. 경쟁사 실명 비교·비방은 쓰지 않는다.
 * 5. 제휴 고지(`AFFILIATE_DISCLOSURE`)를 상세 페이지 CTA 옆에 항상 함께 보여 준다.
 *
 * 링크 출처: `work/affiliate-links.md`, `work/affiliate-catalog.json`
 *  - Systeme.io  : `?sa=sa022529705300d9c4fe068fc4de4a4562c384b279`
 *  - Gumroad     : `?a=497731939`
 */

export type CuratedFact = { label: string; value: string };
export type CuratedPain = { title: string; body: string };
export type CuratedStep = { title: string; body: string };
export type CuratedPriceRow = { plan: string; price: string; note: string };

export type CuratedTool = {
  /** `/store/[slug]` 주소. 스토어 다른 상품 slug와 겹치면 안 된다. */
  slug: string;
  name: string;
  /** 카드에서만 짧게 쓸 이름(없으면 name). 상세 페이지 제목은 name을 쓴다. */
  cardName?: string;
  nameEn: string;
  /** 카드 모노그램(2~3자) */
  monogram: string;
  /** 한 줄 분류 */
  tag: string;
  /** 만든 나라(표기용) */
  country: string;
  /** 상세 첫 문장(후킹) */
  hook: string;
  /** 후킹을 받쳐 주는 두 문장 이내 설명 */
  hookSub: string;
  /** 카드 요약(2줄) */
  cardSummary: string;
  /** 카드 가격 표기 */
  priceLabel: string;
  /** 이 도구를 고른 이유(큐레이션 근거) */
  whyPicked: string;
  /** 카드·상세 상단 3개 칩 */
  highlights: readonly string[];
  /** 상세 상단 핵심 사실 3개 */
  facts: readonly CuratedFact[];
  pains: readonly CuratedPain[];
  features: readonly { title: string; body: string }[];
  flow: readonly CuratedStep[];
  audience: { forWhom: readonly string[]; notForWhom: readonly string[] };
  pricing: { rows: readonly CuratedPriceRow[]; notes: readonly string[] };
  faqs: readonly { question: string; answer: string }[];
  /** 실제 발급된 제휴 링크(추적 파라미터 포함) */
  affiliateUrl: string;
  /** 구조화 데이터용 시작 가격(달러). 고정 가격이 없으면 비운다. */
  offerPriceUsd?: number;
  /** 공식 사이트 도메인(표기용) */
  officialHost: string;
  /** 가격·조건을 마지막으로 확인한 날 */
  verifiedAt: string;
  /** CTA 버튼 문구 */
  ctaLabel: string;
  accent: string;
  publishedAt: string;
  /** 인기순 정렬 기준(0~100, 사람이 정한 큐레이션 점수). 판매량이 아니다. */
  popularity: number;
};

export const curatedTools: readonly CuratedTool[] = [
  {
    slug: "systeme-io",
    name: "시스템이오",
    nameEn: "SYSTEME.IO",
    monogram: "SY",
    tag: "올인원 업무 자동화",
    country: "프랑스",
    hook: "랜딩·이메일·강의·결제를, 한 계정에 담았습니다.",
    hookSub:
      "따로 가입하던 다섯 개 도구를 하나로 줄인 올인원 퍼널입니다. 무료 플랜은 카드 등록 없이 계속 쓸 수 있고, 이메일 발송은 모든 플랜에서 무제한입니다.",
    cardSummary: "퍼널·이메일·강의·예약·제휴 프로그램까지 한 계정. 무료 플랜은 카드 없이.",
    priceLabel: "무료 플랜 · 유료 월 $17부터",
    whyPicked:
      "랜딩·메일·강의를 각각 월 몇만 원씩 내던 구조를 한 계정으로 줄이는 데 가장 현실적인 가격이었습니다. 무료 플랜만으로도 신청 폼과 자동 메일 한 줄은 실제로 돌릴 수 있습니다.",
    highlights: ["무료 플랜 카드 없음", "이메일 무제한", "거래 수수료 0%"],
    facts: [
      { label: "무료 플랜", value: "연락처 2,000명" },
      { label: "거래 수수료", value: "0% (모든 플랜)" },
      { label: "결제 연동", value: "Stripe · PayPal" },
    ],
    pains: [
      {
        title: "도구값이 다섯 개",
        body: "랜딩은 A, 메일은 B, 강의는 C. 결제일과 로그인이 제각각이라 하나만 해지해도 흐름이 끊깁니다.",
      },
      {
        title: "결제 다음이 손",
        body: "수강생이 결제하면 메일을 따로 보내고, 쿠폰을 만들고, 다시 링크를 복사해 보내야 합니다.",
      },
      {
        title: "끊긴 지점이 안 보임",
        body: "광고는 켰는데 신청서까지 왔는지, 결제까지 갔는지 한 화면에서 보이지 않습니다.",
      },
    ],
    features: [
      {
        title: "퍼널·웹사이트",
        body: "템플릿을 골라 제목·가격·버튼 문구만 바꾸면 랜딩과 주문 폼이 완성됩니다. 커스텀 도메인은 무료 플랜에서 1개까지 연결됩니다.",
      },
      {
        title: "이메일·자동화",
        body: "모든 플랜에서 이메일 발송이 무제한입니다. 무료는 자동화 규칙 1개·이메일 캠페인 1개, 유료는 플랜에 따라 한도가 늘어납니다.",
      },
      {
        title: "강의·커뮤니티·예약",
        body: "온라인 코스, 수강생 관리, 예약 캘린더를 같은 계정에서 만듭니다. 무료는 코스 1개·수강생 500명까지입니다.",
      },
      {
        title: "내 제휴 프로그램",
        body: "내 상품을 소개한 사람에게 수수료를 주는 프로그램을 직접 운영할 수 있습니다. 무료 플랜에도 1개가 포함됩니다.",
      },
    ],
    flow: [
      { title: "무료로 시작", body: "카드 등록 없이 가입합니다. 결제 정보는 유료 플랜으로 올릴 때만 필요합니다." },
      { title: "랜딩 만들기", body: "템플릿을 고르고 제목·가격·버튼 문구를 내 상품에 맞게 바꿉니다." },
      { title: "폼과 메일 연결", body: "신청 폼을 만들고, 신청 직후 자동으로 나가는 메일을 붙입니다." },
      { title: "결제·도메인 연결", body: "Stripe 또는 PayPal을 연결하고, 산 도메인을 붙여 페이지를 엽니다." },
    ],
    audience: {
      forWhom: [
        "전자책·강의·컨설팅을 팔고 싶은 1인 사업자",
        "랜딩·메일·코스를 각각 결제하다 지친 분",
        "해외 카드 결제(Stripe·PayPal)로 받아도 괜찮은 분",
      ],
      notForWhom: [
        "국내 카드 결제(PG)만 써야 하는 경우 — 공식 연동 목록에 토스페이먼츠·카카오페이는 없습니다",
        "한국어 화면이 반드시 필요한 경우 — 화면과 약관이 영어 기준입니다",
        "카카오 알림톡처럼 국내 메시징 발송이 필요한 경우",
      ],
    },
    pricing: {
      rows: [
        { plan: "Free", price: "$0", note: "연락처 2,000 · 퍼널 3 · 코스 1 · 도메인 1 · 자동화 1" },
        { plan: "Startup", price: "월 $17", note: "연락처 5,000 · 퍼널 10 · 코스 5" },
        { plan: "Webinar", price: "월 $47", note: "연락처 10,000 · 퍼널 50 · 코스 20 · 에버그린 웨비나" },
        { plan: "Unlimited", price: "월 $97", note: "연락처·퍼널·코스·자동화 규칙 무제한" },
      ],
      notes: [
        "가격은 2026-12-17 공식 가격 페이지(systeme.io/pricing, 2026년 4월 갱신) 기준이며 달러(USD) 결제입니다. 월간·연간 결제 선택에 따라 화면 표시가 달라질 수 있습니다.",
        "모든 플랜에 이메일 무제한 발송·거래 수수료 0%·서브계정 무제한이 포함됩니다.",
        "해지하면 다음 결제일까지 그 플랜이 유지되고, 이후 무료 플랜으로 돌아갑니다.",
      ],
    },
    faqs: [
      {
        question: "무료로 어디까지 되나요?",
        answer:
          "연락처 2,000명, 퍼널 3개, 블로그 1개, 코스 1개, 커스텀 도메인 1개, 제휴 프로그램 1개까지입니다. 이메일 발송은 무제한이고, 자동화 규칙과 이메일 캠페인은 각각 1개로 제한됩니다.",
      },
      {
        question: "한국 카드로 결제할 수 있나요?",
        answer:
          "구독료는 달러 카드 결제입니다. 내 고객의 결제를 받는 연동은 Stripe·PayPal·Apple Pay 등이 공식 목록에 있고, 토스페이먼츠·카카오페이 같은 국내 결제사는 목록에 없습니다.",
      },
      {
        question: "영어를 잘 못해도 쓸 수 있나요?",
        answer:
          "화면과 템플릿이 영어 기준입니다. 브라우저 번역으로 뜻을 따라갈 수는 있지만, 결제·약관은 영어 원문이 기준입니다.",
      },
      {
        question: "해지하면 만든 페이지는 어떻게 되나요?",
        answer:
          "다음 결제일까지 그 플랜이 유지되고, 이후 무료 플랜으로 돌아갑니다. 무료 한도를 넘는 퍼널·코스는 정리가 필요합니다.",
      },
    ],
    affiliateUrl: "https://systeme.io/?sa=sa022529705300d9c4fe068fc4de4a4562c384b279",
    offerPriceUsd: 0,
    officialHost: "systeme.io",
    verifiedAt: "2026-12-17",
    ctaLabel: "시스템이오 무료로 시작하기",
    accent: "from-[#2563eb] to-[#1e3a8a]",
    publishedAt: "2026-12-17",
    popularity: 92,
  },
  {
    slug: "gumroad",
    name: "검로드",
    nameEn: "GUMROAD",
    monogram: "GR",
    tag: "디지털 상품 판매",
    country: "미국",
    hook: "전자책 하나 올리면, 결제·다운로드·세금까지 알아서.",
    hookSub:
      "내 파일을 올리면 판매 페이지가 열리고, 해외 카드 결제와 판매세를 검로드가 판매자 대신 처리합니다. 월 이용료는 없고, 팔렸을 때만 수수료를 냅니다.",
    cardSummary: "전자책·템플릿·강의를 올려 세계에 판매. 판매세는 검로드가 대신 처리.",
    priceLabel: "월 이용료 0원 · 판매 시 10% + $0.50",
    whyPicked:
      "전자책·템플릿을 만드는 사람이 가장 적은 비용으로 해외 판매를 시작할 수 있는 경로입니다. 먼저 팔리지 않으면 나가는 돈이 없습니다.",
    highlights: ["월 이용료 0원", "판매세 대행", "실물 상품 미지원"],
    facts: [
      { label: "직접 판매", value: "10% + $0.50" },
      { label: "Discover 판매", value: "30%" },
      { label: "판매세", value: "검로드 대행" },
    ],
    pains: [
      {
        title: "파일은 만들었는데 판매가 막막",
        body: "결제 페이지, 환불 규정, 해외 세금까지 혼자 처리하려면 손이 너무 많이 갑니다.",
      },
      {
        title: "링크가 돌아다닐까 걱정",
        body: "메일로 보낸 파일이 재배포되면 막을 방법이 없습니다.",
      },
      {
        title: "해외 고객 결제",
        body: "달러로 팔고 싶은데, 어떤 통화로 어떻게 받을지부터 정리가 안 됩니다.",
      },
    ],
    features: [
      {
        title: "판매 페이지",
        body: "가격·커버·설명만 넣으면 판매 링크가 생깁니다. 월 이용료는 없습니다.",
      },
      {
        title: "판매세 대행",
        body: "2025년 1월 1일부터 검로드가 판매자 대신 전 세계 판매세를 수집·납부합니다(공식 안내 기준).",
      },
      {
        title: "구매자 라이브러리",
        body: "구매자는 자기 계정에서 파일을 다시 받고, 판매자는 새 버전을 그 자리에서 배포합니다.",
      },
      {
        title: "내 제휴 프로그램",
        body: "내 상품을 소개한 사람에게 수수료를 주는 설정을 직접 켤 수 있습니다.",
      },
    ],
    flow: [
      { title: "가입·상품 올리기", body: "파일을 올리고 가격을 정합니다. 실물 상품은 지원하지 않습니다." },
      { title: "판매 페이지 다듬기", body: "커버 이미지와 설명, 태그를 채워 링크를 완성합니다." },
      { title: "정산 설정", body: "Payouts에서 계좌나 PayPal을 연결합니다. 국가별 지원 여부를 먼저 확인하세요." },
      { title: "링크 공유", body: "블로그·뉴스레터·SNS에 판매 링크를 붙입니다." },
    ],
    audience: {
      forWhom: [
        "전자책·노션 템플릿·강의를 만드는 1인 창작자",
        "해외 독자에게도 팔고 싶은 분",
        "결제·세금 처리를 직접 하고 싶지 않은 분",
      ],
      notForWhom: [
        "실물 상품을 팔려는 경우 — 공식적으로 실물 상품은 지원하지 않습니다",
        "수수료 0%를 기대하는 경우",
        "국내 세금계산서 발행이 필요한 경우",
      ],
    },
    pricing: {
      rows: [
        { plan: "직접 링크·내 프로필 판매", price: "10% + $0.50 / 건", note: "내가 데려온 고객" },
        { plan: "Discover 마켓 판매", price: "30% / 건", note: "검로드 마켓에서 새 고객이 발견해 산 경우" },
        { plan: "월 이용료", price: "$0", note: "판매 전까지 나가는 비용 없음" },
      ],
      notes: [
        "수수료는 2026-12-17 공식 가격 페이지(gumroad.com/pricing) 기준입니다.",
        "실물 상품은 지원하지 않습니다. 디지털 상품·전자책·강의·멤버십 중심입니다.",
        "정산 계좌와 국가별 지원 여부는 가입 후 Payouts 화면에서 확인하세요. 첫 판매 전에는 비용이 없습니다.",
      ],
    },
    faqs: [
      {
        question: "한국에서도 판매할 수 있나요?",
        answer:
          "계정은 만들 수 있지만 정산(Payouts) 가능 국가와 수단은 계정 설정에서 확인해야 합니다. 상품을 올리기 전에 Payouts 화면에서 대한민국 정산이 가능한지 먼저 확인하세요.",
      },
      {
        question: "세금은 어떻게 되나요?",
        answer:
          "2025년 1월 1일부터 판매세(VAT·GST 등)는 검로드가 판매자를 대신해 수집·납부합니다. 소득세 신고는 판매자 본인 몫입니다.",
      },
      {
        question: "환불은 어떻게 처리되나요?",
        answer:
          "구매자 환불은 판매자가 정한 정책과 검로드 정책을 따릅니다. 디지털 상품은 환불하지 않는 조건으로 두는 판매자가 많으니, 상품 페이지에 조건을 먼저 적어 두세요.",
      },
      {
        question: "Discover는 무엇인가요?",
        answer:
          "검로드 마켓에서 새 고객이 내 상품을 발견해 사는 경로입니다. 이 경로로 팔리면 수수료가 30%입니다.",
      },
    ],
    affiliateUrl: "https://gumroad.com/start?a=497731939",
    officialHost: "gumroad.com",
    verifiedAt: "2026-12-17",
    ctaLabel: "검로드에서 판매 시작하기",
    accent: "from-[#111827] to-[#374151]",
    publishedAt: "2026-12-17",
    popularity: 88,
  },
  {
    slug: "untools-vault",
    name: "언툴스 볼트",
    nameEn: "UNTOOLS VAULT",
    monogram: "UT",
    tag: "사고·기획 템플릿",
    country: "네덜란드",
    hook: "회의가 길어질 때, 꺼내 쓰는 사고 도구.",
    hookSub:
      "문제를 정의하고, 선택지를 비교하고, 결정을 굳히는 프레임을 PDF·Notion·Miro 템플릿으로 모았습니다. 1회 결제로 평생 쓰고, 매달 새 자료가 더해집니다.",
    cardSummary: "아이젠하워 매트릭스부터 사전 부검까지. PDF·Notion·Miro 템플릿 평생 소장.",
    priceLabel: "$99 평생 (1회)",
    whyPicked:
      "회의와 기획에 바로 쓰는 템플릿을 한 번 결제로 평생 쓰는 구성이라, 매달 구독료가 나가지 않습니다. 도구를 새로 배우는 부담도 적습니다.",
    highlights: ["평생 이용 $99", "PDF·Notion·Miro", "매달 자료 추가"],
    facts: [
      { label: "가격", value: "$99 1회" },
      { label: "형식", value: "PDF · Notion · Miro" },
      { label: "업데이트", value: "매달 추가" },
    ],
    pains: [
      { title: "회의는 길고 결론은 다음으로", body: "안건은 많은데 무엇을 정했는지 남지 않습니다." },
      { title: "우선순위를 감으로", body: "급한 일과 중요한 일이 섞여, 매번 그때그때 고릅니다." },
      { title: "아는 프레임워크를 못 씀", body: "이론은 아는데 회의 자리에서 꺼내 쓸 양식이 없습니다." },
    ],
    features: [
      {
        title: "바로 쓰는 템플릿",
        body: "아이젠하워 매트릭스(우선순위), 의사결정 매트릭스(선택지 비교), 2차 사고(장기 결과), 추론의 사다리(성급한 결론 피하기), 갈등 해결 다이어그램, 연결 원(복잡한 시스템 이해) 등.",
      },
      {
        title: "심화 가이드",
        body: "사전 부검(Pre-mortem), 극성 매핑, 시스템 사고, AI 협업 툴킷, 인지 편향 등 — 매달 새 글이 더해집니다.",
      },
      {
        title: "세 가지 형식",
        body: "같은 템플릿을 PDF(인쇄·공유), Notion(복제), Miro(보드)로 골라 씁니다.",
      },
    ],
    flow: [
      { title: "구매", body: "상품 페이지에서 결제합니다. 파일은 구매 계정의 검로드 라이브러리에 들어옵니다." },
      { title: "라이브러리 열기", body: "구매한 계정으로 검로드 라이브러리를 엽니다." },
      { title: "복제·인쇄", body: "Notion·Miro에 복제하거나 PDF로 인쇄해 회의에 가져갑니다." },
      { title: "회의에 적용", body: "안건 하나를 골라 그 자리에서 표를 채웁니다." },
    ],
    audience: {
      forWhom: [
        "기획·전략 업무를 맡고 있는 실무자",
        "컨설턴트·코치처럼 매번 구조를 잡아야 하는 분",
        "팀 회의에서 결정을 남기고 싶은 리드",
      ],
      notForWhom: [
        "한국어로 번역된 자료만 필요한 경우 — 자료는 영어입니다",
        "완성된 보고서 서식만 필요한 경우",
      ],
    },
    pricing: {
      rows: [
        {
          plan: "Untools Vault 평생 이용",
          price: "$99 (1회)",
          note: "모든 템플릿 + 매달 추가되는 심화 가이드",
        },
      ],
      notes: [
        "가격은 2026-12-17 공식 상품 페이지(untools.gumroad.com/l/vault-lifetime) 기준입니다.",
        "자료와 설명은 영어로 되어 있습니다. 템플릿은 표·도식 중심이라 언어 부담이 적습니다.",
        "환불 조건은 상품 페이지의 판매자 안내를 따릅니다.",
      ],
    },
    faqs: [
      {
        question: "영어를 몰라도 쓸 수 있나요?",
        answer:
          "템플릿은 표와 도식 중심이라 바로 채워 쓸 수 있습니다. 다만 각 도구를 설명하는 가이드는 영어입니다.",
      },
      {
        question: "업데이트는 계속 받나요?",
        answer:
          "평생 이용(lifetime) 상품으로, 이후 추가되는 자료가 포함된다고 공식 페이지에 적혀 있습니다.",
      },
      {
        question: "Notion·Miro가 없어도 되나요?",
        answer: "PDF 템플릿이 포함되어 있어 인쇄해서 쓸 수 있습니다.",
      },
      {
        question: "환불되나요?",
        answer:
          "공식 상품 페이지에서 환불 조건을 별도로 확인하지 못했습니다. 결제 전에 판매자에게 문의하시길 권합니다.",
      },
    ],
    affiliateUrl: "https://untools.gumroad.com/l/vault-lifetime?a=497731939",
    offerPriceUsd: 99,
    officialHost: "untools.gumroad.com",
    verifiedAt: "2026-12-17",
    ctaLabel: "언툴스 볼트 보러 가기",
    accent: "from-[#0f766e] to-[#134e4a]",
    publishedAt: "2026-12-17",
    popularity: 80,
  },
  {
    slug: "solopreneur-operating-system",
    name: "솔로프러너 오퍼레이팅 시스템",
    cardName: "솔로프러너 OS",
    nameEn: "SOLOPRENEUR OS",
    monogram: "SOS",
    tag: "1인 사업 운영 시스템",
    country: "미국",
    hook: "프로젝트가 셋으로 늘어도, 흔들리지 않는 운영판.",
    hookSub:
      "상담·견적·계약·납품·정산을 Notion 한 화면에 모은 시스템입니다. 웹디자인 프리랜서가 자기 사업을 굴리려고 만든 틀을 그대로 받습니다.",
    cardSummary: "클라이언트·프로젝트·인보이스·납품 문서를 Notion 한 곳에 모읍니다.",
    priceLabel: "$149.99 (1회)",
    whyPicked:
      "1인 제작자가 실제로 쓰던 운영판을 그대로 옮긴 자료라, 백지에서 만드는 것보다 빠르게 내 업무에 맞출 수 있습니다. 1회 결제로 이후 업데이트가 포함됩니다.",
    highlights: ["$149.99 1회", "Notion · Figma", "평생 업데이트"],
    facts: [
      { label: "가격", value: "$149.99 1회" },
      { label: "도구", value: "Notion · Figma" },
      { label: "업데이트", value: "평생 포함" },
    ],
    pains: [
      { title: "문서가 각자 다른 곳에", body: "상담 메일, 견적서, 인보이스가 서로 다른 창에 흩어져 있습니다." },
      { title: "일정이 머릿속에만", body: "프로젝트가 두 개만 겹쳐도 납기와 후속 연락을 놓칩니다." },
      { title: "납품 후가 흐지부지", body: "정산·피드백·다음 제안으로 이어지지 않고 끝납니다." },
    ],
    features: [
      {
        title: "클라이언트 기록",
        body: "상담부터 계약·납품까지 한 고객 기준으로 쌓입니다(Client CRM · Client Portal).",
      },
      {
        title: "프로젝트·할 일",
        body: "프로젝트별 일정과 할 일을 한 보드에서 관리합니다(Project & Task Manager).",
      },
      {
        title: "정산·인보이스",
        body: "견적과 인보이스, 입금 여부를 같은 표에서 추적합니다(Finances & Invoice Tracker).",
      },
      {
        title: "문서 템플릿",
        body: "제안서·인보이스·이메일·웹사이트 전략 덱·클라이언트 피드백 가이드·QA 문서·AI 프롬프트 템플릿이 함께 옵니다.",
      },
    ],
    flow: [
      { title: "구매", body: "상품 페이지에서 결제합니다. 자료는 검로드 라이브러리에 들어옵니다." },
      { title: "Notion에 복제", body: "템플릿을 내 워크스페이스로 복제합니다. Figma 자료는 전략 덱·시안 정리에 씁니다." },
      { title: "고객·프로젝트 등록", body: "진행 중인 고객과 프로젝트를 옮겨 적습니다." },
      { title: "견적·납품·정산", body: "템플릿으로 견적과 인보이스를 내고, 납품 후 정산을 기록합니다." },
    ],
    audience: {
      forWhom: [
        "웹·앱 제작을 혼자 하는 프리랜서",
        "1인 에이전시로 프로젝트를 여러 개 돌리는 분",
        "견적·계약 문서를 매번 새로 만드는 분",
      ],
      notForWhom: [
        "한국 전자세금계산서·부가세 신고 자동화를 기대하는 경우 — 별도 프로그램이 필요합니다",
        "Notion과 Figma를 처음 여는 경우",
      ],
    },
    pricing: {
      rows: [
        {
          plan: "운영 시스템 전체",
          price: "$149.99 (1회)",
          note: "Notion 템플릿 + Figma 자료 + 문서 템플릿, 이후 업데이트 포함",
        },
      ],
      notes: [
        "가격은 2026-12-17 공식 상품 페이지(byhuy.gumroad.com/l/freelancedashboard) 기준입니다.",
        "공식 안내에 따라 디지털 상품은 환불이 되지 않습니다.",
        "개인 사용 전용(Personal Use Only)이며, 이후 업데이트는 검로드 라이브러리로 받습니다.",
      ],
    },
    faqs: [
      {
        question: "한국 세금계산서도 발행되나요?",
        answer:
          "인보이스와 입금을 기록하는 표이지, 국내 전자세금계산서 발행 도구가 아닙니다. 세금 신고는 별도 프로그램이 필요합니다.",
      },
      {
        question: "환불되나요?",
        answer: "공식 페이지에 디지털 상품 특성상 환불이 되지 않는다고 안내되어 있습니다.",
      },
      {
        question: "Figma가 꼭 필요한가요?",
        answer: "Figma는 전략 덱과 시안 정리용입니다. 핵심 운영은 Notion에서 돌아갑니다.",
      },
      {
        question: "영어인가요?",
        answer:
          "문서와 안내가 영어입니다. 제안서·인보이스 문구도 영어 고객 기준으로 쓰여 있어, 국내 고객용 문구는 직접 고쳐 써야 합니다.",
      },
    ],
    affiliateUrl: "https://byhuy.gumroad.com/l/freelancedashboard?a=497731939",
    offerPriceUsd: 149.99,
    officialHost: "byhuy.gumroad.com",
    verifiedAt: "2026-12-17",
    ctaLabel: "솔로프러너 OS 보러 가기",
    accent: "from-[#b45309] to-[#7c2d12]",
    publishedAt: "2026-12-17",
    popularity: 74,
  },
] as const;

export const curatedToolSlugs = curatedTools.map((tool) => tool.slug);

export function findCuratedTool(slug: string): CuratedTool | undefined {
  return curatedTools.find((tool) => tool.slug === slug);
}

/** 섹션 제목·소개 — 화면과 상세 페이지가 같은 문장을 쓴다. */
export const curatedSectionCopy = {
  eyebrow: "한국어 큐레이션 · 해외 도구",
  title: "해외에서 먼저 쓰는 AI·업무툴, 한국어로 먼저 읽고 고르세요",
  description:
    "가입 전에 무엇을 하는 도구인지, 무료로 어디까지 되는지, 실제 가격이 얼마인지 한국어로 정리했습니다. 결제와 이용은 각 공식 사이트에서 이뤄집니다.",
  note: "가격·조건은 각 공식 사이트에서 확인한 값입니다(2026-12-17). 링크를 통해 가입·구매가 이뤄지면 비자이토가 제휴 수수료를 받습니다.",
  cardCta: "한국어 안내 읽기",
} as const;
