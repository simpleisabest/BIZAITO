import type { Metadata } from "next";
import Link from "next/link";

import {
  CM_DISCLAIMER,
  CM_HOME_PATH,
  CM_PRICING_PATH,
  CM_SERIES_PATH,
  CM_SITE_URL,
  PRICING_FAQ,
  PRICING_HOWTO,
  PRICING_PLANS,
  PRICING_TABLE,
  SETUP_OPTION,
} from "@/components/chongmunim/content";
import { DolpiniCta } from "@/components/chongmunim/dolpini-cta";
import { ChongmunimFaq } from "@/components/chongmunim/series-comparison";

/**
 * `/chongmunim/pricing` — 가격 전용 경로 (2027-01-01 대표님 확정 #268536·#268544·#268565·…).
 *
 *  · 단일 소모임·동호회 무료 / 본사 월 33,000원·연 330,000원 / 추가 지회·지사 1곳당 월 22,000원·연 220,000원
 *    / 대형 교회·전국 협회·대형 프랜차이즈 맞춤 견적.
 *  · 선택 옵션: 맞춤 세팅·이관 대행 정가 660,000원 → 일반 550,000원 / 연납 + 지회 3곳 이상 50% 할인 330,000원.
 *  · 이 화면의 금액은 모두 있는 그대로의 금액이며, 별도 부가 표기 문구를 쓰지 않는다.
 */

const PAGE_URL = `${CM_SITE_URL}${CM_PRICING_PATH}`;
const PAGE_TITLE = "요금 안내 — 최고예요 총무님";
const PAGE_DESCRIPTION =
  "단일 소모임·동호회는 무료. 본사는 월 33,000원 또는 연 330,000원(셀프 가입비 0원·인원 무제한), 추가 지회·지사 1곳당 월 22,000원 또는 연 220,000원입니다. 대형 교회·전국 협회·대형 프랜차이즈는 맞춤 견적으로 안내합니다.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["최고예요 총무님 요금", "모임 장부 무료", "본사 지회 요금", "최고예요 총무님 가격"],
  alternates: { canonical: CM_PRICING_PATH },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: PAGE_URL,
    siteName: "BIZAITO",
    title: `${PAGE_TITLE} | BIZAITO`,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "최고예요 총무님 요금 안내" }],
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
    name: "최고예요 총무님",
    url: PAGE_URL,
    serviceType: "모임·회사 장부·정산 관리 도구",
    areaServed: "KR",
    provider: { "@type": "Organization", name: "비자이토(BIZAITO)", url: CM_SITE_URL },
    offers: [
      { "@type": "Offer", name: "단일 소모임·동호회 무료", price: "0", priceCurrency: "KRW" },
      { "@type": "Offer", name: "본사 월 이용", price: "33000", priceCurrency: "KRW" },
      { "@type": "Offer", name: "본사 연 이용", price: "330000", priceCurrency: "KRW" },
      { "@type": "Offer", name: "추가 지회·지사 월 이용", price: "22000", priceCurrency: "KRW" },
      { "@type": "Offer", name: "추가 지회·지사 연 이용", price: "220000", priceCurrency: "KRW" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PRICING_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: PRICING_HOWTO.name,
    description: PRICING_HOWTO.description,
    totalTime: "PT2M",
    step: PRICING_HOWTO.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${PAGE_URL}#cm-pricing-howto-title`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: CM_SITE_URL },
      { "@type": "ListItem", position: 2, name: "최고예요 총무님", item: `${CM_SITE_URL}${CM_HOME_PATH}` },
      { "@type": "ListItem", position: 3, name: "요금 안내", item: PAGE_URL },
    ],
  },
];

export default function ChongmunimPricingPage() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <div className="cm-wrap">
        <section aria-labelledby="cm-pricing-title" className="cm-hero">
          <p className="cm-eyebrow">가격 안내</p>
          <h1 id="cm-pricing-title">최고예요 총무님 요금 안내</h1>
          <p className="cm-hero__lead">
            단일 모임·동호회는 무료입니다. 본사는 월 33,000원 또는 연 330,000원, 추가 지회·지사는
            1곳당 월 22,000원 또는 연 220,000원이며, 인원이 늘어도 추가 요금이 없습니다.
          </p>
        </section>

        <section aria-labelledby="cm-plans-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-plans-title">
            네 가지 요금제
          </h2>
          <div className="cm-plans">
            {PRICING_PLANS.map((plan) => (
              <article
                className={`cm-plan${plan.featured ? " cm-plan--featured" : ""}`}
                id={`cm-plan-${plan.id}`}
                key={plan.id}
              >
                <p className="cm-plan__step">{plan.step}</p>
                <h3 className="cm-plan__name">{plan.name}</h3>
                <p className="cm-plan__price">{plan.price}</p>
                {plan.priceAlt ? <p className="cm-plan__alt">{plan.priceAlt}</p> : null}
                <ul className="cm-plan__points">
                  {plan.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <p className="cm-plan__note">{plan.note}</p>
                <div className="cm-plan__cta">
                  <Link className="cm-btn cm-btn--primary" href={plan.href}>
                    {plan.ctaLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="cm-setup">
            <h3 className="cm-setup__name">{SETUP_OPTION.name}</h3>
            <p className="cm-setup__prices">
              <span className="cm-setup__list">{SETUP_OPTION.list}</span>
              <span className="cm-setup__general">{SETUP_OPTION.general}</span>
              <span className="cm-setup__discount">{SETUP_OPTION.discount}</span>
            </p>
            <p className="cm-setup__note">{SETUP_OPTION.note}</p>
          </div>
        </section>

        <section aria-labelledby="cm-price-table-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-price-table-title">
            요금제 한눈에 비교
          </h2>
          <p className="cm-lead">
            무료 모임에 포함되는 기능과 본사·지회 플랜에서 열리는 기능을 같은 기준으로 정리했습니다.
          </p>
          <div className="cm-compare-wrap">
            <table className="cm-compare">
              <caption className="cm-sr">
                요금제 한눈에 비교 — 단일 소모임·동호회, 본사 플랜, 지회·지사 1곳당
              </caption>
              <thead>
                <tr>
                  <th scope="col">구분</th>
                  <th scope="col">{PRICING_TABLE.columns[0]}</th>
                  <th data-us="true" scope="col">
                    {PRICING_TABLE.columns[1]}
                  </th>
                  <th scope="col">{PRICING_TABLE.columns[2]}</th>
                </tr>
              </thead>
              <tbody>
                {PRICING_TABLE.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td data-label={PRICING_TABLE.columns[0]}>{row.free}</td>
                    <td data-label={PRICING_TABLE.columns[1]} data-us="true">
                      {row.head}
                    </td>
                    <td data-label={PRICING_TABLE.columns[2].replace(" 1곳당", "")}>{row.branch}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="cm-pricing-howto-title" className="cm-section">
          <p className="cm-eyebrow">사용 방법</p>
          <h2 className="cm-section__title" id="cm-pricing-howto-title">
            {PRICING_HOWTO.name}
          </h2>
          <p className="cm-lead">{PRICING_HOWTO.description}</p>
          <ol className="cm-howto">
            {PRICING_HOWTO.steps.map((step, index) => (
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

        <section aria-labelledby="cm-pricing-faq-title" className="cm-section">
          <h2 className="cm-section__title" id="cm-pricing-faq-title">
            자주 묻는 질문
          </h2>
          <ChongmunimFaq idPrefix="cm-pricing" items={PRICING_FAQ} />
        </section>

        <section aria-label="이어 보기" className="cm-section">
          <div className="cm-links">
            <Link className="cm-link-card" href={`${CM_HOME_PATH}#demo`}>
              <strong>무료 모임 장부 체험하기 →</strong>
              <span>영수증 촬영·회비 1탭·CSV 내보내기를 직접 눌러 보세요</span>
            </Link>
            <Link className="cm-link-card" href={CM_SERIES_PATH}>
              <strong>최고예요 시리즈 5종 비교 →</strong>
              <span>홈페이지·안내봇·전자계약·장부·블로그를 한 번에</span>
            </Link>
            <Link className="cm-link-card" href="/">
              <strong>BIZAITO 홈 →</strong>
              <span>비자이토의 다른 서비스와 소식을 만나 보세요</span>
            </Link>
          </div>
        </section>

        <DolpiniCta
          headingId="cm-dolpini-pricing"
          title="모임 공지·회비 정산은 돌피니 단체방에서 함께"
        />

        <p className="cm-disclaimer">{CM_DISCLAIMER}</p>
      </div>
    </>
  );
}
