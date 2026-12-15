import type { Metadata } from "next";
import Link from "next/link";

import { Salesman365DemoStage } from "@/components/salesman365/demo-stage";
import { Salesman365Provider } from "@/components/salesman365/funnel-state";
import { Salesman365LeadForm } from "@/components/salesman365/lead-form";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { salesman365LiveSites, salesman365Meta } from "@/config/salesman365";
import {
  agencyComparisonCore,
  agencyComparisonNote,
  prohibitedIndustries,
  prohibitedIndustryNotice,
} from "@/config/sales-policy";

/**
 * 온라인 세일즈맨 365 — 대표님 확정 퍼널(2026-12-12, 1·2차 시범 통화).
 *
 * 대표님 지적 그대로:
 *   - "랜딩 페이지 읽어보니까 나도 모르겠어" → 어려운 말·추상적인 말을 전부 뺀다.
 *     동네 사장님(인테리어·병원·학원·식당)이 3초에 알아듣는 문장만 쓴다.
 *   - "Simple is the best" → 한 화면에 한 가지 메시지. 섹션·박스·설명을 절반 이상 덜어 낸다.
 *   - 가격표는 어디에도 두지 않는다. "무료 시연 먼저, 맞춤 안내"로만 말한다.
 *
 * 화면 순서: 첫 문장 → 왜 손님이 안 오는지 → 직접 시연 → 업종 한 줄 → 지금 돌아가는 곳
 *            → 진행 4단계 → 신청서 → 자주 묻는 질문 → 고지.
 *
 * 디자인: 순백 · 연회색(#F2F4F6) · 블루(#3182F6) 하나. 큰 글씨, 넓은 여백, 둥근 버튼.
 */
export const metadata: Metadata = {
  alternates: { canonical: salesman365Meta.path },
  title: `${salesman365Meta.title} | 24시간 365일 무인 100% 자동화`,
  description:
    "24시간 365일 고객 유입부터 웹 상담·예약·전자계약까지 100% 무인 자동화. 번거로운 전화 대기 없이, 1분 웹 신청서로 바로 도입 접수됩니다.",
  openGraph: {
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],
    title: "24시간 365일 무인 100% 자동화 | 온라인 세일즈맨 삼육오",
    description:
      "고객 유입부터 웹 상담·예약·전자계약까지 100% 무인 자동화. 번거로운 전화 대기 없이, 1분 웹 신청서로 바로 도입 접수됩니다.",
    type: "website",
    url: `https://www.bizaito.com${salesman365Meta.path}`,
  },
  twitter: {
    card: "summary_large_image",
    title: "24시간 365일 무인 100% 자동화 | 온라인 세일즈맨 삼육오",
    description:
      "고객 유입부터 웹 상담·예약·전자계약까지 100% 무인 자동화. 번거로운 전화 대기 없이, 1분 웹 신청서로 바로 도입 접수됩니다.",
    images: ["/brand/og-bizaito.png"],
  },
};

const facts = [
  { value: "365일", note: "알아서 일합니다" },
  { value: "30개 언어", note: "외국 손님도 찾아옵니다" },
  { value: "16곳", note: "지금 돌아가는 중" },
] as const;

const steps = [
  {
    no: "1",
    title: "세 가지만 적기",
    body: "성명·전화번호·이메일. 돈은 안 나갑니다.",
  },
  {
    no: "2",
    title: "구축 상담",
    body: "범위와 금액은 상담에서 먼저 안내합니다. 로고·사진 없어도 저희가 다 세팅합니다.",
  },
  {
    no: "3",
    title: "문의가 오는지 보기",
    body: "세팅이 끝나면 문의가 들어오는지 바로 확인하실 수 있습니다. 새 문의는 카카오톡·문자로 바로 옵니다.",
  },
  {
    no: "4",
    title: "계속하실 때만 계약",
    body: "전자서명으로 끝납니다. 범위와 금액을 확인하신 뒤에만 진행합니다.",
  },
] as const;

const faq = [
  {
    q: "정말 아무것도 안 해도 되나요?",
    a: "네. 준비하실 것은 Gmail 하나입니다. 글 올리기, 손님 응대, 신청서 받기까지 저희가 다 합니다.",
  },
  {
    q: "얼마인가요?",
    a: "비용은 상담에서 업종과 범위에 맞춰 먼저 안내드립니다. 금액을 확인하신 뒤에만 진행하시면 됩니다.",
  },
  {
    q: "언제부터 손님이 오나요?",
    a: "새 사이트는 검색에 잡히기까지 보통 2~6주 걸립니다. 그 뒤에도 순위는 경쟁과 글 양에 따라 달라지므로, 특정 순위나 매출을 약속드리지는 않습니다.",
  },
  {
    q: "그만두면 어떻게 되나요?",
    a: "사이트·도메인·계정은 대표님 이름으로 만들어 드립니다. 그만두시면 글 올리는 것만 멈추고, 쌓인 글과 사이트는 그대로 남습니다.",
  },
] as const;

const disclaimers = [
  "매출과 검색 순위는 시장 상황에 따라 달라지며, 특정 수익을 약속하지 않습니다.",
  "자동으로 올라가는 글은 올리기 전 점검을 거치지만, 중요한 내용은 한 번 더 확인해 주세요.",
  "계약은 휴대폰 본인 확인을 거친 전자서명으로만 진행됩니다. 본인 확인이 안 되면 서명이 끝나지 않습니다.",
  prohibitedIndustryNotice,
] as const;

const primaryButton =
  "inline-flex min-h-[60px] items-center justify-center gap-1.5 rounded-2xl bg-[#3182F6] px-6 py-4 text-[17.5px] font-bold text-white shadow-[0_10px_24px_rgba(49,130,246,0.28)] transition hover:bg-[#1B64DA] active:translate-y-px";
const secondaryButton =
  "inline-flex min-h-[60px] items-center justify-center gap-1.5 rounded-2xl border border-[#E5E8EB] bg-white px-6 py-4 text-[16.5px] font-semibold text-[#4E5968] transition hover:bg-[#F2F4F6]";

export default function Salesman365Page() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: salesman365Meta.title,
    serviceType: "매일 글 올리기·손님 응대·계약서까지 대신하는 무인 운영",
    description:
      "24시간 365일 고객 유입부터 웹 상담·예약·전자계약까지 100% 무인 자동화. 번거로운 전화 대기 없이, 1분 웹 신청서로 바로 도입 접수됩니다.",
    provider: {
      "@type": "Organization",
      name: company.legalName,
      url: "https://www.bizaito.com",
      email: company.email,
    },
    areaServed: "Worldwide",
    url: `https://www.bizaito.com${salesman365Meta.path}`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="min-w-0 overflow-x-hidden bg-white">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <Salesman365Provider>
        {/* ── 첫 화면 ────────────────────────────────────────── */}
        <section className="pt-14 pb-12 sm:pt-20 sm:pb-16">
          <Container>
            <div className="mx-auto max-w-[46rem] text-center">
              <h1 className="text-[2.4rem] font-bold leading-[1.22] tracking-[-0.035em] text-[#191F28] sm:text-[3.6rem] sm:leading-[1.15]">
                24시간 365일
                <br />
                <span className="text-[#3182F6]">무인 100% 자동화</span>
              </h1>

              <p className="mx-auto mt-6 max-w-[32rem] text-[18.5px] font-medium leading-[1.7] text-[#4E5968] sm:text-[20px]">
                밤 11시에 손님이 물어봐도,
                <br className="hidden sm:block" /> 다음 날 아침 계약서까지 와 있습니다.
              </p>

              <p className="mt-4 text-[16.5px] font-semibold text-[#1B64DA]">
                도입 상담 · 구축 견적은 상담에서
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <a className={primaryButton} href="#apply">
                  도입 상담 신청
                </a>
                <a className={secondaryButton} href="#demo">
                  먼저 시연해 보기
                </a>
              </div>
            </div>

            <div className="mx-auto mt-12 grid max-w-[40rem] grid-cols-3 gap-1 rounded-3xl bg-[#F2F4F6] px-2 py-6 sm:mt-14 sm:px-6">
              {facts.map((fact) => (
                <div className="text-center" key={fact.value}>
                  <p className="text-[18px] font-bold tracking-[-0.02em] text-[#191F28] sm:text-[23px]">
                    {fact.value}
                  </p>
                  <p className="mt-1 text-[12.5px] font-medium leading-[1.5] text-[#6B7684] sm:text-[13.5px]">
                    {fact.note}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* ── 왜 손님이 안 오는지 ───────────────────────────────── */}
        <section className="py-14 sm:py-20">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <h2 className="text-[1.9rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#191F28] sm:text-[2.5rem]">
                홈페이지는 있는데
                <br />
                손님이 안 옵니다
              </h2>
              <p className="mt-5 text-[17.5px] font-medium leading-[1.75] text-[#4E5968] sm:text-[18.5px]">
                만들기만 하고 글이 안 올라가면 검색에도 안 나옵니다. 그 일을 저희가 대신합니다. 대표님 손 댈 것 없이, 매일 알아서.
              </p>
            </div>
          </Container>
        </section>

        {/* ── 직접 시연 ─────────────────────────────────────────── */}
        <section className="bg-[#F2F4F6] py-14 sm:py-20" id="demo">
          <Container>
            <div className="mx-auto max-w-[46rem] text-center">
              <p className="text-[15px] font-semibold text-[#3182F6]">실제로 시연해 드립니다</p>
              <h2 className="mt-3 text-[2rem] font-bold leading-[1.25] tracking-[-0.035em] text-[#191F28] sm:text-[2.8rem]">
                업종을 고르고
                <br className="sm:hidden" /> 바로 눌러 보세요
              </h2>
              <p className="mx-auto mt-6 max-w-[36rem] text-[18.5px] font-bold leading-[1.65] text-[#191F28] sm:text-[20px]">
                지금 직접 눌러 보시는 이 과정 자체가, 대표님 사업에 그대로 들어가는 24시간
                무인 시스템입니다.
              </p>
              <p className="mx-auto mt-3 text-[16.5px] font-medium text-[#6B7684]">
                가입도, 결제도 필요 없습니다.
              </p>
            </div>

            <div className="mt-10">
              <Salesman365DemoStage />
            </div>

            <div className="mt-12 text-center">
              <a className={primaryButton} href="#apply">
                도입 상담 신청
              </a>
            </div>
          </Container>
        </section>

        {/* ── 일반 대행과 다릅니다 ───────────────────────────────── */}
        <section className="py-14 sm:py-20" id="compare">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <p className="text-[15px] font-semibold text-[#3182F6]">일반 블로그 대행과 다릅니다</p>
              <h2 className="mt-3 text-[1.9rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#191F28] sm:text-[2.5rem]">
                같은 값을 내도
                <br />
                쌓이는 것이 다릅니다
              </h2>
              <p className="mt-5 text-[17.5px] font-medium leading-[1.75] text-[#4E5968] sm:text-[18.5px]">
                맡기면 끝나는 글 대신, 매일 새로 쌓여 검색에 남는 글을 만듭니다. 아래는 업종에서 흔한 대행 조건과 저희가 실제로 하는 일입니다.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-2">
                <p className="rounded-2xl bg-white px-3 py-2.5 text-center text-[14px] font-bold text-[#6B7684] ring-1 ring-[#E5E8EB]">
                  일반 블로그 대행
                </p>
                <p className="rounded-2xl bg-[#E8F3FF] px-3 py-2.5 text-center text-[14px] font-bold text-[#1B64DA] ring-1 ring-[#BBD8FF]">
                  비자이토
                </p>
              </div>

              <ul className="mt-3 grid gap-3">
                {agencyComparisonCore.map((row) => (
                  <li key={row.id}>
                    <p className="text-[13px] font-bold tracking-[-0.01em] text-[#8B95A1]">{row.label}</p>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <p className="rounded-2xl bg-white px-3.5 py-3 text-[14.5px] font-semibold leading-[1.6] text-[#6B7684] ring-1 ring-[#E5E8EB]">
                        {row.bad}
                      </p>
                      <p className="rounded-2xl bg-[#F2F8FF] px-3.5 py-3 text-[14.5px] font-bold leading-[1.6] text-[#1B64DA] ring-1 ring-[#BBD8FF]">
                        {row.good}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-[13.5px] leading-[1.7] text-[#8B95A1]">{agencyComparisonNote}</p>

              <div className="mt-4 rounded-2xl bg-[#F2F4F6] px-5 py-4">
                <p className="text-[15.5px] font-bold leading-[1.6] text-[#191F28]">{prohibitedIndustryNotice}</p>
                <p className="mt-1 text-[13.5px] leading-[1.7] text-[#6B7684]">{prohibitedIndustries.join(" · ")}</p>
              </div>
            </div>
          </Container>
        </section>

        {/* ── 업종 한 줄 ────────────────────────────────────────── */}
        <section className="py-14 sm:py-20" id="industries">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <p className="text-[22px] font-bold leading-[1.5] tracking-[-0.02em] text-[#191F28] sm:text-[28px]">
                사람 없이 세팅까지 다 해 드립니다.
              </p>
              <p className="mt-4 text-[17.5px] leading-[1.75] text-[#4E5968] sm:text-[18.5px]">
                인테리어, 병원, 학원, 식당, 미용실, 부동산, 청소, 렌탈. 하는 일만 다를 뿐입니다. 업종 말투만
                바꿔서 그대로 만들어 드립니다.
              </p>
            </div>
          </Container>
        </section>

        {/* ── 지금 돌아가는 곳 ──────────────────────────────────── */}
        <section className="bg-[#F2F4F6] py-14 sm:py-20" id="proof">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <h2 className="text-[1.8rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#191F28] sm:text-[2.4rem]">
                16곳이 지금 돌아가고 있습니다
              </h2>
              <p className="mt-4 text-[17px] leading-[1.7] text-[#4E5968]">
                우리가 만든 사이트입니다. 이름을 누르면 직접 열어 보실 수 있습니다.
              </p>

              <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
                {salesman365LiveSites.map((site) => (
                  <li key={site.id}>
                    <a
                      className="flex min-h-[44px] items-center justify-between gap-2 text-[16.5px] font-semibold text-[#191F28] transition hover:text-[#1B64DA]"
                      href={site.url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span className="min-w-0 truncate">{site.name}</span>
                      <span aria-hidden="true" className="shrink-0 text-[13px] text-[#8B95A1]">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        {/* ── 진행 4단계 ───────────────────────────────────────── */}
        <section className="py-14 sm:py-20">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <h2 className="text-[1.9rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#191F28] sm:text-[2.5rem]">
                시작하면 이렇게 됩니다
              </h2>
              <ol className="mt-8 grid gap-2.5">
                {steps.map((step) => (
                  <li className="flex gap-4 rounded-2xl bg-[#F2F4F6] px-5 py-4" key={step.no}>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-white text-[13px] font-bold text-[#3182F6]"
                    >
                      {step.no}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[17.5px] font-bold leading-[1.5] text-[#191F28]">
                        {step.title}
                      </span>
                      <span className="mt-1 block text-[15.5px] leading-[1.7] text-[#4E5968]">
                        {step.body}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Container>
        </section>

        {/* ── 신청서 ───────────────────────────────────────────── */}
        <section className="bg-[#F2F4F6] py-14 sm:py-20" id="apply">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <h2 className="text-[1.9rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#191F28] sm:text-[2.5rem]">
                도입 상담 신청서를 보내 주세요
              </h2>
              <p className="mt-4 text-[17.5px] font-medium leading-[1.75] text-[#4E5968] sm:text-[18.5px]">
                성명·전화번호·이메일, 세 가지만 적어 주세요. 접수된 내용은 담당자 지니가 웹 상담과
                문자·알림톡으로 안내합니다. 상담과 견적 안내까지는 비용이 없습니다.
              </p>

              <div className="mt-8">
                <Salesman365LeadForm />
              </div>
            </div>
          </Container>
        </section>

        {/* ── 자주 묻는 질문 ───────────────────────────────────── */}
        <section className="py-14 sm:py-20">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <h2 className="text-[1.9rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#191F28] sm:text-[2.5rem]">
                자주 묻는 질문
              </h2>
              <div className="mt-7 grid gap-2">
                {faq.map((item) => (
                  <details className="group rounded-2xl bg-[#F2F4F6] px-5 py-4 open:bg-[#E8F3FF]" key={item.q}>
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[16.5px] font-bold leading-[1.55] text-[#191F28]">
                      <span className="min-w-0">{item.q}</span>
                      <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#3182F6] group-open:hidden">
                        +
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 hidden shrink-0 text-[#3182F6] group-open:inline"
                      >
                        −
                      </span>
                    </summary>
                    <p className="mt-2.5 text-[15.5px] leading-[1.75] text-[#4E5968]">{item.a}</p>
                  </details>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                <a className={primaryButton} href="#apply">
                  도입 상담 신청
                </a>
                <Link className={secondaryButton} href="/enterprise">
                  지점이 여러 곳이면
                </Link>
              </div>
            </div>
          </Container>
        </section>

        {/* ── 푸터 바로 위 고지 ─────────────────────────────────── */}
        <section className="bg-[#F2F4F6] py-9">
          <Container>
            <div className="mx-auto max-w-[46rem]">
              <dl className="grid gap-1 text-[12.5px] leading-[1.6] text-[#6B7684] sm:grid-cols-2">
                <div className="flex gap-1.5">
                  <dt className="font-semibold text-[#4E5968]">상호</dt>
                  <dd>{company.legalName}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold text-[#4E5968]">대표</dt>
                  <dd>{company.representative}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold text-[#4E5968]">사업자등록번호</dt>
                  <dd>{company.businessNumber}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold text-[#4E5968]">통신판매업 신고</dt>
                  <dd>{company.mailOrderNumber}</dd>
                </div>
                <div className="flex gap-1.5 sm:col-span-2">
                  <dt className="font-semibold text-[#4E5968]">주소</dt>
                  <dd className="min-w-0">{company.address}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold text-[#4E5968]">이메일</dt>
                  <dd>
                    <a className="underline underline-offset-2" href={`mailto:${company.email}`}>
                      {company.email}
                    </a>
                  </dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold text-[#4E5968]">전화</dt>
                  <dd>{company.phone}</dd>
                </div>
              </dl>

              <ul className="mt-5 grid gap-1.5 border-t border-[#E5E8EB] pt-5">
                {disclaimers.map((line) => (
                  <li className="text-[12.5px] leading-[1.65] text-[#8B95A1]" key={line}>
                    {line}
                  </li>
                ))}
                <li className="text-[12.5px] leading-[1.65] text-[#8B95A1]">
                  비용은 상담에서 정해지며 부가세를 포함해 안내합니다. 광고 문자는 동의한 분에게만 보냅니다.
                </li>
              </ul>
            </div>
          </Container>
        </section>
      </Salesman365Provider>
    </div>
  );
}
