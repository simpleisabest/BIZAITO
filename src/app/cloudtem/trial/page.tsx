import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { FunnelFooter } from "@/components/layout/funnel-footer";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { jsonLd } from "@/lib/seo/structured-data";

import { CloudtemApplyForm } from "./apply-form";

const pageDescription =
  "직원 월급 0원! 잠든 사이 상품등록·홍보까지 AI가 대신하는 클라우드템 AI 쇼핑몰. 무료 체험 신청서를 남기면 0원 체험 링크를 바로 받습니다. 세팅은 셀프 가이드로 진행합니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/cloudtem/trial" },
  title: "직원 월급 0원 · 클라우드템 AI 쇼핑몰 무료 체험",
  description: pageDescription,
  openGraph: {
    description: pageDescription,
    images: [{ alt: "잠든 사이에도 자동으로 상품을 등록하는 AI 쇼핑몰", url: "/images/cloudtem-funnel-hero.png" }],
    title: "직원 월급 0원 · 잠든 사이 자동화",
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

const funnelSteps = [
  {
    step: "01",
    title: "무료 체험 신청서 작성",
    line: "이름·연락처·이메일만 남기면 됩니다. 결제 정보는 받지 않습니다.",
  },
  {
    step: "02",
    title: "0원 체험 링크로 바로 시작",
    line: "신청 직후 다음 화면에서 클라우드템 AI 쇼핑몰을 0원으로 열 수 있는 링크를 드립니다.",
  },
  {
    step: "03",
    title: "셀프 세팅 가이드로 적용",
    line: "가이드 순서대로 상품군과 자동화 범위를 정해 내 쇼핑몰에 적용합니다.",
  },
] as const;

const faqs = [
  {
    question: "무료 체험은 정말 0원인가요?",
    answer:
      "네. 신청서를 남기면 바로 0원으로 시작하는 체험 링크가 나옵니다. 체험 단계에서는 먼저 결제를 요구하지 않습니다.",
  },
  {
    question: "신청하면 전화가 오나요?",
    answer:
      "아니요. 비자이토는 100% 셀프 자동화로 운영하며 전화·카카오톡 상담을 하지 않습니다. 신청 내용은 자동 접수되고, 다음 안내는 적어 주신 이메일로 보냅니다.",
  },
  {
    question: "쇼핑몰이 없어도 시작할 수 있나요?",
    answer:
      "쇼핑몰이 없는 분은 셀프 세팅 가이드에서 판매할 상품과 플랫폼을 정하는 순서부터 시작합니다. 이미 운영 중인 쇼핑몰이 있다면 현재 구조에 맞춰 자동화 범위를 잡습니다.",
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
] as const;

export default function CloudtemPage() {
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
    <div className="min-w-0 bg-white pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(faqStructuredData) }}
        type="application/ld+json"
      />

      <div className="border-b border-[#e2e8f0] bg-white">
        <Container className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-1.5">
          <Logo />
          <p className="rounded-full border border-[#bae6fd] bg-[#f0f9ff] px-3 py-1 text-[11px] font-bold text-[#0369a1]">
            100% 셀프 자동화 · 전화 상담 없음
          </p>
        </Container>
      </div>

      <section className="overflow-hidden bg-[#071a2f]">
        <Container className="py-10 sm:py-14 lg:py-16">
          <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(20rem,0.98fr)] lg:items-center">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#7dd3fc]">
                CLOUDTEM · AI 쇼핑몰 자동화
              </p>
              <h1 className="mt-4 break-keep text-[2rem] font-black leading-[1.16] tracking-tight text-white sm:text-[2.7rem] lg:text-[3.1rem]">
                직원 월급 0원!
                <br />
                잠든 사이 상품등록·홍보까지
                <br />
                <span className="bg-[linear-gradient(120deg,#7dd3fc_0%,#93c5fd_50%,#c4b5fd_100%)] bg-clip-text text-transparent">
                  100% AI가 다 합니다
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[#cbd5e1] sm:text-lg sm:leading-8">
                상품을 고르고, 쇼핑몰에 올리고, 영상과 SNS로 알리는 일. 클라우드템 AI 쇼핑몰은 이
                반복을 AI에게 맡깁니다. 신청서를 남기면{" "}
                <strong className="font-bold text-white">0원 체험 링크</strong>를 바로 받아 내
                쇼핑몰에서 확인할 수 있습니다.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  className="interactive-button inline-flex min-h-14 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[#38bdf8] bg-[#38bdf8] px-7 py-4 text-base font-black text-[#071a2f] shadow-lg shadow-sky-500/25 hover:brightness-95"
                  href="#apply"
                >
                  무료 체험 신청하기
                  <span aria-hidden="true">→</span>
                </a>
                <Link
                  className="interactive-button inline-flex min-h-14 items-center justify-center rounded-[var(--radius-button)] border border-white/25 bg-white/5 px-7 py-4 text-base font-bold text-white hover:bg-white/10"
                  href="/faq#cloudtem"
                >
                  자주 묻는 질문
                </Link>
              </div>

              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#94a3b8]">
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-[#e0f2fe]">
                  체험 0원
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-[#e0f2fe]">
                  상품등록 + 홍보 자동화
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-[#e0f2fe]">
                  셀프 세팅
                </span>
              </p>
            </div>

            <figure className="min-w-0">
              <div className="overflow-hidden rounded-[1.4rem] border border-white/15 shadow-2xl shadow-black/40">
                <Image
                  alt="한 남성이 잠든 사이 침대 옆 노트북에서 AI 쇼핑몰이 상품을 등록하고 있다"
                  className="h-auto w-full"
                  height={1024}
                  priority
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  src="/images/cloudtem-funnel-hero.png"
                  width={1536}
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-[#94a3b8]">
                잠든 사이에도 쇼핑몰은 돌아갑니다. 위 화면은 자동화 흐름을 설명하기 위한 이미지입니다.
              </figcaption>
            </figure>
          </div>
        </Container>
      </section>

      <section aria-labelledby="jobs-title" className="py-14 sm:py-20">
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

      <section aria-labelledby="workflow-title" className="border-t border-[#e2e8f0] bg-[#f8fbff] py-14 sm:py-20">
        <Container>
          <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
            <figure className="min-w-0">
              <div className="overflow-hidden rounded-[1.4rem] border border-[#bae6fd] bg-white shadow-xl shadow-sky-900/5">
                <Image
                  alt="상품 수집, 쇼핑몰 등록, SNS 홍보, 배송까지 AI가 연결하는 자동화 구조를 표현한 이미지"
                  className="h-auto w-full"
                  height={1024}
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  src="/images/cloudtem-funnel-workflow.png"
                  width={1536}
                />
              </div>
              <figcaption className="mt-3 text-xs leading-5 text-[#64748b]">
                상품 수집 → 쇼핑몰 등록 → 영상·SNS 홍보로 이어지는 자동화 구조입니다. 실제 동작
                범위는 쇼핑몰 설정에 따라 달라집니다.
              </figcaption>
            </figure>

            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#0284c7]">AUTOMATION SHIFT</p>
              <h2 id="workflow-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
                잠든 사이, 자동화 3교대
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#475569] sm:text-base">
                밤사이 상품을 모으고, 등록하고, 홍보 문구와 영상을 만듭니다. 아침에 확인해야 할
                일만 남깁니다.
              </p>

              <ol className="mt-6 space-y-2.5">
                {nightShift.map((item) => (
                  <li className="flex min-w-0 items-start gap-3 rounded-xl border border-[#e2e8f0] bg-white p-3" key={item.time}>
                    <span className="w-14 shrink-0 rounded-lg bg-[#0b2540] px-1.5 py-1 text-center text-[11px] font-bold text-white">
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

      <section aria-labelledby="steps-title" className="py-14 sm:py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.18em] text-[#0284c7]">HOW IT WORKS</p>
            <h2 id="steps-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
              신청에서 시작까지 세 단계
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#475569] sm:text-base">
              상담이나 설치 요청 없이, 신청서를 남기면 0원 체험 링크가 나옵니다. 세팅도 가이드를
              따라 직접 진행합니다.
            </p>
          </div>
          <ol className="mt-8 grid min-w-0 gap-3 lg:grid-cols-3">
            {funnelSteps.map((item) => (
              <li className="flex min-w-0 gap-4 rounded-[var(--radius-card)] border border-[#e2e8f0] bg-[#f8fbff] p-5" key={item.step}>
                <span className="text-lg font-black text-[#0284c7]">{item.step}</span>
                <span className="min-w-0">
                  <span className="block text-base font-bold text-[#0b2540]">{item.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-[#475569]">{item.line}</span>
                </span>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="apply-title" className="border-t border-[#e2e8f0] bg-[#f8fbff] py-14 sm:py-16" id="apply">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#0284c7]">FREE TRIAL APPLY</p>
              <h2 id="apply-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0b2540] sm:text-3xl">
                0원으로 먼저 확인하세요
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#475569] sm:text-base">
                결제부터 하지 않습니다. 신청서를 남기면 클라우드템 AI 쇼핑몰을 무료로 열어 보고, 내
                상품으로 어디까지 자동화되는지 확인한 뒤 정식 이용을 결정할 수 있습니다.
              </p>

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
                <p className="text-sm font-bold text-[#0b2540]">100% 셀프 자동화로 운영합니다</p>
                <p className="mt-1 text-sm leading-6 text-[#475569]">
                  전화·카카오톡 상담은 하지 않습니다. 신청 내용은 자동 접수되며, 다음 안내는 적어
                  주신 이메일로 보냅니다. 세팅 순서와 자주 묻는 질문은{" "}
                  <Link className="font-semibold text-[#0369a1] hover:underline" href="/faq#cloudtem">
                    FAQ
                  </Link>
                  에서 확인할 수 있습니다.
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#e2e8f0] bg-white p-4">
                <p className="text-sm font-bold text-[#0b2540]">창업반은 별도 심화 과정입니다</p>
                <p className="mt-1 text-sm leading-6 text-[#475569]">
                  클라우드템 창업반은 쇼핑몰을 직접 운영하며 상품 구성과 수익 구조까지 설계하는
                  심화 과정입니다. 무료 체험과 셀프 세팅을 마친 분께 일정과 조건을 안내합니다.
                </p>
              </div>
            </div>

            <CloudtemApplyForm />
          </div>
        </Container>
      </section>

      <section aria-labelledby="faq-title" className="border-t border-[#e2e8f0] bg-white py-14 sm:py-16">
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
                클라우드템은 BIZAITO 패밀리 서비스입니다. 무료 체험 링크는 BIZAITO의 추천(제휴)
                링크이며, 링크를 통해 가입하면 BIZAITO에 소정의 수수료가 지급될 수 있습니다.
                신청서 접수와 안내는 {company.legalName}가 자동으로 처리합니다.
              </p>
              <p className="mt-2">
                상품 등록과 홍보의 결과는 판매 상품, 시장 상황, 운영 방식에 따라 달라집니다.
                BIZAITO는 매출이나 수익을 보장하지 않습니다.{" "}
                <Link className="font-semibold text-[#0369a1] hover:underline" href="/store">
                  STORE에서 다른 솔루션도 확인하기
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </section>

      <FunnelFooter />
    </div>
  );
}
