import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { cloudtemReferralUrl } from "@/config/family-sites";

import { CloudtemConsultForm } from "./consult-form";

const pageDescription =
  "직원 월급 0원! 잠든 사이 상품등록·홍보까지 AI가 대신하는 클라우드템 AI 쇼핑몰. 무료(0원) 체험으로 먼저 확인하고, 무료 세팅 상담을 신청하세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/cloudtem" },
  title: "클라우드템 AI 쇼핑몰 무료 체험",
  description: pageDescription,
  openGraph: {
    description: pageDescription,
    title: "클라우드템 AI 쇼핑몰 · 직원 월급 0원, 잠든 사이 자동화",
    type: "website",
  },
};

const nightShift = [
  { time: "00:00", title: "상품 수집", line: "팔 만한 상품 후보를 모아 목록으로 정리" },
  { time: "02:00", title: "쇼핑몰 등록", line: "상품명·옵션·이미지를 쇼핑몰 형식에 맞춰 등록" },
  { time: "05:00", title: "홍보 영상", line: "상품 소개 영상과 SNS 게시물 초안 제작" },
  { time: "07:00", title: "SNS 홍보", line: "채널별 게시물 예약과 반복 발행" },
] as const;

const jobs = [
  {
    job: "상품 등록",
    pain: "상품 하나 올리는 데 사진 자르고, 문구 다듬고, 옵션 정리하느라 반나절",
    solution: "상품 수집 → 쇼핑몰 등록을 AI 브라우저가 반복",
    tone: "bg-[#e0f2fe] text-[#075985]",
  },
  {
    job: "홍보",
    pain: "영상 편집과 SNS 업로드까지 손이 모자라 결국 며칠 미룸",
    solution: "상품 소개 영상과 SNS 홍보 문구를 만들어 발행까지 연결",
    tone: "bg-[#ede9fe] text-[#5b21b6]",
  },
  {
    job: "확인",
    pain: "등록이 됐는지, 홍보가 나갔는지 하나씩 열어 봐야 함",
    solution: "작업 결과를 한 화면에서 확인하고 필요한 것만 손보기",
    tone: "bg-[#ffedd5] text-[#9a3412]",
  },
] as const;

const trialSteps = [
  {
    step: "01",
    title: "무료(0원) 체험 시작",
    line: "추천 링크로 들어가 클라우드템 AI 쇼핑몰을 무료로 열어 봅니다.",
  },
  {
    step: "02",
    title: "무료 세팅 상담",
    line: "파는 상품과 쇼핑몰 상황을 확인하고, 자동화 범위를 함께 정합니다.",
  },
  {
    step: "03",
    title: "내 쇼핑몰에 적용",
    line: "체험으로 확인한 흐름을 내 쇼핑몰에 맞춰 세팅합니다.",
  },
] as const;

const faqs = [
  {
    question: "무료 체험은 정말 0원인가요?",
    answer:
      "네. 이 페이지에서 안내하는 체험은 0원으로 시작합니다. 정식 이용 조건과 비용은 체험과 상담을 마친 뒤 안내드리며, 먼저 결제를 요구하지 않습니다.",
  },
  {
    question: "쇼핑몰이 없어도 시작할 수 있나요?",
    answer:
      "쇼핑몰이 없는 분은 상담에서 판매할 상품과 플랫폼을 함께 정합니다. 이미 운영 중인 쇼핑몰이 있다면 현재 구조에 맞춰 자동화 범위를 잡습니다.",
  },
  {
    question: "어떤 상품이든 등록할 수 있나요?",
    answer:
      "아닙니다. 판매가 허용된 상품인지, 이미지와 문구의 권리가 문제없는지 확인이 필요합니다. 확인되지 않은 상품은 등록하지 않습니다.",
  },
  {
    question: "직원을 완전히 대체하나요?",
    answer:
      "반복 업무를 줄이는 도구입니다. 상품 선택, 가격, 고객 응대의 판단은 사람이 합니다. AI가 만든 결과도 발행 전에 확인하는 것을 권합니다.",
  },
  {
    question: "상담은 어떻게 받나요?",
    answer: `이 페이지의 신청서를 카카오톡 채널(${company.kakaoChannelUrl})로 보내시거나 ${company.phone}으로 전화 주세요. 영업일 기준 순서대로 연락드립니다.`,
  },
] as const;

function CloudtemPage() {
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#e0f2fe_0%,#f8fbff_38%,#ffffff_100%)] pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <section className="pt-10 sm:pt-16">
        <Container>
          <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:items-center">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#0369a1]">
                CLOUDTEM · AI 쇼핑몰 자동화
              </p>
              <h1 className="mt-4 text-[2.1rem] font-black leading-[1.14] tracking-tight text-[#0b2540] sm:text-5xl lg:text-[3.5rem]">
                직원 월급 0원!
                <br />
                잠든 사이 상품등록·홍보까지
                <br />
                <span className="bg-[linear-gradient(120deg,#0284c7_0%,#2563eb_55%,#7c3aed_100%)] bg-clip-text text-transparent">
                  100% AI가 다 합니다
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[#334155] sm:text-lg sm:leading-8">
                상품을 고르고, 쇼핑몰에 올리고, 영상과 SNS로 알리는 일. 클라우드템 AI 쇼핑몰은 이
                반복을 AI에게 맡깁니다. 먼저 <strong className="font-bold text-[#0b2540]">무료(0원)</strong>{" "}
                체험으로 내 쇼핑몰에서 확인해 보세요.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  className="interactive-button inline-flex min-h-14 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[#0284c7] bg-[#0284c7] px-7 py-4 text-base font-black text-white shadow-lg shadow-sky-600/20 hover:brightness-95"
                  href={cloudtemReferralUrl}
                  rel="sponsored noopener noreferrer"
                  target="_blank"
                >
                  무료(0원) AI 쇼핑몰 체험하기
                  <span aria-hidden="true">→</span>
                </a>
                <a
                  className="interactive-button inline-flex min-h-14 items-center justify-center rounded-[var(--radius-button)] border border-[#0b2540]/15 bg-white px-7 py-4 text-base font-bold text-[#0b2540] shadow-sm hover:bg-[#f1f5f9]"
                  href="#consult"
                >
                  무료 세팅 상담 신청
                </a>
              </div>

              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#475569]">
                <span className="rounded-full border border-[#0284c7]/20 bg-white px-3 py-1 text-xs font-bold text-[#0369a1]">
                  체험 0원
                </span>
                <span className="rounded-full border border-[#0284c7]/20 bg-white px-3 py-1 text-xs font-bold text-[#0369a1]">
                  상품등록 + 홍보 자동화
                </span>
                <span className="rounded-full border border-[#0284c7]/20 bg-white px-3 py-1 text-xs font-bold text-[#0369a1]">
                  정식 이용 조건은 상담에서
                </span>
              </p>

              <p className="mt-4 max-w-xl text-xs leading-5 text-[#64748b]">
                이 링크는 BIZAITO의 추천(제휴) 링크입니다. 링크를 통해 가입하면 BIZAITO에 소정의
                수수료가 지급될 수 있습니다.
              </p>
            </div>

            <div className="min-w-0 rounded-[1.4rem] border border-[#bae6fd] bg-white p-5 shadow-xl shadow-sky-900/5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-black text-[#0b2540]">잠든 사이, 자동화 3교대</p>
                <span className="rounded-full bg-[#e0f2fe] px-2.5 py-1 text-[11px] font-bold text-[#0369a1]">
                  하루 예시
                </span>
              </div>
              <ol className="mt-4 space-y-2.5">
                {nightShift.map((item) => (
                  <li className="flex min-w-0 items-start gap-3 rounded-xl bg-[#f8fbff] p-3" key={item.time}>
                    <span className="w-12 shrink-0 rounded-lg bg-[#0b2540] px-1.5 py-1 text-center text-[11px] font-bold text-white">
                      {item.time}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-[#0b2540]">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-[#475569]">{item.line}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-[11px] leading-5 text-[#64748b]">
                위 시간은 자동화 흐름을 설명하기 위한 예시입니다. 실제 동작 순서와 범위는 쇼핑몰
                설정에 따라 달라집니다.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="jobs-title" className="mt-14 sm:mt-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.18em] text-[#0369a1]">WHY AUTOMATION</p>
            <h2 id="jobs-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
              사람을 뽑기 전에, 반복을 먼저 정리합니다
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#475569] sm:text-base">
              쇼핑몰이 커질수록 늘어나는 건 매출만이 아니라 반복 업무입니다. 클라우드템은 그
              반복을 AI에게 넘기는 방식으로 시작합니다.
            </p>
          </div>

          <div className="mt-8 grid min-w-0 gap-4 lg:grid-cols-3">
            {jobs.map((item) => (
              <article
                className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-[#e2e8f0] bg-white p-5 shadow-sm"
                key={item.job}
              >
                <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-bold ${item.tone}`}>
                  {item.job}
                </span>
                <p className="mt-4 text-sm leading-6 text-[#64748b] line-through decoration-[#cbd5e1]">
                  {item.pain}
                </p>
                <p className="mt-3 text-base font-bold leading-6 text-[#0b2540]">{item.solution}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="trial-title" className="mt-14 border-t border-[#e2e8f0] bg-white py-14 sm:mt-20">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#0284c7]">FREE START</p>
              <h2 id="trial-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
                결제부터 하지 않습니다.
                <br />
                0원 체험으로 먼저 확인하세요
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#475569] sm:text-base">
                클라우드템은 AI 쇼핑몰을 무료로 열어 보고, 내 상품으로 어디까지 자동화되는지
                확인한 뒤 정식 이용을 결정하는 방식입니다. 체험 단계에서는 비용이 들지 않습니다.
              </p>
              <a
                className="interactive-button mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[#0284c7] bg-[#0284c7] px-6 py-3 text-sm font-bold text-white hover:brightness-95"
                href={cloudtemReferralUrl}
                rel="sponsored noopener noreferrer"
                target="_blank"
              >
                무료(0원) AI 쇼핑몰 체험하기
                <span aria-hidden="true">→</span>
              </a>
              <p className="mt-3 text-xs leading-5 text-[#64748b]">
                새 창에서 클라우드템 AI 쇼핑몰로 이동합니다. BIZAITO 추천(제휴) 링크입니다.
              </p>
            </div>

            <ol className="grid min-w-0 gap-3">
              {trialSteps.map((item) => (
                <li className="flex min-w-0 gap-4 rounded-[var(--radius-card)] border border-[#e2e8f0] bg-[#f8fbff] p-5" key={item.step}>
                  <span className="text-lg font-black text-[#0284c7]">{item.step}</span>
                  <span className="min-w-0">
                    <span className="block text-base font-bold text-[#0b2540]">{item.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-[#475569]">{item.line}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section aria-labelledby="consult-title" className="mt-14 sm:mt-20" id="consult">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#0284c7]">SETUP CONSULTING</p>
              <h2 id="consult-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
                무료 세팅 상담에서 정하는 것
              </h2>
              <ul className="mt-5 space-y-3">
                {[
                  "지금 팔 수 있는 상품군과 팔 수 없는 상품 구분",
                  "쇼핑몰 구조와 자동화 범위 (상품등록·영상·SNS)",
                  "하루에 확보해야 하는 확인 시간과 담당자",
                  "정식 이용 조건과 일정",
                ].map((item) => (
                  <li className="flex gap-3 text-sm leading-6 text-[#334155]" key={item}>
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-[#0284c7]" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-4">
                <p className="text-sm font-bold text-[#0b2540]">상담은 비자이토가 직접 받습니다</p>
                <p className="mt-1 text-sm leading-6 text-[#475569]">
                  {company.legalName} · {company.phone} ·{" "}
                  <a className="font-semibold text-[#0369a1] hover:underline" href={company.kakaoChannelUrl} rel="noopener noreferrer" target="_blank">
                    카카오톡 채널
                  </a>
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#e2e8f0] bg-white p-4">
                <p className="text-sm font-bold text-[#0b2540]">체험·상담 이후에 안내하는 심화 과정</p>
                <p className="mt-1 text-sm leading-6 text-[#475569]">
                  클라우드템 창업반은 쇼핑몰을 직접 운영하며 상품 구성과 수익 구조까지 설계하는
                  심화 과정입니다. 무료 체험과 상담을 마친 분께 일정과 조건을 개별 안내합니다.
                </p>
              </div>
            </div>

            <CloudtemConsultForm />
          </div>
        </Container>
      </section>

      <section aria-labelledby="faq-title" className="mt-14 border-t border-[#e2e8f0] bg-white py-14 sm:mt-20">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 id="faq-title" className="text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
              자주 묻는 질문
            </h2>
            <dl className="mt-6 space-y-3">
              {faqs.map((faq) => (
                <div className="rounded-[var(--radius-card)] border border-[#e2e8f0] bg-[#f8fbff] p-5" key={faq.question}>
                  <dt className="text-sm font-bold text-[#0b2540]">{faq.question}</dt>
                  <dd className="mt-2 text-sm leading-6 text-[#475569]">{faq.answer}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 rounded-[var(--radius-card)] border border-[#e2e8f0] bg-white p-5 text-xs leading-6 text-[#64748b]">
              <p className="font-bold text-[#334155]">안내</p>
              <p className="mt-2">
                클라우드템은 BIZAITO 패밀리 서비스입니다. 이 페이지의 무료 체험 링크는 BIZAITO의
                추천(제휴) 링크이며, 링크를 통해 가입하면 BIZAITO에 소정의 수수료가 지급될 수
                있습니다. 상담은 {company.legalName} {company.representative} 대표가 진행합니다.
              </p>
              <p className="mt-2">
                상품 등록과 홍보의 결과는 판매 상품, 시장 상황, 운영 방식에 따라 달라집니다.
                BIZAITO는 매출이나 수익을 보장하지 않습니다.{" "}
                <Link className="font-semibold text-[#0369a1] hover:underline" href="/market">
                  MARKET에서 다른 솔루션도 확인하기
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

export default CloudtemPage;
