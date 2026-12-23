import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { company } from "@/config/company";
import {
  PARTNER_REFERRALS,
  REPORT_SITE_URL,
  findPartnerReferral,
  reportRefUrl,
} from "@/config/partner-referrals";
import { prohibitedIndustryNotice } from "@/config/sales-policy";

import "./partner-referral.css";

/**
 * 수익형 블로그 전용 추천 주소 — `/partner/{코드}` (2026-12-24 대표님 승인)
 *
 *  · 주소의 코드가 곧 추천 코드다 — 모든 신청 링크에 `?ref={코드}` 가 그대로 붙는다.
 *  · 공개 화면에는 추천인 성명만 보여 준다. 개인 전화·이메일·카카오톡 안내는 두지 않는다.
 *  · 순서는 《마케팅 설계자》 퍼널 그대로 — 후크 → 문제 → 구조 → 진행 순서 → 상품 → FAQ → 신청.
 *  · 금액은 앞단에서 먼저 말하지 않는다. 상품 3종 구성만 보여 주고 결제 금액·조건은 신청 화면에서 확인하게 한다.
 *  · 라이트 기본 / 소프트 다크(`#1E2433`) 양쪽에서 읽히도록 색은 `.prf` 범위 변수로만 쓴다.
 *  · 기존 정적 `/partner/`(글로벌 파트너 신청) · `/partner/en/` 화면은 worker 가 먼저 내려주므로 건드리지 않는다.
 */

type PageProps = { params: Promise<{ code: string }> };

/** 등록된 추천 코드만 주소로 연다. */
export function generateStaticParams() {
  return Object.keys(PARTNER_REFERRALS).map((code) => ({ code }));
}

function decodeCode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const partner = findPartnerReferral(decodeCode(code));
  if (!partner) {
    return { title: "추천 페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  }

  const path = `/partner/${partner.code}`;
  const title = `${partner.name} 님 추천 수익형 블로그 — 매일 자동으로 쌓이는 글로벌 수익`;
  const description = `${partner.name} 님이 추천하는 비자이토 수익형 블로그. 사이트 제작부터 매일 자동 글 발행, 클릭뱅크 60%·디지스토어24 40% 제휴 수익 연결까지 24시간 365일 무인으로 운영합니다. 추천 코드 ${partner.code}로 바로 시작하세요.`;

  return {
    title,
    description,
    keywords: [
      "수익형 블로그",
      "자동 블로그",
      "수익형 블로그 추천",
      "비자이토",
      "BIZAITO",
      "클릭뱅크",
      "디지스토어24",
      "부업",
      "N잡",
    ],
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: `https://www.bizaito.com${path}`,
      siteName: "BIZAITO",
      title: `${title} | BIZAITO`,
      description,
      images: [
        {
          url: "/images/autorevenue-og-v2.jpg?v=20261215",
          width: 1200,
          height: 630,
          alt: `${partner.name} 님 추천 수익형 블로그 · BIZAITO`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | BIZAITO`,
      description,
      images: ["/images/autorevenue-og-v2.jpg?v=20261215"],
    },
  };
}

const problems = [
  {
    title: "매일 글 쓸 시간이 없습니다",
    body: "가게를 지키면서 하루도 빠짐없이 글을 쓰기는 어렵습니다. 바쁜 날 한 번 멈추면 다시 시작하기가 더 어렵습니다.",
  },
  {
    title: "광고비는 끄면 손님이 끊깁니다",
    body: "클릭 한 번에 돈을 내고 손님을 데려와도 광고를 끄는 순간 끝입니다. 쌓여서 남는 것이 필요합니다.",
  },
  {
    title: "블로그는 시간이 자산입니다",
    body: "한 번 올린 글은 한 달이 지나도, 1년이 지나도 검색에서 손님을 데려옵니다. 먼저 쌓아 둔 쪽이 유리합니다.",
  },
] as const;

const structure = [
  {
    no: "01",
    title: "매일 자동으로 올라가는 글",
    body: "분야에 맞는 황금 키워드를 한 번 잡아 두면, 저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 글을 발행합니다. 글이 쌓일수록 검색에서 발견될 자리도 함께 늘어납니다.",
  },
  {
    no: "02",
    title: "계산기로 손님을 붙잡습니다",
    body: "대출 이자, 보험료, 부가세처럼 매달 검색되는 주제에 무료 계산기를 붙여 둡니다. 계산하러 온 손님이 관련 글을 읽고, 그 흐름이 제휴 수익으로 이어집니다.",
  },
  {
    no: "03",
    title: "수익은 한 곳에 기대지 않습니다",
    body: "클릭뱅크 60% · 디지스토어24 40% 두 제휴 수익원을 함께 붙입니다. 전 세계 독자와 달러 수익까지 노리는 구조입니다.",
  },
] as const;

const steps = [
  {
    no: "1",
    title: "상품 선택",
    body: "1종·2종·3종 중 상황에 맞는 상품을 고르고 결제 방법을 정합니다.",
  },
  {
    no: "2",
    title: "구글 확인 · 가입",
    body: "구글 계정으로 본인 확인을 마치고 성명·연락처를 입력합니다.",
  },
  {
    no: "3",
    title: "계약 확인 · 전자 서명",
    body: "계약 내용을 확인하고 전자 서명으로 마무리합니다.",
  },
  {
    no: "4",
    title: "개설 · 매일 자동 운영",
    body: "입금 확인 후 24시간 이내 전용 사이트를 개설하고 매일 자동 발행을 시작합니다. 매일 아침 리포트만 확인하시면 됩니다.",
  },
] as const;

const plans = [
  {
    no: "1종",
    tagline: "클릭뱅크 하나로 가볍게 시작",
    domain: "도메인 1개",
    channel: "클릭뱅크",
    note: "월 관리비는 매월 청구됩니다.",
    recommended: false,
  },
  {
    no: "2종",
    tagline: "제휴 수익원 두 개",
    domain: "도메인 2개",
    channel: "클릭뱅크 + 디지스토어24",
    note: "월 수익 50만 원 이상일 때 월 관리비를 청구합니다.",
    recommended: false,
  },
  {
    no: "3종",
    tagline: "클릭뱅크 60% · 디지스토어24 40% 집중",
    domain: "도메인 2개",
    channel: "클릭뱅크(60%) + 디지스토어24(40%)",
    note: "월 수익 100만 원 이상일 때 월 관리비를 청구합니다.",
    recommended: true,
  },
] as const;

const baseFaqs = [
  {
    q: "수익형 블로그는 무엇인가요?",
    a: "미국·전 세계 사람들이 매일 검색하는 맞춤형 정보·유용한 도구 사이트(1종 1곳 · 2·3종 2곳)를 만들어 드리고, 매일 새로운 글을 자동으로 올려 방문자와 광고·제휴 수익이 쌓이도록 운영하는 프로그램입니다.",
  },
  {
    q: "제가 직접 해야 하는 일은 무엇인가요?",
    a: "본인 명의 수익 계좌 연결만 도와주시면 됩니다. 사이트 제작, 매일 글 올리기, 운영 관리는 저희가 모두 담당합니다. 매일 아침 휴대폰으로 오늘 몇 편이 올라갔는지 리포트만 확인하시면 됩니다.",
  },
  {
    q: "얼마인가요?",
    a: "선택하신 상품과 신청 시점에 따라 다릅니다. 신청 화면에서 오늘 결제할 금액과 잔액·월 관리비 조건을 바로 확인하실 수 있습니다.",
  },
  {
    q: "직장을 다니면서도 할 수 있나요?",
    a: "네. 신청서만 쓰시면 세팅과 글 올리기는 저희가 맡습니다. 퇴근길에 휴대폰으로 오늘 올라간 글과 수익 리포트만 확인하시면 됩니다.",
  },
  {
    q: "언제부터 손님이 오나요?",
    a: "처음 1~3개월은 글을 쌓는 씨앗 구간이라 조용합니다. 6개월 차부터는 저품질 예방과 검색 환경에 맞춰 하루 1편에서 20편까지 유동적으로 발행하며 검색 유입이 늘어납니다. 다만 검색 순위와 수익을 보장하지는 않습니다.",
  },
  {
    q: "그만두면 사이트는 어떻게 되나요?",
    a: "정당한 사유 없이 정산 의무를 이행하지 않거나 중도 이탈·해지하는 경우를 제외하면, 그때까지 쌓인 글과 사이트는 그대로 남습니다.",
  },
] as const;

function faqsFor(partner: { name: string; code: string }) {
  return [
    ...baseFaqs,
    {
      q: `추천 코드 ${partner.code}을 쓰면 무엇이 달라지나요?`,
      a: `이 페이지의 신청 버튼을 누르면 추천 코드가 신청 화면에 자동으로 들어갑니다. 따로 코드를 적지 않으셔도 추천인 ${partner.name} 님을 통해 신청한 것으로 기록됩니다.`,
    },
  ];
}

export default async function PartnerReferralPage({ params }: PageProps) {
  const { code } = await params;
  const partner = findPartnerReferral(decodeCode(code));
  if (!partner) notFound();

  const path = `/partner/${partner.code}`;
  const pageUrl = `https://www.bizaito.com${path}`;
  const applyUrl = reportRefUrl(partner.code, "/");
  const sampleUrl = reportRefUrl(partner.code, "/sample/");
  const demoUrl = reportRefUrl(partner.code, "/demo/");
  const faqs = faqsFor(partner);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "비자이토 수익형 블로그",
    serviceType: "24시간 365일 100% 무인 온라인 수익형 블로그",
    description:
      "사이트 제작부터 매일 자동 글 발행, 클릭뱅크·디지스토어24 제휴 수익 연결까지 무인으로 운영하는 수익형 블로그 프로그램입니다.",
    provider: {
      "@type": "Organization",
      name: company.legalName,
      url: "https://www.bizaito.com",
      email: company.email,
    },
    areaServed: "Worldwide",
    url: pageUrl,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "KRW",
      offerCount: 3,
      url: applyUrl,
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "BIZAITO", item: "https://www.bizaito.com/" },
      { "@type": "ListItem", position: 2, name: "수익형 블로그", item: "https://www.bizaito.com/autorevenue" },
      { "@type": "ListItem", position: 3, name: `${partner.name} 님 추천`, item: pageUrl },
    ],
  };

  return (
    <div className="prf min-w-0 overflow-x-hidden">
      {[serviceJsonLd, faqJsonLd, breadcrumbJsonLd].map((data, index) => (
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }}
          key={index}
          type="application/ld+json"
        />
      ))}

      {/* ── 1. 히어로 ─────────────────────────────────────────── */}
      <section className="prf-hero">
        <div className="prf-container">
          <p className="prf-eyebrow">
            <span aria-hidden="true" className="prf-eyebrow-dot" />
            BIZAITO 수익형 블로그 · {partner.name} 님 추천
          </p>

          <h1 className="prf-h1">
            글은 매일 자동으로
            <br />
            올라가고,
            <br />
            <span className="prf-h1-accent">수익은 쌓입니다.</span>
          </h1>

          <p className="prf-lead">
            미국·전 세계 사람들이 매일 검색하는 맞춤형 정보·유용한 도구 사이트를 만들어 드립니다.
            사이트 제작부터 매일 새 글 발행, 제휴 수익 연결까지{" "}
            <strong>24시간 365일 무인으로</strong> 돌아갑니다.
          </p>

          <div className="prf-cta-wrap">
            <a className="prf-cta" href={applyUrl} rel="noopener">
              수익형 블로그 시작하기
              <span aria-hidden="true">→</span>
            </a>
            <p className="prf-cta-note">
              추천인 <strong>{partner.name}</strong> · 추천 코드{" "}
              <strong className="prf-code">{partner.code}</strong> 자동 적용
            </p>
          </div>

          <nav aria-label="먼저 둘러보기" className="prf-subnav">
            <a href={sampleUrl} rel="noopener">
              가입 없이 샘플 리포트 보기
            </a>
            <span aria-hidden="true">·</span>
            <a href={demoUrl} rel="noopener">
              10초 만에 내 블로그 미리보기
            </a>
          </nav>

          <ul aria-label="수익형 블로그 핵심 요약" className="prf-facts">
            <li>
              <strong>24시간 365일</strong>
              <span>100% 무인 자동화</span>
            </li>
            <li>
              <strong>하루 1~20편</strong>
              <span>저품질 예방 유동 발행</span>
            </li>
            <li>
              <strong>60 : 40</strong>
              <span>클릭뱅크 · 디지스토어24</span>
            </li>
            <li>
              <strong>전 세계 언어</strong>
              <span>지원 · 엔진 탑재</span>
            </li>
          </ul>
        </div>
      </section>

      {/* ── 2. 문제 ───────────────────────────────────────────── */}
      <section className="prf-section">
        <div className="prf-container">
          <p className="prf-kicker">WHY NOW</p>
          <h2 className="prf-h2">
            시간이 없어서
            <br />
            블로그를 포기하셨다면
          </h2>
          <p className="prf-section-lead">
            꾸준히만 하면 되는 일인데, 꾸준함이 제일 어렵습니다. 그 어려운 부분을 대신 맡습니다.
          </p>

          <div className="prf-grid-3">
            {problems.map((item) => (
              <article className="prf-card" key={item.title}>
                <h3 className="prf-card-title">{item.title}</h3>
                <p className="prf-card-body">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. 구조 ───────────────────────────────────────────── */}
      <section className="prf-section prf-wash">
        <div className="prf-container">
          <p className="prf-kicker">HOW IT WORKS</p>
          <h2 className="prf-h2">세 가지가 함께 돌아갑니다</h2>
          <p className="prf-section-lead">
            글이 쌓이고, 계산기로 손님이 머물고, 두 갈래 수익이 붙습니다.
          </p>

          <ol className="prf-stack">
            {structure.map((item) => (
              <li className="prf-stack-item" key={item.no}>
                <span aria-hidden="true" className="prf-stack-no">
                  {item.no}
                </span>
                <div className="min-w-0">
                  <h3 className="prf-card-title">{item.title}</h3>
                  <p className="prf-card-body">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 4. 진행 순서 ──────────────────────────────────────── */}
      <section className="prf-section">
        <div className="prf-container">
          <p className="prf-kicker">PROCESS</p>
          <h2 className="prf-h2">신청부터 운영까지 네 단계</h2>
          <p className="prf-section-lead">복잡한 준비는 없습니다. 신청서 한 장이면 시작됩니다.</p>

          <ol className="prf-steps">
            {steps.map((item) => (
              <li className="prf-step" key={item.no}>
                <span aria-hidden="true" className="prf-step-no">
                  {item.no}
                </span>
                <div className="min-w-0">
                  <h3 className="prf-card-title">{item.title}</h3>
                  <p className="prf-card-body">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 5. 상품 3종 ───────────────────────────────────────── */}
      <section className="prf-section prf-wash">
        <div className="prf-container">
          <p className="prf-kicker">PLANS</p>
          <h2 className="prf-h2">상황에 맞는 상품을 고르세요</h2>
          <p className="prf-section-lead">
            세 가지 모두 사이트 제작·매일 자동 발행·운영 관리를 포함합니다.
          </p>

          <div className="prf-plans">
            {plans.map((plan) => (
              <article
                className={`prf-plan${plan.recommended ? " prf-plan-best" : ""}`}
                key={plan.no}
              >
                <div className="prf-plan-head">
                  <h3 className="prf-plan-no">{plan.no}</h3>
                  {plan.recommended ? <span className="prf-plan-badge">추천</span> : null}
                </div>
                <p className="prf-plan-tagline">{plan.tagline}</p>
                <dl className="prf-plan-spec">
                  <div>
                    <dt>사이트</dt>
                    <dd>{plan.domain}</dd>
                  </div>
                  <div>
                    <dt>수익원</dt>
                    <dd>{plan.channel}</dd>
                  </div>
                  <div>
                    <dt>월 관리비</dt>
                    <dd>{plan.note}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>

          <p className="prf-plan-note">
            구축비와 오늘 결제할 금액은 신청 화면에서 바로 확인하실 수 있습니다.
            <br />
            12월 31일까지 신청하시면 10% 선금 이벤트가 적용됩니다. 모든 금액은 부가세 포함입니다.
          </p>

          <a className="prf-cta" href={applyUrl} rel="noopener">
            신청 화면에서 금액 확인하기
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      {/* ── 6. FAQ ────────────────────────────────────────────── */}
      <section className="prf-section">
        <div className="prf-container">
          <p className="prf-kicker">FAQ</p>
          <h2 className="prf-h2">자주 묻는 질문</h2>

          <div className="prf-faq">
            {faqs.map((item) => (
              <details className="prf-faq-item" key={item.q}>
                <summary>
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="prf-faq-mark">
                    +
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. 마지막 신청 ────────────────────────────────────── */}
      <section className="prf-final">
        <div className="prf-container">
          <p className="prf-final-eyebrow">{partner.name} 님의 추천으로 시작하세요</p>
          <h2 className="prf-final-h2">
            오늘 신청하면,
            <br />
            내일부터 글이 쌓입니다.
          </h2>
          <p className="prf-final-lead">
            신청 버튼을 누르면 추천 코드 <strong className="prf-code-dark">{partner.code}</strong>가
            자동으로 들어갑니다.
          </p>
          <a className="prf-cta prf-cta-on-dark" href={applyUrl} rel="noopener">
            수익형 블로그 신청하기
            <span aria-hidden="true">→</span>
          </a>
          <p className="prf-final-more">
            <Link href={`/autorevenue?ref=${partner.code}`}>수익형 블로그 전체 안내 보기</Link>
          </p>
        </div>
      </section>

      {/* ── 고지 ──────────────────────────────────────────────── */}
      <section className="prf-notice">
        <div className="prf-container">
          <ul>
            <li>이 페이지의 수치는 이해를 돕기 위한 예시이며, 실제 결과와 다를 수 있습니다.</li>
            <li>수익과 검색 노출은 분야·상품·시장 상황에 따라 달라지며, 특정 수익이나 순위를 보장하지 않습니다.</li>
            <li>표시된 금액과 조건은 신청 시점에 따라 달라질 수 있습니다.</li>
            <li>{prohibitedIndustryNotice}</li>
          </ul>
          <p className="prf-notice-mail">
            문의: <a href={`mailto:${company.email}`}>{company.email}</a> ·{" "}
            <Link href="/terms">이용약관</Link> · <Link href="/privacy">개인정보처리방침</Link>
          </p>
          <p className="prf-notice-copy">
            © {company.copyrightYear} {company.legalName} · {REPORT_SITE_URL.replace("https://", "")}
          </p>
        </div>
      </section>
    </div>
  );
}
