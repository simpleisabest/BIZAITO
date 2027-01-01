import type { Metadata } from "next";
import Link from "next/link";

import {
  CM_DISCLAIMER,
  CM_HOME_PATH,
  CM_PRICING_PATH,
  CM_SERIES_PATH,
  CM_SITE_URL,
  CRM_ERP_SECTION,
  HONEST_COMPARE_ROWS,
  HONEST_COMPARE_SECTION,
  HOME_FAQ,
  HOME_HOWTO,
  SERIES_GLANCE_SECTION,
  WHY_TOGETHER_SECTION,
} from "@/components/chongmunim/content";
import { ChongmunimDemo } from "@/components/chongmunim/demo";
import { DolpiniCta } from "@/components/chongmunim/dolpini-cta";
import {
  ChongmunimFaq,
  CompareTable,
  SeriesCards,
  SeriesGlanceCards,
} from "@/components/chongmunim/series-comparison";

/**
 * `/chongmunim` — 「최고예요 총무님」 소개 첫 화면 (2027-01-01).
 *
 *  1) 히어로 → 체험 대시보드 → 돌피니 단체방 안내
 *  2) CRM·ERP 쉬운 차이점 (#269175)
 *  3) 왜 CRM + ERP를 한 번에 써야 강한가
 *  4) 타사(A사·B사·C사) vs 최고예요 시리즈 정직 비교표
 *  5) 「최고예요 시리즈」 한눈에 보기 (최고예요 총무님 · CRM · ERP) → 돌피니 단체방 버튼
 *  6) 최고예요 시리즈 5종 세트 → 자주 묻는 질문 → 이어 보기
 *
 *  · 앞단 가격·요금 숫자 0건 — 가격은 /chongmunim/pricing/ 한 곳에서만.
 *  · 체험 대시보드는 브라우저 안에서만 도는 샘플 상태(서버비 $0).
 */

const PAGE_URL = `${CM_SITE_URL}${CM_HOME_PATH}`;
const PAGE_TITLE = "최고예요 총무님 — 영수증 촬영 자동 정산·무료 모임 장부";
const PAGE_DESCRIPTION =
  "영수증 사진만 찍으면 사용처·금액·날짜를 자동으로 읽어 장부가 됩니다. 회비 납부 1탭 체크, 수입·지출·잔액·미납 실시간 계산, 엑셀로 열리는 CSV 내보내기까지 — 동호회·교회·협회 총무님을 위한 무료 모임 장부.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "최고예요 총무님",
    "모임 장부",
    "동호회 회비 관리",
    "영수증 자동 정산",
    "총무 장부",
    "회비 납부 현황",
    "교회 장부",
    "CSV 내보내기",
    "CRM ERP 차이",
  ],
  alternates: { canonical: CM_HOME_PATH },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: PAGE_URL,
    siteName: "BIZAITO",
    title: `${PAGE_TITLE} | BIZAITO`,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "최고예요 총무님 — 무료 모임 장부" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | BIZAITO`,
    description: PAGE_DESCRIPTION,
    images: ["/brand/og-bizaito.png"],
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "최고예요 총무님",
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    applicationCategory: "FinanceApplication",
    operatingSystem: "모든 웹 브라우저",
    inLanguage: "ko-KR",
    browserRequirements: "자바스크립트가 켜진 최신 웹 브라우저",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "KRW",
      description: "단일 모임·동호회 무료",
    },
    publisher: { "@type": "Organization", name: "비자이토(BIZAITO)", url: CM_SITE_URL },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: HOME_HOWTO.name,
    description: HOME_HOWTO.description,
    totalTime: "PT3M",
    step: HOME_HOWTO.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${PAGE_URL}#cm-howto-title`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: CM_SITE_URL },
      { "@type": "ListItem", position: 2, name: "최고예요 총무님", item: PAGE_URL },
    ],
  },
];

export default function ChongmunimHomePage() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <div className="cm-wrap">
        <section aria-labelledby="cm-hero-title" className="cm-hero">
          <p className="cm-eyebrow">모임·동호회·교회·협회 총무님을 위한 무료 모임 장부</p>
          <h1 id="cm-hero-title">영수증 찍기만 하면 장부·정산이 끝납니다</h1>
          <p className="cm-hero__lead">
            회비 납부는 1탭, 영수증은 사진만 찍으면 사용처·날짜·금액을 자동으로 읽어 장부에 차곡차곡
            쌓입니다. ‘누구와·왜’ 한 줄만 남기면 결산과 세무 자료까지 한 번에 정리됩니다.
          </p>
          <div className="cm-hero__actions">
            <a className="cm-btn cm-btn--primary" href="#demo">
              무료 모임 장부 체험하기 →
            </a>
            <Link className="cm-btn cm-btn--ghost" href={CM_SERIES_PATH}>
              최고예요 시리즈 5종 보기
            </Link>
          </div>
          <p className="cm-hero__foot">
            가입 없이 바로 체험 · 입력한 내용은 이 브라우저에만 저장됩니다
          </p>
        </section>

        <section aria-labelledby="cm-demo-title" className="cm-section" id="demo">
          <ChongmunimDemo />
        </section>

        <DolpiniCta headingId="cm-dolpini-demo" />

        {/* ① CRM과 ERP의 쉬운 차이점 */}
        <section aria-labelledby="cm-crm-erp-title" className="cm-section" id="crm-erp">
          <p className="cm-eyebrow">{CRM_ERP_SECTION.eyebrow}</p>
          <h2 className="cm-section__title" id="cm-crm-erp-title">
            {CRM_ERP_SECTION.title}
          </h2>
          <p className="cm-lead">{CRM_ERP_SECTION.lead}</p>
          <div className="cm-crm-grid">
            {CRM_ERP_SECTION.cards.map((card) => (
              <article className="cm-crm-card" key={card.key}>
                <div className="cm-crm-card__top">
                  <span className="cm-crm-card__tag">{card.tag}</span>
                  <span className="cm-crm-card__plain">{card.plain}</span>
                </div>
                <h3 className="cm-crm-card__name">{card.name}</h3>
                <p className="cm-crm-card__desc">{card.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ② 왜 CRM + ERP를 한 번에 써야 강한가 */}
        <section aria-labelledby="cm-why-title" className="cm-section" id="why-together">
          <p className="cm-eyebrow">{WHY_TOGETHER_SECTION.eyebrow}</p>
          <h2 className="cm-section__title" id="cm-why-title">
            {WHY_TOGETHER_SECTION.title}
          </h2>
          <p className="cm-lead">{WHY_TOGETHER_SECTION.lead}</p>
          <ol className="cm-why-points">
            {WHY_TOGETHER_SECTION.points.map((point, index) => (
              <li className="cm-why-point" key={point.title}>
                <span aria-hidden="true" className="cm-why-point__no">
                  {index + 1}
                </span>
                <h3 className="cm-why-point__title">{point.title}</h3>
                <p className="cm-why-point__desc">{point.desc}</p>
              </li>
            ))}
          </ol>
          <p className="cm-why-summary">{WHY_TOGETHER_SECTION.summary}</p>
        </section>

        {/* ③ 타사 vs 최고예요 시리즈 정직 비교표 */}
        <section aria-labelledby="cm-honest-title" className="cm-section" id="honest-compare">
          <p className="cm-eyebrow">{HONEST_COMPARE_SECTION.eyebrow}</p>
          <h2 className="cm-section__title" id="cm-honest-title">
            {HONEST_COMPARE_SECTION.title}
          </h2>
          <p className="cm-lead">{HONEST_COMPARE_SECTION.lead}</p>
          <CompareTable
            caption="A사(동호회 회비 앱), B사(소기업 경리·ERP), C사(영수증 정산 앱)와 최고예요 시리즈(BIZAITO) 정직 비교표"
            rows={HONEST_COMPARE_ROWS}
          />
          <p className="cm-hint">
            {HONEST_COMPARE_SECTION.note}{" "}
            <Link href={CM_PRICING_PATH}>요금 안내 보기 →</Link>
          </p>
        </section>

        {/* ④ 「최고예요 시리즈」 한눈에 보기 */}
        <section aria-labelledby="cm-glance-title" className="cm-section" id="series-glance">
          <p className="cm-eyebrow">{SERIES_GLANCE_SECTION.eyebrow}</p>
          <h2 className="cm-section__title" id="cm-glance-title">
            {SERIES_GLANCE_SECTION.title}
          </h2>
          <p className="cm-lead">{SERIES_GLANCE_SECTION.lead}</p>
          <SeriesGlanceCards />
        </section>

        <DolpiniCta
          headingId="cm-dolpini-home"
          title="우리 모임 공지·정산은 돌피니 단체방에서 한 번에"
        />

        <section aria-labelledby="cm-series-teaser-title" className="cm-section">
          <p className="cm-eyebrow">최고예요 시리즈</p>
          <h2 className="cm-section__title" id="cm-series-teaser-title">
            최고예요 시리즈 — 5가지를 한 번에!
          </h2>
          <p className="cm-lead">
            비자이토(BIZAITO)는 홈페이지·안내봇·전자계약·모임 장부·블로그 발행을 하나의 세트로
            드립니다. 따로따로 다른 업체를 찾을 필요 없이, 한 번에 5가지를 모두 쓰실 수 있습니다.
          </p>
          <SeriesCards />
          <div className="cm-actions">
            <Link className="cm-btn cm-btn--primary" href={CM_SERIES_PATH}>
              A사·B사·C사 비교표 보기 →
            </Link>
            <Link className="cm-btn cm-btn--ghost" href={CM_PRICING_PATH}>
              요금 안내 보기
            </Link>
          </div>
        </section>

        <section aria-labelledby="cm-howto-title" className="cm-section" id="howto">
          <p className="cm-eyebrow">사용 방법</p>
          <h2 className="cm-section__title" id="cm-howto-title">
            {HOME_HOWTO.name}
          </h2>
          <p className="cm-lead">{HOME_HOWTO.description}</p>
          <ol className="cm-howto">
            {HOME_HOWTO.steps.map((step, index) => (
              <li className="cm-howto__step" key={step.name}>
                <span aria-hidden="true" className="cm-howto__no">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="cm-howto__name">{step.name}</h3>
                <p className="cm-howto__text">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="cm-faq-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-faq-title">
            자주 묻는 질문
          </h2>
          <ChongmunimFaq idPrefix="cm-home" items={HOME_FAQ} />
        </section>

        <section aria-label="이어 보기" className="cm-section">
          <div className="cm-links">
            <Link className="cm-link-card" href={CM_SERIES_PATH}>
              <strong>최고예요 시리즈 5종 비교 →</strong>
              <span>A사·B사·C사와 무엇이 다른지 한눈에</span>
            </Link>
            <Link className="cm-link-card" href={CM_PRICING_PATH}>
              <strong>요금 안내 →</strong>
              <span>무료 모임부터 본사·지회까지</span>
            </Link>
            <Link className="cm-link-card" href="/tools">
              <strong>BIZAITO 도구 모음 →</strong>
              <span>업무에 바로 쓰는 도구를 한곳에서</span>
            </Link>
          </div>
        </section>

        <p className="cm-disclaimer">{CM_DISCLAIMER}</p>
      </div>
    </>
  );
}
