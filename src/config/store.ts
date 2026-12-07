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
  /** 미리 캐싱된 다국어 문안. 없으면 한국어로 폴백한다. */
  translations?: Record<string, StoreTranslation>;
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
] as const;

export const storeMeta = {
  title: "BIZAITO 스토어",
  tagline: "결제하면 바로 받는 실전 자료와 세팅",
  description:
    "광고·DB·판매를 직접 돌리는 1인 사업자를 위한 전자책과 세팅 상품. 비회원 구매, 결제 즉시 다운로드, 24시간·3회 서명 링크.",
  supportEmail: "simpleisabest@gmail.com",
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

export const storeProductSlugs = storeProducts.map((product) => product.slug);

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
