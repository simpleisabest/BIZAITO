import Link from "next/link";

import { Container } from "@/components/ui";
import { AFFILIATE_DISCLOSURE } from "@/config/affiliate-partners";

import "./curated.css";
import type { CuratedTool } from "@/config/store-curated";

/**
 * 해외 AI·업무툴 한국어 상세 페이지 (2026-12-17 대표님 지시).
 *
 * 와디즈형 순서를 그대로 따른다.
 *  ① 강한 첫 문장 → ② 한국 사업자가 겪는 문제 공감 → ③ 기능·사용 흐름
 *  → ④ 추천 대상 → ⑤ 가격·무료 체험(맨 마지막) → ⑥ 공식 제휴 링크 CTA
 *
 * 원칙
 * - 라이트(순백)가 기본이다. 어두운 히어로를 쓰지 않는다.
 * - 확인되지 않은 수치·후기·수익 보장을 만들지 않는다. 가격은 확인일과 함께 적는다.
 * - 외부 링크는 `rel="sponsored nofollow noopener noreferrer"` + 새 창, 제휴 고지를 같은 영역에 둔다.
 */
export function CuratedToolDetail({ tool }: { tool: CuratedTool }) {
  const priceSummary = tool.priceLabel;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${tool.nameEn} (${tool.name})`,
    description: tool.cardSummary,
    brand: { "@type": "Brand", name: tool.nameEn },
    ...(tool.offerPriceUsd === undefined
      ? {}
      : {
          offers: {
            "@type": "Offer",
            price: tool.offerPriceUsd,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `https://www.bizaito.com/store/${tool.slug}`,
          },
        }),
  };

  return (
    <div className="store-market curated-detail min-w-0 bg-white pb-28 sm:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      {/* ① 첫 문장 — 무엇을 바꾸는 도구인지 한 줄로 */}
      <section className="curated-hero border-b border-[#eef1f7] bg-[linear-gradient(180deg,#f7f9fd_0%,#ffffff_82%)]">
        <Container className="pt-5 pb-7 sm:pt-7 sm:pb-10">
          <nav aria-label="위치" className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#7b8798]">
            <Link className="underline underline-offset-2 hover:text-[#0F172A]" href="/store">
              스토어
            </Link>
            <span aria-hidden="true">›</span>
            <span className="text-[#4b5a72]">해외 AI·업무툴</span>
            <span aria-hidden="true">›</span>
            <span className="text-[#0F172A]">{tool.name}</span>
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#eef3ff] px-3 py-1 text-[11px] font-black text-[#1d4ed8]">{tool.tag}</span>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#4b5a72] ring-1 ring-inset ring-[#e3e9f2]">
              {tool.officialHost} · 영어 기반
            </span>
            <span className="rounded-full bg-[#fff7ef] px-3 py-1 text-[11px] font-black text-[#b45309] ring-1 ring-inset ring-[#ffd9bd]">
              제휴 링크 포함
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#4b5a72] ring-1 ring-inset ring-[#e3e9f2]">
              공식 가격 확인 {tool.verifiedAt}
            </span>
          </div>

          <h1 className="mt-4 max-w-[46rem] break-keep text-[1.85rem] font-black leading-[1.24] tracking-[-0.02em] text-[#0F172A] sm:text-[2.55rem]">
            {tool.hook}
          </h1>
          <p className="mt-2 text-[13px] font-black tracking-[0.04em] text-[#2b4bd0]">
            {tool.nameEn} · {tool.name}
          </p>
          <p className="mt-3 max-w-[44rem] break-keep text-[15px] leading-7 text-[#5b6779] sm:text-[17px] sm:leading-8">
            {tool.hookSub}
          </p>

          <ul className="mt-5 flex flex-wrap gap-1.5">
            {tool.highlights.map((highlight) => (
              <li
                className="rounded-xl bg-white px-3 py-2 text-[12.5px] font-bold text-[#0F172A] ring-1 ring-inset ring-[#e3e9f2]"
                key={highlight}
              >
                {highlight}
              </li>
            ))}
          </ul>

          <dl className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {tool.facts.map((fact) => (
              <div className="rounded-2xl border border-[#e3e9f2] bg-white px-4 py-3" key={fact.label}>
                <dt className="text-[11.5px] font-bold tracking-[0.04em] text-[#8b98ab]">{fact.label}</dt>
                <dd className="mt-0.5 break-keep text-[16px] font-black text-[#0F172A]">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <a
              className="interactive-button inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-[#FF6F0F] px-5 text-[15px] font-black text-white hover:brightness-95"
              href={tool.affiliateUrl}
              rel="sponsored nofollow noopener noreferrer"
              target="_blank"
            >
              {tool.ctaLabel}
              <span aria-hidden="true">↗</span>
              <span className="sr-only">새 창에서 열립니다</span>
            </a>
            <span className="text-[12px] leading-5 text-[#7b8798]">
              {priceSummary} · 결제·가입은 {tool.officialHost}에서 이뤄집니다
            </span>
          </div>

          <div className="mt-4 rounded-2xl border border-[#eef1f7] bg-[#fbfcfe] px-4 py-3">
            <p className="text-[11.5px] font-black tracking-[0.08em] text-[#2b4bd0]">비자이토가 고른 이유</p>
            <p className="mt-1 break-keep text-[13px] leading-6 text-[#4b5a72]">{tool.whyPicked}</p>
          </div>
        </Container>
      </section>

      {/* ② 문제 공감 */}
      <section aria-labelledby="curated-pain" className="pt-8 sm:pt-10">
        <Container>
          <h2 className="text-[22px] font-black tracking-tight text-[#0F172A] sm:text-[26px]" id="curated-pain">
            이런 일, 익숙하지 않으세요?
          </h2>
          <p className="mt-1.5 break-keep text-[13.5px] leading-6 text-[#64748b]">
            도구가 부족해서가 아니라, 흩어져 있어서 생기는 일들입니다.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {tool.pains.map((pain, index) => (
              <li className="rounded-[18px] border border-[#e3e9f2] bg-white p-5" key={pain.title}>
                <span className="grid size-8 place-items-center rounded-xl bg-[#fbe9e7] text-[12px] font-black text-[#b3261e]">
                  {index + 1}
                </span>
                <h3 className="mt-3 break-keep text-[16px] font-black leading-6 text-[#0F172A]">{pain.title}</h3>
                <p className="mt-1.5 break-keep text-[13.5px] leading-6 text-[#5b6779]">{pain.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ③ 무엇을 해 주는 도구인가 */}
      <section aria-labelledby="curated-features" className="pt-9 sm:pt-12">
        <Container>
          <h2 className="text-[22px] font-black tracking-tight text-[#0F172A] sm:text-[26px]" id="curated-features">
            무엇을 해 주는 도구인가
          </h2>
          <p className="mt-1.5 break-keep text-[13.5px] leading-6 text-[#64748b]">
            기능은 공식 안내에 적힌 것만 옮겼습니다. 없는 기능은 약속하지 않습니다.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {tool.features.map((feature) => (
              <li className="rounded-[18px] border border-[#e3e9f2] bg-[#fbfcfe] p-5" key={feature.title}>
                <h3 className="break-keep text-[16px] font-black leading-6 text-[#0F172A]">{feature.title}</h3>
                <p className="mt-1.5 break-keep text-[13.5px] leading-6 text-[#4b5a72]">{feature.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ④ 실제 사용 흐름 */}
      <section aria-labelledby="curated-flow" className="pt-9 sm:pt-12">
        <Container>
          <h2 className="text-[22px] font-black tracking-tight text-[#0F172A] sm:text-[26px]" id="curated-flow">
            실제로는 이렇게 씁니다
          </h2>
          <p className="mt-1.5 break-keep text-[13.5px] leading-6 text-[#64748b]">
            가입부터 첫 결과물까지, 순서대로 네 단계입니다.
          </p>
          <ol className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {tool.flow.map((step, index) => (
              <li className="rounded-[18px] border border-[#e3e9f2] bg-white p-4" key={step.title}>
                <p className="text-[11px] font-black tracking-[0.12em] text-[#2b4bd0]">STEP {index + 1}</p>
                <h3 className="mt-1.5 break-keep text-[15px] font-black text-[#0F172A]">{step.title}</h3>
                <p className="mt-1 break-keep text-[13px] leading-6 text-[#5b6779]">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ⑤ 누구에게 맞고, 누구에게는 아직 */}
      <section aria-labelledby="curated-audience" className="pt-9 sm:pt-12">
        <Container>
          <h2 className="text-[22px] font-black tracking-tight text-[#0F172A] sm:text-[26px]" id="curated-audience">
            누구에게 맞고, 누구에게는 아직일까요
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="curated-good rounded-[18px] border border-[#d9f0e3] bg-[#f5fdf8] p-5">
              <p className="text-[11px] font-black tracking-[0.1em] text-[#15803d]">이런 분께 맞습니다</p>
              <ul className="mt-2.5 grid gap-2">
                {tool.audience.forWhom.map((item) => (
                  <li className="flex gap-2 break-keep text-[13.5px] font-semibold leading-6 text-[#14532d]" key={item}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 font-black text-[#15803d]">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="curated-warn rounded-[18px] border border-[#f0e2d9] bg-[#fffaf6] p-5">
              <p className="text-[11px] font-black tracking-[0.1em] text-[#b45309]">이런 경우에는 아직입니다</p>
              <ul className="mt-2.5 grid gap-2">
                {tool.audience.notForWhom.map((item) => (
                  <li className="flex gap-2 break-keep text-[13.5px] leading-6 text-[#7c3f0f]" key={item}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 font-black text-[#b45309]">
                      –
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* ⑥ 가격·무료 체험 — 언제나 맨 마지막 */}
      <section aria-labelledby="curated-pricing" className="pt-9 sm:pt-12">
        <Container>
          <div className="rounded-[22px] border border-[#e3e9f2] bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-[22px] font-black tracking-tight text-[#0F172A] sm:text-[26px]" id="curated-pricing">
                  공식 가격과 무료 체험
                </h2>
                <p className="mt-1 text-[12.5px] font-bold text-[#8b98ab]">
                  {tool.verifiedAt} 확인 · 달러(USD) 결제 · {tool.officialHost} 기준
                </p>
              </div>
              <span className="rounded-full bg-[#fff2e6] px-3 py-1 text-[12px] font-black text-[#b64b00]">{priceSummary}</span>
            </div>

            <ul className="mt-4 grid gap-2">
              {tool.pricing.rows.map((row) => (
                <li
                  className="grid gap-1 rounded-2xl border border-[#eef1f7] bg-[#fbfcfe] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3"
                  key={row.plan}
                >
                  <div className="min-w-0">
                    <p className="break-keep text-[14.5px] font-black text-[#0F172A]">{row.plan}</p>
                    <p className="mt-0.5 break-keep text-[12.5px] leading-5 text-[#5b6779]">{row.note}</p>
                  </div>
                  <p className="text-[15px] font-black tracking-tight text-[#0F172A] sm:text-right">{row.price}</p>
                </li>
              ))}
            </ul>

            <ul className="mt-4 grid gap-1.5">
              {tool.pricing.notes.map((note) => (
                <li className="break-keep text-[12px] leading-5 text-[#7b8798]" key={note}>
                  · {note}
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <a
                className="interactive-button inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF6F0F] px-5 text-[15.5px] font-black text-white hover:brightness-95 sm:w-auto"
                href={tool.affiliateUrl}
                rel="sponsored nofollow noopener noreferrer"
                target="_blank"
              >
                {tool.ctaLabel}
                <span aria-hidden="true">↗</span>
                <span className="sr-only">새 창에서 열립니다</span>
              </a>
              <p className="mt-2.5 break-keep text-[11.5px] leading-5 text-[#8b98ab]">
                버튼을 누르면 {tool.officialHost} 공식 페이지가 새 창으로 열립니다. 가입·결제·환불은 그 사이트의 조건을
                따르며, 비자이토는 판매자가 아닙니다.
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-[#e3e9f2] bg-[#f8fafc] px-4 py-3">
              <p className="text-[11px] font-black tracking-[0.08em] text-[#2b4bd0]">제휴 고지</p>
              <p className="mt-1 break-keep text-[12px] leading-5 text-[#4b5a72]">{AFFILIATE_DISCLOSURE}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* ⑦ 자주 묻는 질문 */}
      <section aria-labelledby="curated-faq" className="pt-9 sm:pt-12">
        <Container>
          <h2 className="text-[22px] font-black tracking-tight text-[#0F172A] sm:text-[26px]" id="curated-faq">
            사기 전에 확인하세요
          </h2>
          <dl className="mt-4 grid gap-2.5">
            {tool.faqs.map((faq) => (
              <div className="rounded-[18px] border border-[#e3e9f2] bg-white p-4 sm:p-5" key={faq.question}>
                <dt className="break-keep text-[14.5px] font-black leading-6 text-[#0F172A]">Q. {faq.question}</dt>
                <dd className="mt-1.5 break-keep text-[13.5px] leading-6 text-[#5b6779]">{faq.answer}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eef1f7] bg-[#fbfcfe] px-4 py-3">
            <p className="break-keep text-[12px] leading-5 text-[#7b8798]">
              가격·기능·환불 조건은 바뀔 수 있습니다. 최종 조건은 {tool.officialHost}의 안내가 기준입니다.
            </p>
            <Link
              className="inline-flex min-h-9 items-center rounded-xl border border-[#d5dce7] bg-white px-3.5 text-[12.5px] font-bold text-[#0F172A] hover:border-[#0F172A]"
              href="/store"
            >
              다른 도구 보기
            </Link>
          </div>
        </Container>
      </section>

      {/* 모바일 하단 고정 CTA */}
      <div className="curated-bottom-bar fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e9f2] bg-white/95 px-4 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur sm:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-[#8b98ab]">{tool.name}</p>
            <p className="truncate text-[13px] font-black text-[#0F172A]">{priceSummary}</p>
          </div>
          <a
            className="interactive-button ml-auto inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6F0F] px-4 text-[13.5px] font-black text-white"
            href={tool.affiliateUrl}
            rel="sponsored nofollow noopener noreferrer"
            target="_blank"
          >
            공식 사이트 열기
            <span aria-hidden="true" className="ml-1">
              ↗
            </span>
            <span className="sr-only">새 창에서 열립니다</span>
          </a>
        </div>
      </div>
    </div>
  );
}
