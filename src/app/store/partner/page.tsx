import type { Metadata } from "next";
import Link from "next/link";

import { PartnerConsole } from "@/components/store/partner/partner-console";
import { Container } from "@/components/ui";
import { partnerPolicyRows, partnerFaqs, partnerPrinciples, partnerSteps } from "@/config/partner-content";
import { formatPartnerRate, partnerProducts, partnerProgram } from "@/config/partner";

export const metadata: Metadata = {
  alternates: { canonical: "/store/partner" },
  title: "파트너 포털 · 판매자·마케터",
  description:
    "비자이토 스토어 상품을 소개하고 판매가 일어나면 상품별 20~50%를 받는 1단계 제휴 프로그램. 제휴 링크 만들기, 개인 마케터·사업자 판매자 신청, 월별 정산·세무 요약을 한 화면에서 처리합니다.",
  openGraph: {
    description: "링크 하나로 판매의 20~50%. 1단계 단일 보상 · 개인 3.3% 원천징수 · 월별 정산·세무 요약.",
    images: [{ alt: "링크 하나로, 판매의 20~50% — BIZAITO 파트너 포털", height: 630, url: "/brand/og-store-partner.png", width: 1200 }],
    locale: "ko_KR",
    siteName: "BIZAITO",
    title: "링크 하나로, 판매의 20~50%",
    type: "website",
    url: "/store/partner",
  },
  twitter: {
    card: "summary_large_image",
    description: "1단계 단일 보상 · 개인 3.3% 원천징수 · 월별 세무 요약",
    images: ["/brand/og-store-partner.png"],
    title: "링크 하나로, 판매의 20~50%",
  },
};

export default function StorePartnerPage() {
  const consoleProducts = partnerProducts.map((product) => ({
    category: product.category,
    name: product.name,
    priceKrw: product.priceKrw,
    rate: product.rate,
    rewardNetKrw: product.rewardNetKrw,
    slug: product.slug,
    summary: product.summary,
  }));

  return (
    <div className="min-w-0 bg-white pb-20">
      {/* 포털 머리 — 고객 화면과 확실히 구분되는 남색 밴드 */}
      <section className="bg-[#0F172A] text-white">
        <Container className="py-9 sm:py-12">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-black tracking-[0.16em] text-[#9fb3d1]">
              PARTNER PORTAL
            </span>
            <span className="rounded-full bg-[#1E293B] px-3 py-1 text-[11px] font-bold text-[#cbd5e1]">
              판매자·마케터 전용
            </span>
          </div>
          <h1 className="mt-4 max-w-[46rem] break-keep text-[1.65rem] font-black leading-[1.3] tracking-tight sm:text-[2.4rem]">
            내 링크로 판매되면,
            <br className="sm:hidden" /> <span className="text-[#7fb0ff]">1단계로만</span> 정산합니다
          </h1>
          <p className="mt-3 max-w-[42rem] text-[14px] leading-7 text-[#c7d2e2] sm:text-[15px]">
            비자이토 스토어 상품을 소개하고 판매가 일어나면 상품별{" "}
            <strong className="font-black text-white">
              {formatPartnerRate(partnerProgram.rateMin)}~{formatPartnerRate(partnerProgram.rateMax)}
            </strong>
            를 받습니다. 내가 소개한 1건에만 보상하고, 내 링크로 들어온 사람이 다시 다른 파트너를
            데려와도 그 실적은 나에게 오지 않습니다.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {[
              { label: "상품별 보상", value: `${formatPartnerRate(partnerProgram.rateMin)}~${formatPartnerRate(partnerProgram.rateMax)}` },
              { label: "보상 단계", value: "1단계 단일" },
              { label: "개인 원천징수", value: "3.3%" },
              { label: "정산", value: "매월 10일" },
            ].map((item) => (
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3" key={item.label}>
                <dt className="text-[11px] font-bold tracking-[0.1em] text-[#93a6c4]">{item.label}</dt>
                <dd className="mt-1 text-[17px] font-black text-white">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            <a
              className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl bg-[#FF6F0F] px-5 text-[14px] font-black text-white hover:brightness-95"
              href="#partner-join"
            >
              파트너로 참여하기
            </a>
            <a
              className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 text-[14px] font-bold text-white hover:bg-white/10"
              href="#partner-links"
            >
              링크 먼저 만들어 보기
            </a>
          </div>
        </Container>
      </section>

      {/* 3단계 안내 */}
      <section className="border-b border-[#e8edf5] bg-[#f8fafc]">
        <Container className="py-8 sm:py-10">
          <ol className="grid gap-3 sm:grid-cols-3">
            {partnerSteps.map((step, index) => (
              <li className="rounded-2xl border border-[#e2e8f0] bg-white p-4" key={step.title}>
                <span className="grid size-8 place-items-center rounded-xl bg-[#0F172A] text-[12px] font-black text-white">
                  {index + 1}
                </span>
                <p className="mt-2.5 text-[14px] font-black text-[#0F172A]">{step.title}</p>
                <p className="mt-1 text-[12.5px] leading-6 text-[#5b6779]">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Container className="pt-8 sm:pt-10">
        <PartnerConsole products={consoleProducts} supportEmail={partnerProgram.supportEmail} />
      </Container>

      {/* 운영 원칙 */}
      <section aria-labelledby="partner-principles" className="mt-12 sm:mt-16">
        <Container>
          <h2 className="text-xl font-black tracking-tight text-[#0F172A]" id="partner-principles">
            운영 원칙 — 이 네 가지만 지킵니다
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {partnerPrinciples.map((item) => (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5" key={item.title}>
                <p className="text-[14px] font-black text-[#0F172A]">{item.title}</p>
                <p className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 정책 표 */}
      <section aria-labelledby="partner-policy" className="mt-10">
        <Container>
          <h2 className="text-xl font-black tracking-tight text-[#0F172A]" id="partner-policy">
            정산 조건 한눈에
          </h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-[#e2e8f0]">
            <table className="w-full border-collapse text-[13px]">
              <caption className="sr-only">파트너 프로그램 정산 조건</caption>
              <tbody>
                {partnerPolicyRows.map((row) => (
                  <tr className="border-b border-[#eef2f7] last:border-0" key={row.label}>
                    <th className="w-[38%] bg-[#f8fafc] px-4 py-3 text-left font-bold text-[#334155]" scope="row">
                      {row.label}
                    </th>
                    <td className="px-4 py-3 leading-6 text-[#475569]">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="partner-faq" className="mt-12 sm:mt-16">
        <Container>
          <h2 className="text-xl font-black tracking-tight text-[#0F172A]" id="partner-faq">
            자주 묻는 질문
          </h2>
          <dl className="mt-4 grid gap-4">
            {partnerFaqs.map((faq) => (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5" key={faq.question}>
                <dt className="text-[13.5px] font-black text-[#0F172A]">Q. {faq.question}</dt>
                <dd className="mt-1.5 text-[12.5px] leading-6 text-[#5b6779]">{faq.answer}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] px-5 py-4">
            <div className="min-w-0">
              <p className="text-[13.5px] font-black text-[#0F172A]">결제·정산·세금계산서 문의</p>
              <p className="mt-0.5 text-[12.5px] leading-6 text-[#5b6779]">
                이메일 {partnerProgram.supportEmail} · 카카오톡 채널 ‘비자이토’로 접수해 주세요. 영업일 3일 안에
                답변합니다.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#FEE500] px-4 text-[13px] font-bold text-[#191919] hover:brightness-95"
                href={partnerProgram.kakaoChannelUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                카카오톡 채널 문의
              </a>
              <Link
                className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#cbd5e1] bg-white px-4 text-[13px] font-bold text-[#0F172A] hover:bg-[#f1f5f9]"
                href="/store"
              >
                스토어로 돌아가기
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
