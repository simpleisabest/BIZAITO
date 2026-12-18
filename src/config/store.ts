/**
 * BIZAITO 스토어 상품 정본.
 *
 * 가격은 대표님 확정 사항(2026-12-05)이다. VAT 포함 금액이며, 결제 금액은
 * 항상 이 파일(서버 코드)에서 계산한다. 클라이언트가 보낸 금액은 신뢰하지 않는다.
 *
 * 상품을 추가·수정할 때는
 * 1) sku·slug 중복 확인
 * 2) priceKrw 확정값 반영 (0원 또는 9,900원 이상)
 * 3) category 지정 — /store 카테고리 섹션은 이 값으로 자동 진열된다
 * 4) 상세 6블록(summary·toc·preview·audience·includes·refundPolicy) 채우기
 * 를 지킨다.
 */

import type { StoreCategoryId } from "./store-categories";

export type StoreProductKind = "ebook" | "coaching" | "service" | "academy";

/**
 * 사전 캐싱용 다국어 문안(30개 언어 확장 대비).
 *
 * 조회 시 번역 API를 부르지 않고, 언어 코드 키로 꺼내 쓴다(런타임 비용 0원).
 * 값이 없는 언어는 한국어(title·shortTitle·subtitle·summary)로 폴백한다.
 */
export type StoreTranslation = {
  title: string;
  summary: string;
};

export type StorePreviewImage = {
  src: string;
  alt: string;
  caption: string;
};

export type StoreTocGroup = {
  label: string;
  items: string[];
};

export type StoreRefundPolicy = {
  headline: string;
  lines: string[];
};

export type StoreProduct = {
  sku: string;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  kind: StoreProductKind;
  /** /store 진열 카테고리. (src/config/store-categories.ts) */
  category: StoreCategoryId;
  badge: string;
  highlight: boolean;
  /** VAT 포함 총액(원). */
  priceKrw: number;
  summary: string;
  includes: string[];
  /** 전달 방식 한 줄. */
  delivery: string;
  /** 결제 후 실제로 일어나는 일. */
  fulfillment: string;
  /** 전자책 파일. 없는 상품은 undefined. */
  filePath?: string;
  /** 전자책 파일 이름(다운로드 응답 헤더용). */
  fileName?: string;
  toc: StoreTocGroup[];
  preview: StorePreviewImage[];
  audience: { forWhom: string[]; notForWhom: string[] };
  refundPolicy: StoreRefundPolicy;
  purchaseNote: string;
  consultationRecommended: boolean;
  /**
   * 최신순 정렬 기준(YYYY-MM-DD). 카탈로그에 마지막으로 반영한 날짜다.
   * 확인된 값이 없으면 스토어 개시일(2026-12-05)을 쓴다.
   */
  publishedAt: string;
  /** 인기순 정렬 기준(0~100, 사람이 정한 큐레이션 점수). */
  popularity: number;
  /**
   * 이 상품의 제휴 마케팅 요율(0 = 미사용). 결제 완료·다운로드 완료 화면에서
   * '추천 링크 복사하고 N% 수익 받기' 버튼을 띄우는 기준이다.
   */
  affiliateRate?: number;
  /**
   * 정가(원, VAT 포함). 할인 판매할 때만 채운다. 화면에서는 `priceKrw` 위에
   * 취소선으로만 표시되고, 결제 금액은 항상 `priceKrw` 다.
   */
  listPriceKrw?: number;
  /** 할인 배지 문구. 예: "2개월 무료 할인 (10개월치만 결제)" */
  discountLabel?: string;
  /** 미리 캐싱된 다국어 문안. 없으면 한국어로 폴백한다. */
  translations?: Record<string, StoreTranslation>;
  /**
   * 진열에서 숨김(2026-12-10 대표님 지시).
   * 상세·결제 링크는 그대로 살아 있어 기존 고객의 결제 링크가 깨지지 않는다.
   * 다시 진열하려면 이 줄만 지우면 된다.
   */
  hidden?: boolean;
};

const ebookRefund: StoreRefundPolicy = {
  headline: "다운로드 전에는 전액 환불, 다운로드 후에는 청약철회가 제한됩니다.",
  lines: [
    "결제 후 파일을 내려받기 전: 7일 이내 전액 환불",
    "파일을 내려받은 뒤: 「전자상거래법」 제17조 제2항에 따라 청약철회 제한 (결제 화면에서 사전 고지·동의)",
    "파일 오류·미수신: 재발송, 재발송이 불가하면 전액 환불",
    "접수: 주문번호와 결제 이메일로 문의, 영업일 3일 내 처리",
  ],
};

const serviceRefund: StoreRefundPolicy = {
  headline: "착수 전에는 전액 환불, 착수 후에는 진행분을 공제하고 환불합니다.",
  lines: [
    "일정 확정·자료 전달 전: 7일 이내 전액 환불",
    "작업 착수 후: 완료된 진행분(비율)을 공제한 금액 환불",
    "결과물 전달 완료 후: 오류·누락은 무상 수정, 단순 변심 환불은 제한",
    "접수: 주문번호와 결제 이메일로 문의, 영업일 3일 내 처리",
  ],
};

const academyRefund: StoreRefundPolicy = {
  headline: "개강 전에는 전액 환불, 개강 후에는 회차 기준으로 공제합니다.",
  lines: [
    "개강 전: 전액 환불",
    "개강 후: 진행한 회차를 공제한 금액 환불",
    "교재·템플릿을 내려받은 경우: 디지털 자료 가액 공제",
    "분납 계약 시: 계약서의 환불 조항이 우선 적용",
    "접수: 주문번호와 결제 이메일로 문의, 영업일 3일 내 처리",
  ],
};

const ebookPreview: StorePreviewImage[] = [
  {
    src: "/store/autodb-master/preview-cover.png",
    alt: "『오토디비 마스터』 표지",
    caption: "표지 · 2026 겨울판",
  },
  {
    src: "/store/autodb-master/preview-toc.png",
    alt: "『오토디비 마스터』 목차",
    caption: "목차 · 4부 20장",
  },
  {
    src: "/store/autodb-master/preview-page.png",
    alt: "『오토디비 마스터』 1부 1장 첫 페이지",
    caption: "본문 · 1부 1장",
  },
];

const ebookToc: StoreTocGroup[] = [
  {
    label: "1부 · 인스타 광고로 사람을 모으는 기술 (6장)",
    items: [
      "1장 광고를 켜기 전 30분 — 계정 구조 정리",
      "2장 픽셀·전환 추적·개인정보 동의",
      "3장 정밀 타깃팅 — 세 개의 오디언스 층",
      "4장 클릭을 사람으로 바꾸는 카피·설문 폼",
      "5장 하루 소액 테스트 운영법",
      "6장 심사·계정 정지 대응",
    ],
  },
  {
    label: "2부 · 이탈률 0%의 무인 DB 수집·분류 (5장)",
    items: [
      "7장 DB가 새는 다섯 개의 구멍",
      "8장 중앙 DB 설계 — 다섯 테이블과 상태 전이",
      "9장 구글 시트 자동 기록 (0원 구성)",
      "10장 합법적 수신 동의와 증빙 보관",
      "11장 자동 분류·점수·우선순위",
    ],
  },
  {
    label: "3부 · 카카오 채널에서 스토어까지, 무인 판매 (7장)",
    items: [
      "12장 판매 동선 전체 그림",
      "13장 카카오톡 채널 세팅 — 메뉴·자동응답",
      "14장 bizaito.com/store 무인 판매 세팅",
      "15장 알림톡·문자 — 단가와 템플릿",
      "16장 이메일 스텝 1·3·7·30·180일",
      "17장 Zapier 없이 비용 0원 연결",
      "18장 업셀 3단 사다리",
    ],
  },
  {
    label: "4부 · 실전 체크리스트와 자주 막히는 지점 (2장)",
    items: [
      "19장 런칭 전 체크리스트 42항",
      "20장 자주 막히는 오류 QnA",
      "부록 그대로 쓰는 문안 템플릿",
    ],
  },
];

const serviceNote = "전자상거래법상 용역 상품입니다. 착수 전에는 전액 환불되고, 착수 후에는 진행분을 공제하고 환불합니다.";

/**
 * 니오라 · 프라임 코딩 랩 · 프랜차이즈 패키지 공통 안내.
 * 대표님 지시(2026-12-08): 기본 수정 3회 포함, 3회 초과 추가 수정은 건당 제작비의 10% 별도 청구.
 */
const revisionPolicy =
  "기본 수정 3회 포함 (3회 초과 추가 수정 시 사이트 규모/제작비에 따라 건당 10% 별도 청구)";

export const storeProducts: readonly StoreProduct[] = [
  {
    sku: "AUTODB-2026-SET",
    slug: "autodb-master",
    title: "오토디비 마스터 — 전자책 세트",
    shortTitle: "오토디비 마스터 세트",
    subtitle: "광고는 켰는데 DB가 안 남는 1인 사업자를 위한 4부 20장",
    kind: "ebook",
    category: "ebook",
    badge: "추천 기본",
    highlight: true,
    priceKrw: 39000,
    summary:
      "인스타·메타 광고로 사람을 모으고, 중앙 DB에 남기고, 카카오 채널과 스토어로 결제·전달까지 자동으로 잇는 전 과정을 A4 60쪽으로 정리했습니다.",
    includes: [
      "전자책 PDF 60쪽 (4부 20장 · 표지·목차 포함)",
      "실전 세팅 키트: 런칭 전 체크리스트 42항",
      "그대로 쓰는 문안 템플릿(폼·카톡·문자·이메일)",
      "2026 겨울판 · 평생 소장, 같은 판 업데이트 무료",
    ],
    delivery: "결제 즉시 다운로드 (24시간 · 3회 서명 링크)",
    fulfillment:
      "결제가 확인되면 원본 PDF 다운로드 링크가 결제 완료 화면에 열립니다. 링크는 24시간 동안 3회까지 열리며, 만료되면 주문조회에서 다시 발급할 수 있습니다.",
    filePath: "assets/store/autodb-master-2026-12-05.pdf",
    fileName: "BIZAITO-오토디비-마스터-2026.pdf",
    toc: ebookToc,
    preview: ebookPreview,
    audience: {
      forWhom: [
        "광고를 직접 켜고 상담·결제까지 혼자 처리하는 1인 사업자",
        "문의는 오는데 연락처가 남지 않아 매번 처음부터 다시 시작하는 분",
        "카카오 채널은 있는데 결제·파일 전달이 수동으로 남아 있는 분",
      ],
      notForWhom: [
        "광고·DB·판매를 대행사에 전부 맡기고 결과만 받는 구조",
        "이미 월 광고비 500만 원 이상을 팀 단위로 운영하는 조직",
        "자동화 도구 설치만 원하고, 자기 상품·동선은 정하지 않은 경우",
      ],
    },
    refundPolicy: ebookRefund,
    purchaseNote:
      "비회원으로 구매할 수 있습니다. 결제 화면에서 청약철회 제한 고지에 동의해야 결제가 진행됩니다.",
    consultationRecommended: false,
    publishedAt: "2026-12-05",
    popularity: 96,
    affiliateRate: 0.2,
    translations: {
      en: {
        title: "AutoDB Master — Complete Ebook Set",
        summary:
          "A four-part, 20-chapter field guide for solo operators who run ads but lose the leads: gather people with Meta ads, keep them in one central database, then let your Kakao channel and store take payment and delivery automatically.",
      },
      ja: {
        title: "オートDBマスター — 電子書籍セット",
        summary:
          "広告は回しているのに見込み客が残らない個人事業主のための全4部20章。Meta広告で集客し、中央DBに残し、カカオチャンネルとストアで決済・配信まで自動化する手順をまとめました。",
      },
    },
  },
  {
    sku: "AUTODB-2026-COACH",
    slug: "autodb-coach",
    title: "오토디비 마스터 + 30분 1:1 진단",
    shortTitle: "전자책 + 30분 진단",
    subtitle: "책의 순서를 내 계정에 대입해 보는 30분 화면 점검",
    kind: "coaching",
    category: "ebook",
    badge: "진단 포함",
    highlight: false,
    priceKrw: 99000,
    summary:
      "전자책 세트에 30분 1:1 화면 점검을 더했습니다. 광고 계정·폼·DB·채널 중 어디가 끊겼는지 먼저 확인하고, 다음 2주에 할 일 두 개를 정합니다.",
    includes: [
      "오토디비 마스터 세트 전체 (PDF 60쪽 + 세팅 키트)",
      "30분 1:1 화면 점검 (줌 또는 카카오톡 영상통화)",
      "진단 메모 1장: 끊긴 구간 · 우선순위 · 다음 2주 할 일",
      "점검 후 7일 이내 1회 재질문(메일)",
    ],
    delivery: "다운로드 즉시 + 결제 후 1영업일 내 일정 안내",
    fulfillment:
      "결제 후 PDF를 바로 받고, 1영업일 안에 일정 예약 링크를 보내 드립니다. 점검은 30분이며, 준비물은 현재 광고 계정·폼·채널 화면입니다.",
    filePath: "assets/store/autodb-master-2026-12-05.pdf",
    fileName: "BIZAITO-오토디비-마스터-2026.pdf",
    toc: ebookToc,
    preview: ebookPreview,
    audience: {
      forWhom: [
        "책은 읽었는데 내 계정에 어디부터 적용할지 모르겠는 분",
        "광고·DB·판매 중 어디가 끊겼는지 30분 안에 확인하고 싶은 분",
        "혼자 판단하기 전에 한 번 점검받고 싶은 1인 사업자",
      ],
      notForWhom: [
        "세팅을 대신 해 주는 대행이 필요한 경우(퍼널 세팅 상품 이용)",
        "30분 안에 계정 전체를 새로 구축해야 하는 경우",
      ],
    },
    refundPolicy: ebookRefund,
    purchaseNote:
      "진단 일정은 결제 순서대로 안내합니다. 일정 확정 전에는 전액 환불됩니다.",
    consultationRecommended: false,
    publishedAt: "2026-12-05",
    popularity: 78,
    affiliateRate: 0.15,
    translations: {
      en: {
        title: "AutoDB Master + 30-minute 1:1 review",
        summary:
          "The ebook set plus a 30-minute screen review: find where your ad account, form, database and channel break, and leave with two tasks for the next two weeks.",
      },
      ja: {
        title: "オートDBマスター＋30分1対1診断",
        summary:
          "電子書籍セットに30分の画面診断を追加。広告アカウント・フォーム・DB・チャンネルのどこが途切れているかを確認し、次の2週間の課題を2つに絞ります。",
      },
    },
  },
  {
    sku: "AUTODB-2026-FUNNEL",
    slug: "autodb-funnel",
    title: "퍼널 페이지 + DB 수집·자동 발송 세팅 대행",
    shortTitle: "퍼널·DB 세팅 대행",
    subtitle: "랜딩·폼·DB·문자까지, 결제와 전달이 자동으로 도는 동선 한 벌",
    kind: "service",
    category: "automation",
    badge: "세팅 대행",
    highlight: false,
    priceKrw: 600000,
    summary:
      "맞춤 퍼널 페이지 1종을 제작하고, 폼에서 들어온 잠재고객을 중앙 DB에 쌓아 1·3·7일 자동 발송까지 연결합니다. 결제는 스토어에서, 수행은 상담 일정으로 진행합니다.",
    includes: [
      "맞춤 퍼널·랜딩 페이지 1종 제작 (모바일 우선)",
      "리드 폼 + 중앙 DB(구글 시트 또는 디비톡) 연동",
      "카카오 채널 안내 동선 · 자동응답 문안 3종",
      "문자·이메일 스텝 3종 (1·3·7일)",
      "착수 후 2주 운영 지원 · 오류 수정",
    ],
    delivery: "결제 후 1영업일 내 상담 일정 안내 · 작업 7~10영업일",
    fulfillment:
      "결제 후 1영업일 안에 착수 상담 일정을 안내합니다. 상담에서 상품·타깃·문안을 확정한 뒤 7~10영업일 안에 세팅을 전달하고, 2주 동안 운영을 지원합니다.",
    toc: [
      {
        label: "진행 순서",
        items: [
          "1. 결제 · 착수 상담 일정 안내 (1영업일)",
          "2. 상품·타깃·문안 확정 (30~60분)",
          "3. 퍼널 페이지·폼 제작 및 검수",
          "4. DB 연동 · 자동 발송 3종 세팅",
          "5. 전달 · 2주 운영 지원",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "책의 구조를 알지만 직접 만들 시간이 없는 1인 사업자",
        "광고를 켜기 전에 랜딩·폼·DB·발송을 한 번에 갖추고 싶은 분",
        "상담·결제 동선을 카카오 채널과 스토어로 정리하고 싶은 분",
      ],
      notForWhom: [
        "이미 퍼널과 DB가 완성되어 문안만 다듬으면 되는 경우",
        "광고 운영 자체를 대행받아야 하는 경우(별도 상담)",
      ],
    },
    refundPolicy: serviceRefund,
    purchaseNote:
      "고가 상품은 상담 후 계약·분납도 가능합니다. 결제 전에 카카오톡 상담을 권합니다.",
    consultationRecommended: true,
    publishedAt: "2026-12-05",
    popularity: 64,
    affiliateRate: 0.2,
    translations: {
      en: {
        title: "Funnel page + lead capture and auto-send setup",
        summary:
          "We build one custom funnel page, connect the form to a central database, and set up day 1/3/7 messages so payment and delivery run on their own.",
      },
      ja: {
        title: "ファネルページ＋リード獲得・自動配信の構築代行",
        summary:
          "専用ファネルページを1本制作し、フォームから入った見込み客を中央DBに貯めて1・3・7日の自動配信までつなぎます。",
      },
    },
  },
  {
    sku: "AUTODB-2026-ACADEMY",
    slug: "autodb-academy",
    title: "1인 자동화 창업반",
    shortTitle: "1인 자동화 창업반",
    subtitle: "4주 동안 내 상품으로 광고·DB·판매 동선을 직접 완성하는 과정",
    kind: "academy",
    category: "education",
    badge: "4주 과정",
    highlight: false,
    priceKrw: 1900000,
    summary:
      "4주(8회) 라이브 강의와 1:1 세팅 코칭 4회로, 내 상품의 광고·DB·스토어·자동 발송을 직접 완성합니다. 수료 후 30일 동안 질문을 받습니다.",
    includes: [
      "4주 라이브 강의 8회 (주 2회, 회당 90분)",
      "1:1 세팅 코칭 4회 (회당 40분)",
      "교재 『오토디비 마스터』 + 문안 템플릿 전체",
      "수료 후 30일 Q&A",
      "계약·분납 안내 가능 (카드 일시불 외 계좌이체 분납)",
    ],
    delivery: "상담·계약 후 개강 · 분납 안내 병행",
    fulfillment:
      "결제 또는 분납 계약 후 개강 일정을 안내합니다. 개강 전 상담에서 현재 상품과 목표를 확인하고, 과정 중 내 계정에 바로 적용합니다.",
    toc: [
      {
        label: "4주 커리큘럼",
        items: [
          "1주: 상품·타깃 정리, 계정 구조와 픽셀",
          "2주: 퍼널·폼 설계, 중앙 DB 구축",
          "3주: 카카오 채널·스토어·자동 발송",
          "4주: 소액 테스트, 지표 점검, 업셀 동선",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "직접 광고를 켜고 파는 구조를 4주 안에 갖추고 싶은 1인 사업자",
        "혼자 하다 막혀서 중간 점검이 필요한 분",
        "강의·컨설팅에 이 구조를 교재로 쓰려는 분",
      ],
      notForWhom: [
        "수익·매출을 보장받으려는 목적",
        "광고·판매를 전부 대행받으려는 경우",
      ],
    },
    refundPolicy: academyRefund,
    purchaseNote:
      "1,900,000원은 상담·계약·분납으로 진행할 수 있습니다. 결제 전 카카오톡 상담을 먼저 권합니다.",
    consultationRecommended: true,
    publishedAt: "2026-12-05",
    popularity: 58,
    affiliateRate: 0.15,
    translations: {
      en: {
        title: "Solo Automation Founders Course",
        summary:
          "Four weeks of live classes and 1:1 setup coaching to finish the ad, database, store and auto-send flow for your own product.",
      },
      ja: {
        title: "ひとり自動化創業クラス",
        summary:
          "4週間のライブ講義と1対1の構築コーチングで、自分の商品の広告・DB・ストア・自動配信の流れを完成させます。",
      },
    },
  },
  /* ─────────────────────────────────────────────────────────────
   * 니오라 사업자 마케팅 쇼핑몰 (2026-12-08 대표님 지시)
   * 결제 링크: /store/checkout?product=<slug>
   * ───────────────────────────────────────────────────────────── */
  {
    sku: "NEORA-SHOP-FULL",
    slug: "neora-shop-full",
    hidden: true, // 2026-12-10 비자이토 본진 진열 제외 — 온라인 세일즈맨 365로 대체
    title: "니오라 사업자 마케팅 쇼핑몰 (일시불)",
    shortTitle: "니오라 쇼핑몰 일시불",
    subtitle: "본사 제품 카탈로그와 30초 진단 퍼널을 내 이름·내 도메인으로",
    kind: "service",
    category: "automation",
    badge: "일시불",
    highlight: true,
    priceKrw: 550000,
    summary:
      "니오라 본사 제품 53종 카탈로그와 30초 맞춤 진단 퍼널을 사업자 고유 분양 ID·개인 도메인에 세팅합니다. 사업자별 카드 결제(사업자 본인 계정), 자체 블로그 자동 발행, 관리비 알림 웹푸시까지 한 번에 열립니다.",
    includes: [
      "사업자 전용 마케팅 쇼핑몰 1개 (고유 분양 ID · 개인 도메인 연결)",
      "본사 공식 제품 카탈로그 53종 + 공식 갤러리 이미지",
      "30초 맞춤 진단 DB 퍼널 (훅 → 설명 → CTA → 동의 제출 → 5초 입장)",
      "사업자별 카드 결제 · 택배 배송지 관리자 전달",
      "자체 블로그 자동 발행 · 비공개 티스토리·네이버 홍보 도우미",
      "관리비 알림 웹푸시 (D-3 · D-1 · D-0 · 연체 · 14일 일시중지)",
      revisionPolicy,
    ],
    delivery: "결제 후 1영업일 내 개설 안내 · 도메인 연결 3~5영업일",
    fulfillment:
      "결제가 확인되면 1영업일 안에 개설 일정과 준비 자료를 안내합니다. 사업자 정보·도메인·계좌 정보를 받은 뒤 3~5영업일 안에 쇼핑몰을 열고, 개설 후 사용법을 안내합니다.",
    toc: [
      {
        label: "진행 순서",
        items: [
          "1. 결제 · 개설 안내 (1영업일)",
          "2. 사업자 정보·도메인·정산 정보 확인",
          "3. 쇼핑몰 세팅 (제품 카탈로그·진단 퍼널·결제 연동)",
          "4. 검수 · 수정 3회",
          "5. 오픈 · 관리비 알림 설정",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "니오라 제품을 자기 이름·자기 도메인으로 판매하려는 사업자",
        "상담 폼·결제·배송 안내를 손으로 처리하던 분",
        "월 관리비와 결제 알림까지 자동으로 돌리고 싶은 분",
      ],
      notForWhom: [
        "이미 자체 쇼핑몰과 결제 시스템이 완성되어 있는 경우",
        "본사 제품을 취급하지 않고 다른 상품만 판매하려는 경우",
      ],
    },
    refundPolicy: serviceRefund,
    purchaseNote: `${serviceNote} 도메인·문자·결제 수수료 같은 실비는 별도입니다.`,
    consultationRecommended: false,
    translations: {
      en: {
        title: "Neora Business Marketing Mall (one-time)",
        summary:
          "A ready-to-sell marketing mall on your own domain: the 53-product catalog, a 30-second diagnostic funnel, your own PortOne checkout, blog auto-publishing and billing push alerts.",
      },
      ja: {
        title: "ニオラ事業者マーケティングモール（一括）",
        summary:
          "本社製品53種のカタログと30秒診断ファネルを自分の名前とドメインで開設。事業者ごとのPortOne決済、ブログ自動投稿、管理費プッシュ通知まで含みます。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 88,
  },
  {
    sku: "NEORA-SHOP-DEPOSIT",
    slug: "neora-shop-deposit",
    hidden: true, // 2026-12-10 비자이토 본진 진열 제외 — 온라인 세일즈맨 365로 대체
    title: "니오라 쇼핑몰 계약금·잔금 (50%)",
    shortTitle: "니오라 쇼핑몰 계약금·잔금",
    subtitle: "일시불 550,000원의 50% — 계약할 때도, 납품할 때도 같은 275,000원 링크",
    kind: "service",
    category: "automation",
    badge: "계약금·잔금 50%",
    highlight: false,
    priceKrw: 275000,
    summary:
      "니오라 사업자 마케팅 쇼핑몰(일시불 550,000원)을 50%씩 두 번에 나누어 결제합니다. 계약할 때 계약금 50%(275,000원), 납품(오픈 검수) 단계에서 잔금 50%(275,000원)를 같은 결제 링크로 냅니다.",
    includes: [
      "일시불 상품과 동일한 구성 (쇼핑몰 개설 · 카탈로그 53종 · 진단 퍼널)",
      "사업자별 카드 결제 · 배송지 전달",
      "자체 블로그 자동 발행 · 홍보 도우미",
      "관리비 알림 웹푸시",
      "계약금 275,000원 + 잔금 275,000원 (합계 550,000원)",
      revisionPolicy,
    ],
    delivery: "계약금 결제 후 1영업일 내 착수 · 납품 시 잔금도 같은 링크",
    fulfillment:
      "결제가 확인되면 1영업일 안에 일정과 준비 자료를 안내합니다. 계약 단계의 결제는 계약금, 납품(오픈 검수) 단계의 결제는 잔금으로 처리하며, 어느 쪽이든 이 상품의 결제 링크 하나로 결제합니다. 계약금과 잔금을 합치면 일시불 550,000원과 같은 금액입니다.",
    toc: [
      {
        label: "결제 일정",
        items: [
          "1. 계약 — 계약금 275,000원 결제 · 착수",
          "2. 쇼핑몰 세팅 (카탈로그 · 퍼널 · 결제)",
          "3. 검수 · 수정 3회",
          "4. 납품 — 잔금 275,000원 결제 (같은 링크)",
          "5. 오픈",
          "합계 550,000원 (일시불 550,000원과 동일)",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "초기 비용을 나누어 진행하려는 사업자",
        "계약금과 잔금을 같은 링크 하나로 관리하려는 분",
        "납품(오픈 검수)을 확인한 뒤 잔금을 내는 조건으로 계약하려는 분",
      ],
      notForWhom: ["일시불 한 번에 결제하려는 경우(일시불 상품 이용)"],
    },
    refundPolicy: serviceRefund,
    purchaseNote: `${serviceNote} 이 상품은 50% 분납 단위(275,000원)이며, 계약 시에는 계약금, 납품 시에는 잔금으로 같은 링크에서 결제합니다.`,
    consultationRecommended: false,
    translations: {
      en: {
        title: "Neora Marketing Mall — 50% Deposit or Balance",
        summary:
          "Pay the 550,000 KRW build in two halves: 50% as the deposit at contract and 50% as the balance on delivery, both through the same 275,000 KRW checkout link.",
      },
      ja: {
        title: "ニオラ マーケティングモール（着手金・残金50%）",
        summary:
          "一括550,000ウォンの構築費を50%ずつ2回でお支払い。契約時は着手金、納品時は残金として、同じ275,000ウォンの決済リンクをご利用いただけます。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 70,
  },
  {
    sku: "NEORA-SHOP-MONTHLY",
    slug: "neora-shop-monthly",
    hidden: true, // 2026-12-10 비자이토 본진 진열 제외 — 온라인 세일즈맨 365로 대체
    title: "니오라 사업자 마케팅 쇼핑몰 월 관리비 (1개월)",
    shortTitle: "니오라 월 관리비",
    subtitle: "쇼핑몰 운영·호스팅·결제·알림을 월 33,000원으로",
    kind: "service",
    category: "automation",
    badge: "월 33,000원",
    highlight: false,
    priceKrw: 33000,
    summary:
      "개설된 니오라 사업자 쇼핑몰의 운영 관리비 1개월분입니다. 호스팅·도메인 연결 유지, 결제 연동, 관리비 알림 웹푸시 운영을 포함합니다.",
    includes: [
      "쇼핑몰 운영·호스팅 유지 (1개월)",
      "카드 결제 연동 운영",
      "관리비 알림 웹푸시 (D-3 · D-1 · D-0 · 연체 안내)",
      "제품 카탈로그·가격 변경 반영",
      "운영 문의 대응",
    ],
    delivery: "결제 즉시 1개월 적용",
    fulfillment:
      "결제가 확인되면 해당 사업자 쇼핑몰의 관리비 납부월이 1개월 연장됩니다. 미납이 14일을 넘기면 쇼핑몰 운영이 잠시 멈추고, 납부 확인 시 바로 다시 열립니다.",
    toc: [
      {
        label: "관리비 안내",
        items: [
          "월 관리비 33,000원 (VAT 포함)",
          "결제 3일 전·1일 전·당일 웹푸시 안내",
          "연체 시 안내 후 14일 뒤 운영 일시 정지",
          "납부 확인 즉시 재개",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: ["니오라 쇼핑몰을 운영 중인 사업자", "월 관리비를 카드로 납부하려는 분"],
      notForWhom: ["아직 쇼핑몰을 개설하지 않은 경우"],
    },
    refundPolicy: serviceRefund,
    purchaseNote: "관리비는 월 단위 서비스입니다. 사용을 시작한 달의 환불은 잔여 일수를 기준으로 계산합니다.",
    consultationRecommended: false,
    translations: {
      en: {
        title: "Neora Mall Monthly Maintenance (1 month)",
        summary:
          "One month of hosting, checkout operations and billing notifications for an existing Neora storefront.",
      },
      ja: {
        title: "ニオラ モール月額管理費（1か月）",
        summary:
          "開設済みストアのホスティング・決済運用・管理費通知を1か月分。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 82,
  },
  {
    sku: "NEORA-SHOP-YEARLY",
    slug: "neora-shop-yearly",
    hidden: true, // 2026-12-10 비자이토 본진 진열 제외 — 온라인 세일즈맨 365로 대체
    title: "니오라 사업자 마케팅 쇼핑몰 연간 관리비 (12개월)",
    shortTitle: "니오라 연간 관리비",
    subtitle: "12개월치를 10개월치 금액으로 — 2개월 무료",
    kind: "service",
    category: "automation",
    badge: "2개월 무료",
    highlight: true,
    priceKrw: 330000,
    listPriceKrw: 396000,
    discountLabel: "2개월 무료 할인 (10개월치만 결제)",
    summary:
      "월 관리비 33,000원 × 12개월(정가 396,000원)을 10개월치인 330,000원에 이용합니다. 2개월분(66,000원)이 할인됩니다.",
    includes: [
      "쇼핑몰 운영·호스팅 12개월",
      "카드 결제 연동 운영",
      "관리비 알림 웹푸시 12개월",
      "제품 카탈로그·가격 변경 반영",
      "2개월 무료 (정가 396,000원 → 330,000원)",
    ],
    delivery: "결제 즉시 12개월 적용",
    fulfillment:
      "결제가 확인되면 해당 사업자 쇼핑몰의 관리비 납부월이 12개월 연장됩니다. 기간 중 추가 결제는 없습니다.",
    toc: [
      {
        label: "요금 계산",
        items: [
          "월 관리비 33,000원 × 12개월 = 396,000원 (정가)",
          "2개월 무료 할인 -66,000원",
          "결제 금액 330,000원 (VAT 포함)",
          "납부월 12개월 일괄 연장",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: ["1년 이상 운영할 예정인 사업자", "매달 결제 번거로움을 줄이고 싶은 분"],
      notForWhom: ["단기 운영만 예정된 경우(월 관리비 이용)"],
    },
    refundPolicy: serviceRefund,
    purchaseNote:
      "연간 관리비는 12개월 일괄 결제 상품입니다. 중도 해지 시 사용한 개월(월 33,000원 기준)을 공제하고 환불합니다.",
    consultationRecommended: false,
    translations: {
      en: {
        title: "Neora Mall Annual Maintenance (12 months)",
        summary:
          "Twelve months of maintenance for the price of ten: 396,000 KRW list, 330,000 KRW paid (two months free).",
      },
      ja: {
        title: "ニオラ モール年間管理費（12か月）",
        summary:
          "12か月分を10か月分の料金で。定価396,000ウォン→330,000ウォン（2か月無料）。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 90,
  },
  /* ─────────────────────────────────────────────────────────────
   * 프라임 코딩 랩 (primecodinglab.com) — 2026-12-08 대표님 지시
   * ───────────────────────────────────────────────────────────── */
  {
    sku: "PRIME-STARTER",
    slug: "prime-coding-lab-starter",
    title: "프라임 코딩 랩 · 기본형 (스타터)",
    shortTitle: "프라임 기본형",
    subtitle: "회사·매장 소개 페이지 + 상담 연결, 3~5일 완성",
    kind: "service",
    category: "saas",
    badge: "3~5일 완성",
    highlight: false,
    priceKrw: 770000,
    summary:
      "회사·매장을 소개하는 홈페이지를 모바일·PC 반응형으로 제작합니다. 전화·카카오톡 상담 연결과 월 서버 유지비 0원 세팅을 기본으로 넣고, 자료 준비가 끝나면 3~5일 안에 완성합니다.",
    includes: [
      "회사·매장 소개 페이지 구성 (메인·소개·오시는 길)",
      "전화·카카오톡 상담 연결",
      "휴대폰·PC 반응형 최적화",
      "월 서버 유지비 0원 세팅",
      "자료 준비 시 3~5일 완성",
      "월 관리비 별도",
      revisionPolicy,
    ],
    delivery: "자료 준비 후 3~5일 · 도메인 실비 별도",
    fulfillment:
      "결제 후 1영업일 안에 준비 자료 목록과 일정을 안내합니다. 자료가 준비되면 3~5일 안에 페이지를 전달하고, 검수·수정 3회를 거쳐 오픈합니다.",
    toc: [
      {
        label: "진행 순서",
        items: [
          "1. 결제 · 자료 요청 (로고·사진·소개 문구)",
          "2. 디자인 시안 확인",
          "3. 제작 (3~5일)",
          "4. 검수 · 수정 3회",
          "5. 도메인 연결 · 오픈",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "회사·매장 소개 홈페이지가 없는 사업자",
        "전화·카카오톡 상담으로 이어지는 페이지가 필요한 분",
        "빠르게 3~5일 안에 오픈하고 싶은 분",
      ],
      notForWhom: [
        "다국어·회원·결제까지 필요한 경우(비즈니스·확장형 이용)",
        "이미 홈페이지가 있고 문구만 고치면 되는 경우",
      ],
    },
    refundPolicy: serviceRefund,
    purchaseNote:
      "도메인 구매·갱신 실비는 별도입니다. 대규모 DB·결제 연동은 범위 협의 후 별도 견적입니다. 오픈 후 운영 관리는 월 관리비 별도로 진행합니다.",
    consultationRecommended: false,
    translations: {
      en: {
        title: "Prime Coding Lab — Starter Website",
        summary:
          "A company or store introduction site with phone and KakaoTalk contact, mobile and PC responsive, zero monthly server cost, delivered in 3-5 days once materials are ready.",
      },
      ja: {
        title: "プライムコーディングラボ 基本型（スターター）",
        summary:
          "会社・店舗紹介ページに電話・カカオトーク相談を接続。スマホ・PC対応、月サーバー費0円、資料が揃ってから3〜5日で完成。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 74,
  },
  {
    sku: "PRIME-BUSINESS",
    slug: "prime-coding-lab-business",
    title: "프라임 코딩 랩 · 추천형 (비즈니스)",
    shortTitle: "프라임 비즈니스",
    subtitle: "스타터 전체 + 게시판·다국어·포트폴리오·신청 폼",
    kind: "service",
    category: "saas",
    badge: "추천",
    highlight: true,
    priceKrw: 1320000,
    summary:
      "스타터 구성을 모두 포함하고 블로그·소식 게시판, 다국어(영어·중국어 등), 제품·포트폴리오 소개, 신청·문의 폼을 더합니다. 문의를 받고 실제 상담으로 이어지는 구조까지 만드는 추천 패키지입니다.",
    includes: [
      "스타터 구성 전체 (소개 페이지 · 상담 연결 · 반응형 · 서버비 0원)",
      "블로그·소식 게시판",
      "다국어 지원 (영어·중국어 등)",
      "제품·포트폴리오 소개 페이지",
      "신청·문의 폼 (관리자 메일 수신)",
      "월 관리비 별도",
      revisionPolicy,
    ],
    delivery: "자료 준비 후 5~7일 · 도메인 실비 별도",
    fulfillment:
      "결제 후 1영업일 안에 준비 자료 목록과 일정을 안내합니다. 자료가 준비되면 5~7일 안에 제작하고, 검수·수정 3회를 거쳐 오픈합니다.",
    toc: [
      {
        label: "진행 순서",
        items: [
          "1. 결제 · 자료 요청 (로고·사진·제품 정보)",
          "2. 구조 설계 · 디자인 시안",
          "3. 제작 (5~7일)",
          "4. 게시판·다국어·문의 폼 세팅",
          "5. 검수 · 수정 3회 → 도메인 연결 · 오픈",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "제품·포트폴리오를 보여 주고 문의를 받아야 하는 사업자",
        "외국인 고객을 위해 영어·중국어 페이지가 필요한 분",
        "게시판으로 소식을 계속 올려야 하는 분",
      ],
      notForWhom: [
        "회원 로그인·예약·결제까지 필요한 경우(확장형 이용)",
        "한 페이지 소개만 필요한 경우(스타터 이용)",
      ],
    },
    refundPolicy: serviceRefund,
    purchaseNote:
      "도메인 구매·갱신 실비는 별도입니다. 결제·예약 연동은 확장형에서 진행합니다. 오픈 후 운영 관리는 월 관리비 별도로 진행합니다.",
    consultationRecommended: false,
    translations: {
      en: {
        title: "Prime Coding Lab — Business Website",
        summary:
          "Everything in Starter plus a blog and news board, multilingual pages, product and portfolio sections, and an inquiry form that reaches your inbox.",
      },
      ja: {
        title: "プライムコーディングラボ 推奨型（ビジネス）",
        summary:
          "スターター一式にブログ・お知らせ掲示板、多言語（英語・中国語など）、製品・ポートフォリオ紹介、申込・問い合わせフォームを追加。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 86,
  },
  {
    sku: "PRIME-AI",
    slug: "prime-coding-lab-ai",
    title: "프라임 코딩 랩 · 확장형 (맞춤 AI·결제형)",
    shortTitle: "프라임 확장형",
    subtitle: "회원·예약·결제·AI 자동화 + 전 세계 언어 글로벌 다국어",
    kind: "service",
    category: "saas",
    badge: "AI·결제형",
    highlight: false,
    priceKrw: 2970000,
    summary:
      "비즈니스 구성을 모두 포함하고 회원 DB·로그인, 예약·주문·결제 연동, AI 자동화(상담·콘텐츠), 전 세계 언어 글로벌 다국어 지원을 기본으로 넣습니다. 범위 협의 후 일정을 확정합니다.",
    includes: [
      "비즈니스 구성 전체",
      "회원 DB·로그인",
      "예약·주문·결제 연동",
      "AI 자동화 (상담 응대 · 콘텐츠 생성)",
      "전 세계 언어 글로벌 다국어 지원 기본 포함",
      "범위 협의 후 일정 확정",
      "월 관리비 별도",
      revisionPolicy,
    ],
    delivery: "요구사항 협의 후 일정 확정 · 도메인 실비 별도",
    fulfillment:
      "결제 후 1영업일 안에 요구사항 협의 일정을 잡습니다. 범위가 확정되면 일정을 정하고 제작에 들어가며, 검수·수정 3회 후 오픈합니다.",
    toc: [
      {
        label: "진행 순서",
        items: [
          "1. 결제 · 요구사항 협의 (기능·범위 확정)",
          "2. 구조 설계 · 일정 확정",
          "3. 제작 (회원 · 예약 · 결제 · AI)",
          "4. 전 세계 언어 다국어 세팅 · 검수 · 수정 3회",
          "5. 오픈 · 운영 인수인계",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "회원·예약·결제가 있는 플랫폼을 만들려는 사업자",
        "해외 고객을 위해 다국어가 기본으로 필요한 분",
        "상담·콘텐츠를 AI로 줄이고 싶은 분",
      ],
      notForWhom: [
        "단순 소개 페이지가 필요한 경우(스타터·비즈니스 이용)",
        "범위 협의 없이 고정 금액·고정 일정만 원하는 경우",
      ],
    },
    refundPolicy: serviceRefund,
    purchaseNote:
      "도메인 구매·갱신 실비, 카드 결제 수수료, 대규모 DB·트래픽 비용은 별도입니다. 범위는 착수 전 협의로 확정합니다. 오픈 후 운영 관리는 월 관리비 별도로 진행합니다.",
    consultationRecommended: true,
    translations: {
      en: {
        title: "Prime Coding Lab — AI & Payments Platform",
        summary:
          "Business plus member accounts, booking and payments through PortOne, AI automation for support and content, and global multi-language support as standard.",
      },
      ja: {
        title: "プライムコーディングラボ 拡張型（AI・決済）",
        summary:
          "ビジネス一式に会員DB・ログイン、予約・注文・PortOne決済連携、AI自動化、30言語のグローバル多言語対応を標準搭載。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 80,
  },
  /* ─────────────────────────────────────────────────────────────
   * 네트워크·프랜차이즈 전용 수익형 블로그 (2026-12-15 대표님 지시로 상품·요금 전면 개편)
   * ───────────────────────────────────────────────────────────── */
  {
    sku: "FRANCHISE-MALL",
    slug: "franchise-network-mall",
    title: "네트워크ㆍ프랜챠이즈 전용 수익형 블로그",
    shortTitle: "네트워크 수익형 블로그",
    subtitle: "네트워크 + 자동 수익형 블로그 결합 상품",
    kind: "service",
    category: "automation",
    badge: "그룹 10명 이상",
    highlight: true,
    priceKrw: 11000000,
    summary:
      "네트워크 본사가 그룹 전용 홈페이지 1개와 수익형 사이트 4개를 함께 받는 결합 상품입니다. 본사 홈페이지에서 소속 사업자를 받고, 수익형 사이트 4개는 자동으로 글을 발행해 광고·제휴 수익을 만듭니다. 사업자별 분양 ID·개인 도메인, 사업자별 카드 결제, 관리비 알림 웹푸시까지 그룹 단위로 세팅하고, 전 세계 언어 자동 번역·현지화로 해외 고객 응대·마케팅을 지원합니다. 초기 그룹 구축비 + 사업자별 분양비 + 월 관리비의 3단계 수익 구조로 설계합니다.",
    includes: [
      "네트워크 전용 홈페이지 1개 (본사 대표 사이트 · 사업자 분양 구조)",
      "수익형 사이트 4개 (자동 발행 · 광고·제휴 수익 구조)",
      "30초 맞춤 진단 DB 퍼널 (훅 → 설명 → CTA → 건너뛰기/동의 제출 → 5초 입장)",
      "소속 사업자별 고유 분양 ID·개인 도메인 연결",
      "사업자별 카드 결제 & 택배 주소 관리자 전달",
      "자체 블로그 자동 발행 + 비공개 티스토리·네이버 홍보 도우미 (사진 3장·순수 텍스트·추천 링크·해시태그)",
      "관리비 알림 웹푸시 (D-3 · D-1 · D-0 · 연체 · 14일 일시중지)",
      "전 세계 언어 자동 번역·현지화로 글로벌 마케팅 지원",
      "초기 그룹 구축비 + 사업자별 분양비 + 월 관리비의 3단계 수익 구조",
      revisionPolicy,
    ],
    delivery: "계약 후 그룹 규모·범위 협의 · 일정 확정",
    fulfillment:
      "결제 후 1영업일 안에 그룹 규모와 요구사항 협의 일정을 잡습니다. 네트워크 전용 홈페이지를 먼저 열고, 수익형 사이트 4개와 소속 사업자 사이트를 순차 개설합니다.",
    toc: [
      {
        label: "요금 구조",
        items: [
          "최초 그룹 전용 플랫폼 구축비 10,000,000원 (VAT 별도 · 최소 사업자 10명 이상 그룹 기준)",
          "소속 사업자당 개별 쇼핑몰 제작비 500,000원 (VAT 별도 · 그룹 규모 협의)",
          "소속 사업자당 월 관리비 500,000원 (VAT 별도) 후불",
          "이 상품 결제 금액 11,000,000원 (구축비 1,000만 원 + 부가세 1,000,000원)",
          "3단계 수익 구조 — ① 초기 그룹 구축비 ② 사업자별 분양비(제작비) ③ 월 관리비",
          "전 세계 언어 자동 번역·현지화로 해외 고객 응대·마케팅 지원",
        ],
      },
      {
        label: "구성",
        items: [
          "네트워크 전용 홈페이지 1개",
          "수익형 사이트 4개",
        ],
      },
      {
        label: "진행 순서",
        items: [
          "1. 결제 · 그룹 규모 협의 (1영업일)",
          "2. 네트워크 홈페이지·수익형 사이트 설계",
          "3. 진단 퍼널·사업자 분양 구조 세팅",
          "4. 사업자별 도메인·카드 결제 연결",
          "5. 검수 · 수정 3회 → 오픈 · 운영 인수인계",
        ],
      },
    ],
    preview: [],
    audience: {
      forWhom: [
        "최소 사업자 10명 이상 네트워크·프랜차이즈 그룹 본사",
        "본사 홈페이지와 수익형 블로그를 함께 갖추려는 그룹",
        "소속 사업자에게 개별 사이트를 나눠 주려는 본사",
      ],
      notForWhom: [
        "사업자 10명 미만의 소규모 그룹(별도 견적 협의)",
        "개인 사업자 1인의 사이트만 필요한 경우(프라임코딩랩·니오라 이용)",
      ],
    },
    refundPolicy: serviceRefund,
    purchaseNote:
      "최초 구축비 10,000,000원 + 부가세 10%(1,000,000원) = 결제 금액 11,000,000원입니다. 소속 사업자당 쇼핑몰 제작비(500,000원)와 월 관리비(500,000원)는 VAT 별도로, 구축 후 그룹 규모에 맞춰 매월 후불 청구됩니다.",
    consultationRecommended: true,
    translations: {
      en: {
        title: "Network & Franchise Revenue Blog (10+ operators)",
        summary:
          "A package combining one network-only homepage with four revenue blog sites, per-operator storefronts on their own domains, per-operator checkout and billing alerts, plus global multi-language automatic translation and localization.",
      },
      ja: {
        title: "ネットワーク・フランチャイズ専用収益ブログ（10事業者以上）",
        summary:
          "ネットワーク専用ホームページ1本と収益型サイト4本を組み合わせた商品です。事業者ごとの個別モール発行、事業者別決済、管理費通知に加え、30言語の自動翻訳・ローカライズまで対応します。",
      },
    },
    publishedAt: "2026-12-08",
    popularity: 60,
  },
] as const;

export const storeMeta = {
  title: "BIZAITO 스토어",
  tagline: "결제하면 바로 받는 실전 자료와 세팅",
  description:
    "광고·DB·판매를 직접 돌리는 1인 사업자를 위한 전자책과 세팅 상품. 비회원 구매, 결제 즉시 다운로드, 24시간·3회 서명 링크.",
  supportEmail: "support@bizaito.com",
  downloadHours: 24,
  downloadMaxUses: 3,
  maxQuantityPerItem: 10,
  maxDownloadLinksPerOrder: 5,
} as const;

export function formatKrw(amount: number) {
  return `${new Intl.NumberFormat("ko-KR").format(amount)}원`;
}

/** VAT 포함 금액을 공급가액과 부가세로 나눈다(원 단위 반올림). */
export function vatBreakdown(totalKrw: number) {
  const supply = Math.round(totalKrw / 1.1);
  return { supply, vat: totalKrw - supply, total: totalKrw };
}

export function findStoreProduct(slug: string): StoreProduct | undefined {
  return storeProducts.find((product) => product.slug === slug);
}

export function findStoreProductBySku(sku: string): StoreProduct | undefined {
  return storeProducts.find((product) => product.sku === sku);
}

/** 진열에 보이는 상품만(2026-12-10 니오라 4종 진열 제외). */
export const visibleStoreProducts = storeProducts.filter((product) => !product.hidden);

/** 사이트맵·정적 생성 대상 = 진열 상품. 숨긴 상품도 상세 URL은 계속 열린다. */
export const storeProductSlugs = visibleStoreProducts.map((product) => product.slug);

/**
 * 언어 코드에 맞는 문안을 돌려준다(30개 언어 확장 대비).
 *
 * 사전 캐싱된 `translations`에 값이 없으면 한국어 원문을 그대로 쓴다.
 * 조회 시 번역 API를 호출하지 않으므로 언어를 늘려도 런타임 비용은 0원이다.
 */
export function localizeStoreProduct(
  product: StoreProduct,
  locale = "ko",
): { title: string; summary: string; localized: boolean } {
  if (locale !== "ko") {
    const cached = product.translations?.[locale];
    if (cached) return { ...cached, localized: true };
  }
  return { title: product.title, summary: product.summary, localized: locale === "ko" };
}
