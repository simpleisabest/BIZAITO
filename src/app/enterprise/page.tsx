import type { Metadata } from "next";
import Link from "next/link";

import { EnterpriseLeadForm } from "@/components/enterprise/lead-form";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { PUBLIC_BUILD_PRICE_LABEL, prohibitedIndustryNotice, publicPriceGateNote } from "@/config/sales-policy";
import { perfectProofSites } from "@/config/seo-proof-sites";
import {
  enterpriseContact,
  enterpriseFaq,
  enterpriseMeta,
  enterprisePainPoints,
  enterprisePlans,
  enterprisePortfolioFacts,
  enterpriseProcess,
  enterpriseProofSites,
  enterpriseStack,
  neighborhoodPlans,
} from "@/config/enterprise";

/**
 * B2B AI 영업 풀패키지 — `/enterprise`
 *
 * 2026-12-11 대표님 지시(고객단가 3대 트랙 1번) → 2026-12-12 어플리케이션 퍼널로 전환.
 * - 프랜차이즈 본사·병원·세무·인테리어 기업: 본사 1 + 지점 10~100곳 구조.
 * - 동네 병원·학원·세무사·부동산 사장님: 365일 자동 홍보 사이트 월 구독.
 * - 순서: 문제 제기 → 실서버 증거 → 가치 스택 → 규모별 구성 → 1분 신청서.
 * - 공개 화면에는 구축비·월 관리비 가격표를 두지 않는다(대표님 2026-12-12 확정).
 *   금액은 신청서를 받은 뒤 업종·규모를 보고 개별 안내한다.
 * - 광고(애드센스)는 이 화면에서 싣지 않는다(adsense-script.tsx의 제외 경로에 등록).
 * - 서버 컴포넌트 + 작은 신청 폼 하나로만 구성한다(워커 3MB 한도 근접, 번들 최소화).
 */
export const metadata: Metadata = {
  alternates: { canonical: enterpriseMeta.path },
  title: `${enterpriseMeta.title} — 본사·지점을 한 번에`,
  description: enterpriseMeta.description,
  keywords: [
    "프랜차이즈 홈페이지",
    "지점 홈페이지",
    "B2B AI 영업",
    "병원 홈페이지",
    "세무사 홈페이지",
    "인테리어 홈페이지",
    "자동 블로그",
    "비자이토",
  ],
  openGraph: {
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],
    title: `${enterpriseMeta.title} | BIZAITO`,
    description: enterpriseMeta.description,
    type: "website",
    url: `https://www.bizaito.com${enterpriseMeta.path}`,
  },
};

const neighborhoodExamples = [
  { name: "동네 병원·치과·한의원", note: "진료 과목·시술·의료진 소개를 매일 새 글로" },
  { name: "학원·교습소", note: "지역명 + 과목 + 합격·후기 키워드" },
  { name: "세무사·회계사 사무소", note: "신고 일정·절차·준비 서류를 검색에" },
  { name: "부동산·분양", note: "매물·지역·학군·교통 글을 매일" },
  { name: "인테리어·리모델링", note: "시공 사례·평수·예산별 안내" },
  { name: "뷰티·피부·미용", note: "시술·가격표 대신 과정과 후기" },
] as const;

export default function EnterprisePage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "비자이토 B2B AI 영업 풀패키지",
    serviceType: "본사·지점 홈페이지 구축과 자동 블로그 운영",
    description: enterpriseMeta.description,
    provider: {
      "@type": "Organization",
      name: company.legalName,
      url: "https://www.bizaito.com",
      email: company.email,
    },
    areaServed: "KR",
    url: `https://www.bizaito.com${enterpriseMeta.path}`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: enterpriseFaq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="min-w-0 overflow-x-hidden bg-white break-keep">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      {/* ── 1. 히어로 ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#eef3ff_0%,#ffffff_62%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 -top-24 size-[340px] rounded-full bg-[radial-gradient(circle,rgba(49,93,255,0.18)_0%,rgba(255,255,255,0)_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-16 size-[300px] rounded-full bg-[radial-gradient(circle,rgba(122,66,232,0.14)_0%,rgba(255,255,255,0)_70%)]"
        />

        <Container className="relative pb-14 pt-10 sm:pb-20 sm:pt-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#d7e0f5] bg-white/85 px-3.5 py-1.5 text-[11.5px] font-black tracking-[0.14em] text-[#123a8c] shadow-sm">
            <span aria-hidden="true" className="size-2 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)]" />
            FOR OWNERS · BIZAITO ENTERPRISE
          </p>

          <h1 className="mt-5 max-w-[21ch] text-[2.1rem] font-black leading-[1.14] tracking-[-0.03em] text-[#0f1a2e] sm:text-[2.9rem] lg:text-[3.4rem]">
            본사는 브랜드를 팔았는데,
            <br />
            <span className="bg-[linear-gradient(120deg,#123a8c_0%,#315dff_45%,#7a42e8_100%)] bg-clip-text text-transparent">
              지점은 검색에서 사라졌습니다.
            </span>
          </h1>

          <p className="mt-5 max-w-[38rem] text-[16.5px] font-semibold leading-8 text-[#3f4a5a] sm:text-[18px]">
            고객은 브랜드 이름이 아니라 <strong className="font-black text-[#0f1a2e]">‘동네 + 업종’</strong>으로
            검색합니다. 지점마다 자기 주소와 매일 올라가는 글이 있어야 그 검색에서 잡힙니다.
            본사 1곳과 지점 100곳까지, 그 구조를 통째로 만들어 드립니다.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a
              className="flex min-h-[64px] items-center justify-center gap-1.5 rounded-2xl bg-[linear-gradient(120deg,#0f2a6b_0%,#315dff_55%,#7a42e8_100%)] px-6 py-4 text-[17.5px] font-black text-white shadow-[0_14px_34px_rgba(49,93,255,0.32)] transition hover:brightness-105"
              href="#apply"
            >
              1분 신청서 쓰기
              <span aria-hidden="true">↓</span>
            </a>
            <a
              className="flex min-h-[64px] items-center justify-center gap-1.5 rounded-2xl border border-[#cfd9ee] bg-white px-6 py-4 text-[16.5px] font-black text-[#123a8c] shadow-sm transition hover:bg-[#f4f7ff]"
              href="#live"
            >
              지금 돌아가는 34곳 보기
            </a>
          </div>

          <ul className="mt-7 grid max-w-[42rem] grid-cols-2 gap-2 sm:grid-cols-4">
            {enterprisePortfolioFacts.map((fact, index) => (
              <li
                className={`rounded-2xl p-3.5 text-white shadow-[0_10px_26px_rgba(15,27,62,0.14)] ${
                  [
                    "bg-[linear-gradient(135deg,#123a8c_0%,#315dff_100%)]",
                    "bg-[linear-gradient(135deg,#315dff_0%,#7a42e8_100%)]",
                    "bg-[linear-gradient(135deg,#0ea5e9_0%,#059669_100%)]",
                    "bg-[linear-gradient(135deg,#7a42e8_0%,#db2777_100%)]",
                  ][index]
                }`}
                key={fact.label}
              >
                <p className="text-[24px] font-black leading-7 tracking-tight">
                  {fact.value}
                  <span className="ml-0.5 text-[12px] font-bold">{fact.unit}</span>
                </p>
                <p className="mt-1 text-[11.5px] font-bold leading-4">{fact.label}</p>
                <p className="mt-0.5 text-[10.5px] leading-4 text-white/75">{fact.note}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── 2. 문제 제기 ─────────────────────────────────────── */}
      <section className="py-14 sm:py-20">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">WHY NOW</p>
          <h2 className="mt-2 max-w-[24ch] text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
            광고비를 태워도
            <br className="sm:hidden" /> 남는 게 없었던 이유
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            한 번 클릭에 몇 천 원을 내고 손님을 데려와도, 그 손님이 검색에서 우리 지점을 다시 찾을 수
            있어야 남습니다. 홈페이지 한 장으로는 그게 되지 않습니다.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {enterprisePainPoints.map((point, index) => (
              <div
                className="rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
                key={point.title}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-8 place-items-center rounded-xl bg-gradient-to-br text-[12px] font-black text-white ${
                    ["from-[#123a8c] to-[#315dff]", "from-[#315dff] to-[#7a42e8]", "from-[#0ea5e9] to-[#059669]", "from-[#f97316] to-[#db2777]"][index]
                  }`}
                >
                  {index + 1}
                </span>
                <p className="mt-2.5 text-[15.5px] font-black leading-6 text-[#18243a]">{point.title}</p>
                <p className="mt-1 text-[13.5px] leading-6 text-[#5b6779]">{point.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 3. 스토리 — 실서버 34곳 ───────────────────────────── */}
      <section className="bg-[#0b1530] py-14 text-white sm:py-20">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#9ec1ff]">PROOF, NOT SLIDES</p>
          <h2 className="mt-2 max-w-[24ch] text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] sm:text-[2.1rem]">
            제안서가 아니라
            <br className="sm:hidden" /> 지금 켜져 있는 사이트로 말합니다
          </h2>
          <p className="mt-3 max-w-[42rem] text-[14.5px] leading-7 text-white/70">
            저는 에이전시가 아닙니다. 사이트를 직접 만들고 직접 운영하는 사람입니다.
            지금 이 순간 서버에서 돌아가는 사이트가 34곳 — 독립 도메인 18곳과 서브도메인 16곳입니다.
            그중 {perfectProofSites.length}곳은 제가 만든 무료 진단 도구로 직접 재서 100점을 받은 사이트입니다.
          </p>

          <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {enterpriseProofSites.map((site) => (
              <li className="min-w-0 rounded-xl border border-white/12 bg-white/[0.06] p-2.5" key={site.url}>
                <a
                  className="block truncate text-[12.5px] font-black text-white hover:text-[#9ec1ff]"
                  href={site.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {site.name} ↗
                </a>
                <p className="mt-0.5 truncate text-[10.5px] leading-4 text-white/55">{site.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11.5px] leading-5 text-white/45">
            위 목록은 대표 사이트 일부입니다. 34곳 전체는 상담에서 화면으로 함께 확인하실 수 있습니다.
          </p>
        </Container>
      </section>

      {/* ── 4. 가치 스택 ─────────────────────────────────────── */}
      <section className="py-14 sm:py-20">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#7a42e8]">THE STACK</p>
          <h2 className="mt-2 max-w-[24ch] text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
            한 곳에서 다 끝나는
            <br className="sm:hidden" /> 온라인 영업 시스템
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            홈페이지 제작, 블로그 대행, 번역, 영상, 상담 관리, 리포트를 각각 다른 업체에 맡기면
            연결이 끊깁니다. 아래 여덟 가지가 한 줄로 이어져야 문의가 남습니다.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {enterpriseStack.map((item, index) => (
              <div
                className="relative overflow-hidden rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_10px_26px_rgba(15,27,62,0.06)]"
                key={item.title}
              >
                <span
                  aria-hidden="true"
                  className={`absolute right-3 top-3 grid size-7 place-items-center rounded-lg bg-gradient-to-br text-[11px] font-black text-white ${
                    ["from-[#123a8c] to-[#315dff]", "from-[#315dff] to-[#7a42e8]", "from-[#7a42e8] to-[#9333ea]", "from-[#0ea5e9] to-[#059669]", "from-[#f97316] to-[#db2777]", "from-[#0891b2] to-[#0ea5e9]", "from-[#059669] to-[#0d9488]", "from-[#475569] to-[#123a8c]"][index]
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="pr-9 text-[15px] font-black leading-6 text-[#18243a]">{item.title}</p>
                <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 5. 규모별 구성 — 기업 트랙 (가격 비노출) ────────────── */}
      <section className="bg-[linear-gradient(180deg,#f7f9ff_0%,#eef3ff_100%)] py-14 sm:py-20" id="plans">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#315dff]">TRACK A · ENTERPRISE</p>
          <h2 className="mt-2 max-w-[24ch] text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
            기업·프랜차이즈 본사
            <br className="sm:hidden" /> 풀패키지
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            본사 사이트 하나가 아니라, 지점마다 검색에 서는 구조입니다. 아래는 지점 수에 따른 구성 예시이고,
            금액은 신청서를 보신 뒤 업종·지점 수에 맞춰 따로 안내드립니다.
          </p>

          <div className="mt-7 grid gap-3.5 lg:grid-cols-3">
            {enterprisePlans.map((plan) => (
              <div
                className={`relative flex min-w-0 flex-col rounded-3xl border bg-white p-5 ${
                  plan.highlight
                    ? "border-[#315dff] shadow-[0_22px_54px_rgba(49,93,255,0.20)]"
                    : "border-[#e3e8f2] shadow-[0_10px_28px_rgba(15,27,62,0.05)]"
                }`}
                key={plan.id}
              >
                {plan.badge ? (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-2.5 py-1 text-[10.5px] font-black text-white shadow-sm">
                    {plan.badge}
                  </span>
                ) : null}
                <p className="text-[12px] font-black tracking-[0.1em] text-[#315dff]">{plan.branches}</p>
                <p className="mt-1.5 text-[1.2rem] font-black leading-6 text-[#0f1a2e]">{plan.name}</p>
                <p className="mt-0.5 text-[12.5px] font-semibold text-[#6b7891]">{plan.for}</p>

                <p className="mt-4 rounded-xl bg-[#eef3ff] px-3 py-2 text-[13px] font-black text-[#123a8c]">
                  구축 1회 + 월 운영 · {plan.branches}
                </p>
                <p className="mt-1.5 text-[12px] font-bold text-[#6b7891]">
                  구축비·월 운영비 · {PUBLIC_BUILD_PRICE_LABEL}
                </p>

                <ul className="mt-3 grid flex-1 gap-1.5">
                  {plan.points.map((point) => (
                    <li className="flex gap-1.5 text-[12.5px] leading-5 text-[#5b6779]" key={point}>
                      <span aria-hidden="true" className="mt-0.5 text-[#315dff]">
                        ✓
                      </span>
                      <span className="min-w-0">{point}</span>
                    </li>
                  ))}
                </ul>

                <a
                  className={`mt-4 flex min-h-[56px] items-center justify-center rounded-2xl px-5 py-3 text-[15.5px] font-black transition ${
                    plan.highlight
                      ? "bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] text-white shadow-[0_10px_24px_rgba(49,93,255,0.30)]"
                      : "border border-[#cfd9ee] bg-white text-[#123a8c] hover:bg-[#f4f7ff]"
                  }`}
                  href="#apply"
                >
                  이 구성으로 1분 신청
                </a>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-2xl border border-[#ffe0c2] bg-[#fff7ef] px-4 py-3 text-[12.5px] leading-6 text-[#8a5a2b]">
            지점이 100곳을 넘거나 업종이 여러 개면 구성을 따로 잡습니다. 기존 홈페이지와 상담 시스템을
            그대로 살리는 방식도 함께 검토합니다.
          </p>

          <p className="mt-3 text-[12.5px] leading-6 text-[#4b5563]">{publicPriceGateNote}</p>
        </Container>
      </section>

      {/* ── 6. 규모별 구성 — 동네 사장님 트랙 (가격 비노출) ─────── */}
      <section className="py-14 sm:py-20">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#0ea5e9]">TRACK B · NEIGHBORHOOD</p>
          <h2 className="mt-2 max-w-[26ch] text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
            동네 병원·학원·세무사·부동산
            <br className="sm:hidden" /> 365일 자동 홍보 사이트
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-7 text-[#4b5563]">
            큰 회사만 대상이 아닙니다. 동네에서 장사하시는 사장님도 같은 구조를 월 구독으로 쓰실 수
            있습니다. 사이트 제작·매일 발행·유지보수가 월 구독에 포함되고, 금액은 신청서를 받은 뒤
            업종과 범위를 보고 안내합니다.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {neighborhoodExamples.map((example) => (
              <div className="rounded-2xl border border-[#e3e8f2] bg-[#fbfcfe] p-3" key={example.name}>
                <p className="text-[13px] font-black leading-5 text-[#18243a]">{example.name}</p>
                <p className="mt-0.5 text-[11.5px] leading-5 text-[#7b879b]">{example.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 grid gap-3.5 lg:grid-cols-3">
            {neighborhoodPlans.map((plan) => (
              <div
                className={`relative flex min-w-0 flex-col rounded-3xl border bg-white p-5 ${
                  plan.highlight
                    ? "border-[#0ea5e9] shadow-[0_22px_54px_rgba(14,165,233,0.18)]"
                    : "border-[#e3e8f2] shadow-[0_10px_28px_rgba(15,27,62,0.05)]"
                }`}
                key={plan.id}
              >
                {plan.badge ? (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-[linear-gradient(120deg,#0ea5e9_0%,#059669_100%)] px-2.5 py-1 text-[10.5px] font-black text-white shadow-sm">
                    {plan.badge}
                  </span>
                ) : null}
                <p className="text-[12px] font-black tracking-[0.1em] text-[#0ea5e9]">{plan.sites}</p>
                <p className="mt-1.5 text-[1.2rem] font-black leading-6 text-[#0f1a2e]">{plan.name}</p>
                <p className="mt-3 rounded-xl bg-[#f1f9ff] px-3 py-2 text-[13px] font-black text-[#0b6fa4]">
                  {plan.posts}
                </p>
                <p className="text-[12px] font-bold text-[#8290a8]">월 구독 · {plan.sites}</p>

                <ul className="mt-3 grid flex-1 gap-1.5">
                  {plan.points.map((point) => (
                    <li className="flex gap-1.5 text-[12.5px] leading-5 text-[#5b6779]" key={point}>
                      <span aria-hidden="true" className="mt-0.5 text-[#0ea5e9]">
                        ✓
                      </span>
                      <span className="min-w-0">{point}</span>
                    </li>
                  ))}
                </ul>

                <a
                  className={`mt-4 flex min-h-[56px] items-center justify-center rounded-2xl px-5 py-3 text-[15.5px] font-black transition ${
                    plan.highlight
                      ? "bg-[linear-gradient(120deg,#0ea5e9_0%,#059669_100%)] text-white shadow-[0_10px_24px_rgba(14,165,233,0.28)]"
                      : "border border-[#cfe3f5] bg-white text-[#0b6fa4] hover:bg-[#f1f9ff]"
                  }`}
                  href="#apply"
                >
                  이 구성으로 1분 신청
                </a>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-2xl border border-[#dbe4f7] bg-[#f4f7ff] px-4 py-3 text-[12.5px] leading-6 text-[#123a8c]">
            월 구독에는 전용 주소·사이트 제작·자동 발행·검색 등록·유지보수가 포함됩니다(범위는 상담에서
            확정). 도메인은 새로 사지 않고 기존 도메인의 서브도메인으로 시작하면 도메인비 0원입니다.
          </p>
        </Container>
      </section>

      {/* ── 6-2. 시범 1곳 3개월 무료 파일럿 (거절할 수 없는 제안) ── */}
      <section className="px-4 pb-14 sm:pb-20" id="pilot">
        <div className="mx-auto max-w-[72rem] overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#0b1530_0%,#1b2a6b_55%,#4c1d95_100%)] p-6 text-white sm:p-10">
          <p className="text-[12px] font-black tracking-[0.16em] text-[#9ec1ff]">3개월 무료 시범</p>
          <h2 className="mt-2 max-w-[26ch] text-[1.5rem] font-black leading-[1.25] tracking-[-0.02em] sm:text-[2rem]">
            먼저 1곳을 3개월 무료로
            <br className="sm:hidden" /> 돌려 보시고 정하세요
          </h2>
          <p className="mt-3 max-w-[44rem] text-[14.5px] leading-7 text-white/75">
            긴 제안서를 믿으시라는 말을 하지 않겠습니다. 지점·매장 1곳을 시범으로 3개월 무료 운영하고,
            발행 편수·검색 노출·상담 건수를 화면으로 보여 드립니다. 성과가 없으면 조건 없이 회수합니다.
          </p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-3">
            {[
              { title: "1곳만 먼저", body: "본사 전체를 걸지 않아도 됩니다" },
              { title: "3개월 무료", body: "구축비 없이 시작·운영" },
              { title: "성과 없으면 회수", body: "위약금·자동결제 없음" },
            ].map((item) => (
              <li className="rounded-2xl border border-white/15 bg-white/[0.08] p-4" key={item.title}>
                <p className="text-[15px] font-black leading-6">{item.title}</p>
                <p className="mt-1 text-[12.5px] leading-5 text-white/70">{item.body}</p>
              </li>
            ))}
          </ul>
          <a
            className="mt-5 inline-flex min-h-[60px] items-center justify-center rounded-2xl bg-white px-7 py-3.5 text-[16.5px] font-black text-[#123a8c] shadow-[0_12px_30px_rgba(0,0,0,0.24)] hover:bg-[#eef3ff]"
            href="#apply"
          >
            시범 1곳 신청하기
            <span aria-hidden="true" className="ml-1.5">↓</span>
          </a>
          <p className="mt-3 text-[11.5px] leading-5 text-white/50">
            시범 운영은 월 단위로 협의하며, 정식 운영으로 넘어갈 때 금액과 범위를 다시 정합니다. 같은 업종·지역에
            이미 시범 중인 곳이 있으면 순서를 안내드립니다.
          </p>
        </div>
      </section>

      {/* ── 7. 절차 ──────────────────────────────────────────── */}
      <section className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_100%)] py-14 sm:py-20">
        <Container>
          <p className="text-[12px] font-black tracking-[0.16em] text-[#059669]">PROCESS</p>
          <h2 className="mt-2 max-w-[24ch] text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
            상담부터 자동 운영까지
            <br className="sm:hidden" /> 네 단계
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {enterpriseProcess.map((step) => (
              <li
                className="relative rounded-2xl border border-[#e3e8f2] bg-white p-4 shadow-[0_8px_22px_rgba(15,27,62,0.05)]"
                key={step.no}
              >
                <p className="text-[11.5px] font-black tracking-[0.14em] text-[#315dff]">{step.no}</p>
                <p className="mt-1.5 text-[15px] font-black leading-6 text-[#18243a]">{step.title}</p>
                <p className="mt-1 text-[13px] leading-6 text-[#5b6779]">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-2xl border border-[#cfe7d5] bg-[#f2fbf4] px-4 py-3 text-[13px] font-semibold leading-6 text-[#166534]">
            사이트·도메인·검색 계정·상담 기록은 회사 이름으로 만들어 드립니다. 계약을 그만두셔도 그때까지
            쌓인 글과 계정은 회사에 남습니다.
          </p>
        </Container>
      </section>

      {/* ── 8. 신청 폼 ───────────────────────────────────────── */}
      <section className="py-14 sm:py-20" id="apply">
        <Container>
          <div className="max-w-[46rem]">
            <p className="text-[12px] font-black tracking-[0.16em] text-[#db2777]">1분 신청서</p>
            <h2 className="mt-2 text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
              성명·연락처·업종만 있으면 됩니다
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-[#4b5563]">
              회사·상점명과 연락처를 남겨 주시면 업종과 지점 수를 보고 구성 초안과 비용을 정리해 1영업일 안에
              연락드립니다. 신청만으로 결제되지 않습니다.
            </p>
          </div>

          <div className="mt-6">
            <EnterpriseLeadForm />
          </div>
        </Container>
      </section>

      {/* ── 9. FAQ ───────────────────────────────────────────── */}
      <section className="bg-[#fbfcff] py-14 sm:py-20">
        <Container>
          <h2 className="text-[1.65rem] font-black leading-[1.25] tracking-[-0.02em] text-[#0f1a2e] sm:text-[2.1rem]">
            자주 묻는 질문
          </h2>
          <div className="mt-5 grid gap-2.5">
            {enterpriseFaq.map((item) => (
              <details
                className="group rounded-2xl border border-[#e3e8f2] bg-white px-4 py-3.5 open:bg-[#f8faff]"
                key={item.q}
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[14.5px] font-black leading-6 text-[#18243a]">
                  <span className="min-w-0">{item.q}</span>
                  <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#315dff] group-open:hidden">
                    +
                  </span>
                  <span aria-hidden="true" className="mt-0.5 hidden shrink-0 text-[#315dff] group-open:inline">
                    −
                  </span>
                </summary>
                <p className="mt-2 text-[13.5px] leading-6 text-[#4b5563]">{item.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap">
            <a
              className="flex min-h-[60px] items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#0f2a6b_0%,#315dff_100%)] px-6 py-3.5 text-[16px] font-black text-white shadow-[0_10px_24px_rgba(49,93,255,0.28)]"
              href="#apply"
            >
              1분 신청서 쓰기
            </a>
            <a
              className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[#FEE500] px-6 py-3.5 text-[15.5px] font-black text-[#3c1e1e]"
              href={enterpriseContact.kakao}
              rel="noopener noreferrer"
              target="_blank"
            >
              카카오톡으로 문의
            </a>
            <Link
              className="flex min-h-[60px] items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-6 py-3.5 text-[15.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
              href="/salesman365"
            >
              개인 사업자용 365 패키지 보기
            </Link>
          </div>
        </Container>
      </section>

      {/* ── 10. 사업자 정보 · 고지 ───────────────────────────── */}
      <section className="border-t border-[#eef1f7] bg-white py-8">
        <Container>
          <p className="text-[12px] font-black text-[#18243a]">사업자 정보</p>
          <dl className="mt-2 grid gap-1 text-[12px] leading-5 text-[#6b7891] sm:grid-cols-2">
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">상호</dt>
              <dd>{company.legalName}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">대표</dt>
              <dd>{company.representative}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">사업자등록번호</dt>
              <dd>{company.businessNumber}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">통신판매업 신고</dt>
              <dd>{company.mailOrderNumber}</dd>
            </div>
            <div className="flex gap-1.5 sm:col-span-2">
              <dt className="font-bold text-[#4b5563]">사업장 주소</dt>
              <dd className="min-w-0">{company.address}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">이메일</dt>
              <dd>
                <a className="underline underline-offset-2" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-bold text-[#4b5563]">전화</dt>
              <dd>{company.phone}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[11.5px] leading-5 text-[#8290a8]">
            검색 노출·상담 건수·매출은 시장·경쟁·콘텐츠 양에 따라 달라지며 특정 순위나 수익을 보장하지
            않습니다. 광고성 정보는 동의한 분에게만 보냅니다. 비용은 상담에서 범위와 함께 확정되며
            VAT 포함으로 안내합니다.
          </p>
          <p className="mt-2 text-[11.5px] font-bold leading-5 text-[#6b7891]">{prohibitedIndustryNotice}</p>
        </Container>
      </section>

      {/* 모바일 하단 고정 CTA는 챗봇 런처와 겹쳐 넣지 않는다. 대신 본문 마지막 CTA로 받는다. */}
    </div>
  );
}
