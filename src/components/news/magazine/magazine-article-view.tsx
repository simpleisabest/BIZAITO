import Link from "next/link";

import {
  findMagazineCategory,
  formatMagazineDate,
  formatMagazineDateKo,
  magazineAuthor,
  magazinePath,
  relatedMagazineArticles,
  type MagazineArticle,
} from "@/lib/news/magazine";

import { MagazineBlocks } from "./magazine-blocks";
import { MagazineCtaBlock } from "./magazine-cta";

function TableOfContents({
  article,
  headingClassName,
}: {
  article: MagazineArticle;
  headingClassName?: string;
}) {
  return (
    <nav aria-label="글 목차">
      <p className={headingClassName ?? "text-[10px] font-black tracking-[0.2em] text-slate-500"}>목차</p>
      <ol className="mt-3 space-y-2.5">
        {article.sections.map((section, index) => (
          <li className="flex gap-2.5 text-[13px] leading-5" key={section.id}>
            <span className="font-black text-orange-600">{String(index + 1).padStart(2, "0")}</span>
            <a className="text-slate-600 hover:text-slate-950 hover:underline" href={`#${section.id}`}>
              {section.heading}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function MagazineArticleView({ article }: { article: MagazineArticle }) {
  const category = findMagazineCategory(article.category);
  const related = relatedMagazineArticles(article, 3);
  const inlineCta = article.inlineCta;

  return (
    <main className="bg-[#fbf9f5] text-slate-900">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          <Link className="hover:text-slate-900" href="/">
            홈
          </Link>
          <span aria-hidden="true">/</span>
          <Link className="hover:text-slate-900" href="/news">
            매거진
          </Link>
          <span aria-hidden="true">/</span>
          <Link className="hover:text-slate-900" href={`/news?category=${article.category}`}>
            {category.label}
          </Link>
        </nav>

        <article className="min-w-0">
          <header className="mt-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black ring-1 ${category.tone}`}>
                {category.label}
              </span>
              <span className="text-[11px] font-bold tracking-[0.1em] text-slate-400">ORIGINAL · {article.readingMinutes}분</span>
            </div>
            <h1 className="mt-4 text-[2rem] font-black leading-[1.15] tracking-[-0.03em] text-slate-950 sm:text-[2.6rem] sm:leading-[1.12]">
              {article.title}
            </h1>
            <p className="mt-5 text-[15px] leading-7 text-slate-600 sm:text-[17px] sm:leading-8">
              {article.subtitle}
            </p>
            <dl className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-200 pt-5 text-xs text-slate-500">
              <div>
                <dt className="inline font-bold text-slate-400">작성 </dt>
                <dd className="inline">{article.author}</dd>
              </div>
              <div>
                <dt className="inline font-bold text-slate-400">발행 </dt>
                <dd className="inline">
                  <time dateTime={article.publishedAt}>{formatMagazineDateKo(article.publishedAt)}</time>
                </dd>
              </div>
              {article.updatedAt !== article.publishedAt && (
                <div>
                  <dt className="inline font-bold text-slate-400">수정 </dt>
                  <dd className="inline">
                    <time dateTime={article.updatedAt}>{formatMagazineDateKo(article.updatedAt)}</time>
                  </dd>
                </div>
              )}
              <div>
                <dt className="inline font-bold text-slate-400">대상 </dt>
                <dd className="inline">{article.audience}</dd>
              </div>
            </dl>
          </header>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14">
            <div className="min-w-0">
              <section aria-label="핵심 요약" className="rounded-3xl bg-slate-950 p-6 text-white sm:p-7">
                <p className="text-[10px] font-black tracking-[0.22em] text-orange-300">이 글의 결론 3줄</p>
                <ol className="mt-4 space-y-3">
                  {article.keyPoints.map((point, index) => (
                    <li className="flex gap-3 text-sm leading-6 text-slate-200" key={point}>
                      <span className="font-black text-orange-300">{String(index + 1).padStart(2, "0")}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 lg:hidden">
                <summary className="cursor-pointer list-none text-sm font-black text-slate-900">
                  목차 펼쳐 보기
                  <span className="ml-1 text-slate-400">▾</span>
                </summary>
                <div className="mt-4">
                  <TableOfContents article={article} headingClassName="hidden" />
                </div>
              </details>

              <div className="mt-2">
                {article.sections.map((section, index) => (
                  <section className="scroll-mt-24" id={section.id} key={section.id}>
                    <h2 className="mt-10 flex gap-3 text-xl font-black leading-snug tracking-tight text-slate-950 sm:text-[1.4rem]">
                      <span aria-hidden="true" className="mt-0.5 text-sm font-black text-orange-600">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.heading}</span>
                    </h2>
                    <div className="mt-1">
                      <MagazineBlocks blocks={section.body} />
                    </div>
                    {inlineCta && inlineCta.afterSectionIndex === index && (
                      <div className="mt-8">
                        <MagazineCtaBlock ctaId={inlineCta.cta} heading="이 순서를 혼자 하기 어렵다면" />
                      </div>
                    )}
                  </section>
                ))}
              </div>

              <section aria-labelledby="magazine-faq" className="mt-14">
                <p className="text-[10px] font-black tracking-[0.2em] text-orange-600">FAQ</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950" id="magazine-faq">
                  자주 묻는 질문
                </h2>
                <div className="mt-5 space-y-3">
                  {article.faq.map((item) => (
                    <details className="group rounded-2xl border border-slate-200 bg-white p-5" key={item.question}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left">
                        <span className="text-[15px] font-black leading-6 text-slate-900">Q. {item.question}</span>
                        <span aria-hidden="true" className="mt-0.5 shrink-0 text-lg font-black text-orange-500 transition group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-7 text-slate-600">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>

              <section aria-label="작성자" className="mt-12 rounded-3xl border border-slate-200 bg-white p-6">
                <p className="text-[10px] font-black tracking-[0.2em] text-slate-500">ABOUT THE WRITER</p>
                <p className="mt-2 text-base font-black text-slate-950">
                  {magazineAuthor.name} <span className="text-xs font-bold text-slate-400">{magazineAuthor.role}</span>
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-600">{magazineAuthor.bio}</p>
                <p className="mt-3 text-[11px] leading-5 text-slate-400">
                  이 매거진은 스토어에 실제로 등록된 가격과, 가정을 밝힌 계산 예시만 사용합니다. 확인되지 않은
                  수치나 수익 보장 문구는 쓰지 않습니다.
                </p>
              </section>

              <div className="mt-10">
                <MagazineCtaBlock ctaId={article.primaryCta} heading="이 글의 순서를 오늘 시작하려면" />
              </div>
              {article.secondaryCta && (
                <div className="mt-3">
                  <MagazineCtaBlock compact ctaId={article.secondaryCta} heading="다른 방식으로 시작하기" />
                </div>
              )}

              {related.length > 0 && (
                <section aria-labelledby="magazine-related" className="mt-14">
                  <h2 className="text-xl font-black tracking-tight text-slate-950" id="magazine-related">
                    이어서 읽을 글
                  </h2>
                  <ul className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                    {related.map((item) => (
                      <li key={item.slug}>
                        <Link className="group flex items-start gap-3 p-5" href={magazinePath(item.slug)}>
                          <span className="mt-0.5 shrink-0 text-[10px] font-black tracking-[0.14em] text-orange-600">
                            {findMagazineCategory(item.category).shortLabel.toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[15px] font-black leading-6 text-slate-900 group-hover:text-[var(--brand-primary)]">
                              {item.title}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-slate-500">{item.excerpt}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <TableOfContents article={article} />
                  <p className="mt-4 border-t border-slate-100 pt-3 text-[10px] leading-4 text-slate-400">
                    {formatMagazineDate(article.publishedAt)} 발행 · {article.readingMinutes}분 분량
                  </p>
                </div>
                <MagazineCtaBlock compact ctaId={article.primaryCta} heading="바로 적용해 보기" />
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-[10px] font-black tracking-[0.2em] text-slate-500">키워드</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {article.keywords.map((keyword) => (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600" key={keyword}>
                        #{keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </article>
      </div>
    </main>
  );
}
