import Link from "next/link";

import { dataGuides, practicePillars } from "@/lib/data/catalog";

export function DataPracticeGrid() {
  return (
    <section aria-labelledby="data-practice-heading">
      <p className="text-xs font-bold tracking-[0.14em] text-primary">PLAYBOOK</p>
      <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl" id="data-practice-heading">공고만으로는 부족할 때</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
        지원사업은 자금을, 마케팅은 손님을, 자동화는 시간을, SEO는 발견을 만듭니다. 네 갈래를 같은 기준으로 점검하세요.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {practicePillars.map((pillar) => (
          <article className="interactive-card flex min-w-0 flex-col rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5" key={pillar.id}>
            <p className="text-[11px] font-bold tracking-[0.14em] text-primary">{pillar.eyebrow}</p>
            <h3 className="mt-1.5 text-base font-bold leading-6 text-foreground">{pillar.title}</h3>
            <p className="mt-1.5 text-xs leading-5 text-text-secondary">{pillar.summary}</p>
            <ul className="mt-3 space-y-1">
              {pillar.bullets.map((bullet) => (
                <li className="flex gap-1.5 text-[11px] leading-5 text-text-secondary" key={bullet}>
                  <span aria-hidden="true" className="text-primary">·</span>
                  <span className="min-w-0">{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
              {pillar.href.startsWith("/") ? (
                <Link className="inline-flex min-h-9 items-center text-sm font-bold text-primary" href={pillar.href}>
                  {pillar.linkLabel} <span aria-hidden="true" className="ml-1">→</span>
                </Link>
              ) : (
                <a className="inline-flex min-h-9 items-center text-sm font-bold text-primary" href={pillar.href} rel="noopener noreferrer" target="_blank">
                  {pillar.linkLabel} <span aria-hidden="true" className="ml-1">↗</span>
                </a>
              )}
              <span className="text-[11px] text-text-muted">{pillar.source}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DataGuideList() {
  return (
    <section aria-labelledby="data-guide-heading">
      <p className="text-xs font-bold tracking-[0.14em] text-primary">GUIDES</p>
      <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl" id="data-guide-heading">순서대로 따라 하는 실행 가이드</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
        BIZAITO가 1인 사업자 기준으로 정리한 공개 기준표입니다. 통계가 아니라 확인 순서와 체크 항목입니다.
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {dataGuides.map((guide) => (
          <li className="min-w-0" key={guide.slug}>
            <Link className="interactive-card flex h-full min-w-0 flex-col rounded-2xl border border-border bg-white p-4 shadow-sm hover:border-primary sm:p-5" href={`/data/${guide.slug}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary">{guide.eyebrow}</span>
                <span className="text-[11px] font-semibold text-text-muted">{guide.steps.length}단계 · {guide.minutes}분</span>
              </div>
              <h3 className="mt-2.5 text-base font-bold leading-6 text-foreground">{guide.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-text-secondary">{guide.summary}</p>
              <span className="mt-auto pt-3 text-sm font-bold text-primary">가이드 보기 →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
