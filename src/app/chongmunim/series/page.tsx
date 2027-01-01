import type { Metadata } from "next";
import Link from "next/link";

import {
  CM_DISCLAIMER,
  CM_HOME_PATH,
  CM_PRICING_PATH,
  CM_SERIES_PATH,
  CM_SITE_URL,
  SERIES_FAQ,
  SERIES_HOWTO,
  SERIES_ITEMS,
} from "@/components/chongmunim/content";
import { DolpiniCta } from "@/components/chongmunim/dolpini-cta";
import {
  ChongmunimFaq,
  SeriesCards,
  SeriesComparisonTable,
} from "@/components/chongmunim/series-comparison";

/**
 * `/chongmunim/series` — 「최고예요 시리즈 — 5가지를 한 번에!」 비교·소개 한 페이지.
 *  · 경쟁사는 A사(동호회 회비 앱) · B사(소기업 경리·ERP) · C사(영수증 정산 앱)로만 익명 표기.
 *  · 앞단 가격 숫자 0건 — 가격은 /chongmunim/pricing/ 링크로만 안내.
 */

const PAGE_URL = `${CM_SITE_URL}${CM_SERIES_PATH}`;
const PAGE_TITLE = "최고예요 시리즈 5종 — 홈페이지·안내봇·전자계약·장부·블로그를 한 번에";
const PAGE_DESCRIPTION =
  "비자이토 최고예요 시리즈는 오토액션(홈페이지·모바일 명함), 돌피니(24시간 안내봇·메신저), 모모씨싸인(전자계약), 최고예요 총무님(영수증 자동 정산·장부), 블로그 자동 발행(하루 3편)을 한 번에 드립니다. A사·B사·C사 단일 기능과 비교해 보세요.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["최고예요 시리즈", "비자이토", "BIZAITO", "올인원", "오토액션", "돌피니", "모모씨싸인", "최고예요 총무님", "블로그 자동 발행"],
  alternates: { canonical: CM_SERIES_PATH },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: PAGE_URL,
    siteName: "BIZAITO",
    title: `${PAGE_TITLE} | BIZAITO`,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "최고예요 시리즈 5종" }],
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
    "@type": "Service",
    name: "최고예요 시리즈",
    url: PAGE_URL,
    serviceType: "홈페이지·안내봇·전자계약·모임 장부·블로그 자동 발행 올인원 세트",
    description: PAGE_DESCRIPTION,
    areaServed: "KR",
    inLanguage: "ko-KR",
    provider: { "@type": "Organization", name: "비자이토(BIZAITO)", url: CM_SITE_URL },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "최고예요 시리즈 5종",
      itemListElement: SERIES_ITEMS.map((item, index) => ({
        "@type": "Offer",
        position: index + 1,
        itemOffered: { "@type": "Service", name: item.name, description: `${item.line} — ${item.detail}` },
      })),
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "최고예요 시리즈 5종",
    itemListElement: SERIES_ITEMS.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${item.name} — ${item.line}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: SERIES_HOWTO.name,
    description: SERIES_HOWTO.description,
    totalTime: "PT5M",
    step: SERIES_HOWTO.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${PAGE_URL}#cm-series-howto-title`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SERIES_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: CM_SITE_URL },
      { "@type": "ListItem", position: 2, name: "최고예요 총무님", item: `${CM_SITE_URL}${CM_HOME_PATH}` },
      { "@type": "ListItem", position: 3, name: "최고예요 시리즈 5종", item: PAGE_URL },
    ],
  },
];

export default function ChongmunimSeriesPage() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <div className="cm-wrap">
        <section aria-labelledby="cm-series-title" className="cm-hero">
          <p className="cm-eyebrow">최고예요 시리즈 · 5종 올인원</p>
          <h1 id="cm-series-title">최고예요 시리즈 — 5가지를 한 번에!</h1>
          <p className="cm-hero__lead">
            비자이토(BIZAITO)는 홈페이지, 안내봇·메신저, 전자계약, 모임 장부·정산, 블로그 자동 발행을
            하나의 세트로 드립니다. 5가지를 따로따로 다른 곳에서 사지 않아도 한 계정·한 화면에서 모두
            쓰실 수 있습니다.
          </p>
          <div className="cm-hero__actions">
            <Link className="cm-btn cm-btn--primary" href={`${CM_HOME_PATH}#demo`}>
              무료 모임 장부 체험하기 →
            </Link>
            <Link className="cm-btn cm-btn--ghost" href={CM_PRICING_PATH}>
              요금 안내 보기
            </Link>
          </div>
        </section>

        <section aria-labelledby="cm-series-set-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-series-set-title">
            비자이토가 한 번에 주는 5종 세트
          </h2>
          <p className="cm-lead">
            오토액션, 돌피니, 모모씨싸인, 최고예요 총무님, 그리고 블로그 자동 발행까지 — 하나만
            고르는 것이 아니라 5가지를 함께 드립니다.
          </p>
          <SeriesCards />
        </section>

        <section aria-labelledby="cm-compare-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-compare-title">
            A사·B사·C사와 무엇이 다른가요?
          </h2>
          <p className="cm-lead">
            A사는 동호회 회비 앱, B사는 소기업 경리·ERP, C사는 영수증 정산 앱입니다. 셋 다 자기 영역
            한 가지에는 강하지만, 비자이토 최고예요 시리즈는 홈페이지부터 블로그 발행까지 5가지를
            한 번에 드립니다.
          </p>
          <SeriesComparisonTable />
          <p className="cm-hint">
            A사·B사·C사는 유형별 대표 사례를 익명으로 비교한 것입니다. 위 표의 ‘일부’는 그 영역
            안에서만 해당 기능을 다룬다는 뜻이며, 경쟁사 실명은 쓰지 않습니다.
          </p>
        </section>

        <section aria-labelledby="cm-series-howto-title" className="cm-section">
          <p className="cm-eyebrow">사용 방법</p>
          <h2 className="cm-section__title" id="cm-series-howto-title">
            {SERIES_HOWTO.name}
          </h2>
          <p className="cm-lead">{SERIES_HOWTO.description}</p>
          <ol className="cm-howto">
            {SERIES_HOWTO.steps.map((step, index) => (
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

        <section aria-labelledby="cm-series-faq-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-series-faq-title">
            자주 묻는 질문
          </h2>
          <ChongmunimFaq idPrefix="cm-series" items={SERIES_FAQ} />
        </section>

        <section aria-label="이어 보기" className="cm-section">
          <div className="cm-links">
            <Link className="cm-link-card" href={`${CM_HOME_PATH}#demo`}>
              <strong>최고예요 총무님 체험 대시보드 →</strong>
              <span>영수증 촬영·회비 1탭·CSV 내보내기를 직접 눌러 보세요</span>
            </Link>
            <Link className="cm-link-card" href={CM_PRICING_PATH}>
              <strong>요금 안내 →</strong>
              <span>무료 모임부터 본사·지회까지 한눈에</span>
            </Link>
            <Link className="cm-link-card" href="/">
              <strong>BIZAITO 홈 →</strong>
              <span>비자이토의 다른 서비스와 소식을 만나 보세요</span>
            </Link>
          </div>
        </section>

        <DolpiniCta
          headingId="cm-dolpini-series"
          title="우리 모임·지회 공지는 돌피니 단체방에서 함께"
        />

        <p className="cm-disclaimer">{CM_DISCLAIMER}</p>
      </div>
    </>
  );
}
