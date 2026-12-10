import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDate } from "@/components/data";
import { Container } from "@/components/ui";
import { dataGuides, getDataGuide } from "@/lib/data/catalog";

export function generateStaticParams() {
  return dataGuides.map((guide) => ({ slug: guide.slug }));
}

type GuidePageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getDataGuide(slug);
  if (!guide) return { title: "가이드를 찾을 수 없습니다" };
  return {
    alternates: { canonical: `/data/${guide.slug}` },
    description: guide.summary,
    openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  description: guide.summary, title: guide.title },
    title: guide.title,
  };
}

export default async function DataGuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getDataGuide(slug);
  if (!guide) notFound();
  const others = dataGuides.filter((item) => item.slug !== guide.slug);

  return (
    <article className="min-w-0 bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_26%)] py-9 sm:py-12">
      <Container>
        <div className="mx-auto max-w-3xl">
          <Link className="inline-flex min-h-10 items-center text-sm font-bold text-primary" href="/data">← 실전 데이터로 돌아가기</Link>

          <header className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">{guide.eyebrow}</span>
              <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-text-secondary">BIZAITO 공개 가이드</span>
            </div>
            <h1 className="mt-4 break-words text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">{guide.title}</h1>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">{guide.summary}</p>
            <p className="mt-3 text-xs text-text-muted">최종 정리 {formatDate(guide.updatedAt)} · 읽는 시간 약 {guide.minutes}분 · {guide.steps.length}단계</p>
          </header>

          <section className="mt-8" aria-labelledby="guide-steps-heading">
            <h2 className="text-xl font-bold text-foreground" id="guide-steps-heading">순서</h2>
            <ol className="mt-4 space-y-3">
              {guide.steps.map((step, index) => (
                <li className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5" key={step.title}>
                  <div className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold text-primary">{index + 1}</span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-foreground">{step.title.replace(/^\d+\.\s*/, "")}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-text-secondary">{step.body}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-8 rounded-2xl border border-primary/15 bg-primary-soft/60 p-5 sm:p-6" aria-labelledby="guide-checklist-heading">
            <h2 className="text-lg font-bold text-foreground" id="guide-checklist-heading">접기 전 체크</h2>
            <ul className="mt-3 space-y-2">
              {guide.checklist.map((item) => (
                <li className="flex gap-2 text-sm leading-6 text-text-secondary" key={item}>
                  <span aria-hidden="true" className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 rounded-2xl border border-border bg-white p-5 shadow-sm" aria-labelledby="guide-source-heading">
            <h2 className="text-lg font-bold text-foreground" id="guide-source-heading">근거·원문</h2>
            <p className="mt-1 text-xs leading-5 text-text-muted">이 가이드는 아래 공식 안내를 기준으로 BIZAITO가 순서를 정리했습니다. 조건·금액은 원문에서 확인하세요.</p>
            <ul className="mt-3 space-y-1.5">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a className="text-sm font-semibold text-primary underline decoration-border-strong underline-offset-2" href={source.url} rel="noopener noreferrer" target="_blank">
                    {source.name} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8" aria-labelledby="guide-more-heading">
            <h2 className="text-lg font-bold text-foreground" id="guide-more-heading">다음 가이드</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {others.map((item) => (
                <li className="min-w-0" key={item.slug}>
                  <Link className="interactive-card flex h-full min-w-0 flex-col rounded-xl border border-border bg-white p-3 text-sm font-bold text-foreground hover:border-primary" href={`/data/${item.slug}`}>
                    <span className="text-[11px] font-bold text-primary">{item.eyebrow}</span>
                    <span className="mt-1 line-clamp-2 break-words">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>
    </article>
  );
}
