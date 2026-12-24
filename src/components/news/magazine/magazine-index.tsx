import Link from "next/link";
import type { ReactNode } from "react";

import {
  allMagazineArticles,
  countMagazineArticles,
  findMagazineArticle,
  findMagazineCategory,
  formatMagazineDate,
  magazineAuthor,
  magazineCategories,
  magazineCategoriesInGroup,
  magazineCategoryGroups,
  magazineDirectoryPath,
  magazinePath,
  type MagazineArticle,
  type MagazineCategoryId,
} from "@/lib/news/magazine";

import { MagazineConversionBand } from "./magazine-cta";
import { MagazineDirectoryGuide } from "./magazine-directory-guide";

const readingPath = ["ad-300k-3step-funnel", "landing-form-5-fields", "ebook-first-30-days"] as const;

function CategoryBadge({ article }: { article: MagazineArticle }) {
  const category = findMagazineCategory(article.category);
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-black ring-1 ${category.tone}`}>
      {category.label}
    </span>
  );
}

export function ArticleCard({ article, index }: { article: MagazineArticle; index: number }) {
  const category = findMagazineCategory(article.category);
  return (
    <Link
      className="interactive-card group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
      href={magazinePath(article.slug)}
    >
      <div className="relative flex h-36 items-end justify-between overflow-hidden bg-gradient-to-br from-slate-100 via-white to-orange-50 px-5 pb-3">
        {article.thumbnail ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={article.thumbnail.alt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              src={article.thumbnail.src}
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
          </>
        ) : null}
        <span className={`relative text-[10px] font-black tracking-[0.16em] ${article.thumbnail ? "text-white" : "text-orange-600"}`}>
          {category.shortLabel.toUpperCase()} · {String(index + 2).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className={`relative text-4xl font-black leading-none ${article.thumbnail ? "text-white/40" : "text-slate-900/10"}`}>
          {String(index + 2).padStart(2, "0")}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge article={article} />
          <span className="text-[11px] font-semibold text-slate-400">{article.readingMinutes}분</span>
        </div>
        <h3 className="mt-3 text-[17px] font-black leading-snug tracking-tight text-slate-950 group-hover:text-[var(--brand-primary)]">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{article.excerpt}</p>
        <p className="mt-auto pt-5 text-[11px] font-semibold text-slate-400">
          {formatMagazineDate(article.publishedAt)} · {article.author}
        </p>
      </div>
    </Link>
  );
}

/**
 * 20개 디렉토리 탭.
 *
 * - 모바일(390px)에서는 한 줄 가로 스크롤로 두어 세로로 길어지지 않게 한다.
 * - sm 이상에서만 줄바꿈한다. 현재 디렉토리는 `aria-current`로 표시한다.
 */
function DirectoryTabs({ activeCategory }: { activeCategory: MagazineCategoryId | null }) {
  return (
    <nav aria-label="매거진 디렉토리" className="mt-7">
      <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
        <Link
          aria-current={activeCategory ? undefined : "page"}
          className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-[13px] font-bold ${
            activeCategory
              ? "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
              : "border-slate-950 bg-slate-950 text-white"
          }`}
          href="/news"
        >
          전체 <span className="ml-1.5 text-[10px] opacity-70">{allMagazineArticles.length}</span>
        </Link>
        {magazineCategories.map((category) => {
          const active = activeCategory === category.id;
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-[13px] font-bold ${
                active
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
              }`}
              href={magazineDirectoryPath(category.id)}
              key={category.id}
            >
              {category.shortLabel}
              <span className="ml-1.5 text-[10px] opacity-70">{countMagazineArticles(category.id)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function MagazineIndex({
  articles,
  activeCategory,
  latestDate,
  sponsor,
}: {
  articles: readonly MagazineArticle[];
  activeCategory: MagazineCategoryId | null;
  latestDate: string;
  sponsor?: ReactNode;
}) {
  const featured = articles[0];
  const rest = articles.slice(1);
  const activeCategoryInfo = activeCategory ? findMagazineCategory(activeCategory) : null;
  const path = readingPath
    .map((slug) => findMagazineArticle(slug))
    .filter((article): article is MagazineArticle => Boolean(article));

  return (
    <main className="bg-[#fbf9f5] text-slate-900">
      <section className="border-b border-slate-900/10 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
            <p className="text-[11px] font-black tracking-[0.3em] text-orange-600">
              BIZAITO MAGAZINE{activeCategoryInfo ? ` · ${activeCategoryInfo.badgeLabel}` : ""}
            </p>
            <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400">
              VOL.01 · {formatMagazineDate(latestDate)} · {magazineAuthor.name}
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end">
            <div className="min-w-0">
              {activeCategoryInfo ? (
                <>
                  <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Link className="hover:text-slate-900" href="/">
                      홈
                    </Link>
                    <span aria-hidden="true">/</span>
                    <Link className="hover:text-slate-900" href="/news">
                      매거진
                    </Link>
                    <span aria-hidden="true">/</span>
                    <span className="text-slate-900">{activeCategoryInfo.label}</span>
                  </nav>
                  <h1 className="whitespace-pre-line text-4xl font-black leading-[1.08] tracking-[-0.035em] text-slate-950 sm:text-5xl">
                    {activeCategoryInfo.headline}
                  </h1>
                  <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-600 sm:text-base sm:leading-8">
                    {activeCategoryInfo.intro}
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-4xl font-black leading-[1.08] tracking-[-0.035em] text-slate-950 sm:text-5xl lg:text-[3.4rem]">
                    마케팅은
                    <br />
                    재능이 아니라
                    <br />
                    <span className="text-[var(--brand-primary)]">순서</span>입니다.
                  </h1>
                  <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-600 sm:text-base sm:leading-8">
                    1인 사업자가 광고비를 아끼고, 연락처를 남기고, 팔리는 구조를 만드는 이야기.
                    진부한 일반론 대신 실제 실행 순서·수치·체크리스트로 씁니다.
                  </p>
                </>
              )}
            </div>
            <div className="rounded-3xl border border-slate-200 bg-[#fbf9f5] p-5">
              <p className="text-[10px] font-black tracking-[0.2em] text-slate-500">
                {activeCategoryInfo ? "이 디렉토리의 글" : "20개 디렉토리 · 5개 그룹"}
              </p>
              <div className="mt-3 space-y-1.5">
                {magazineCategoryGroups.map((group) => {
                  const categories = magazineCategoriesInGroup(group);
                  const open = activeCategoryInfo?.group === group;
                  const groupCount = categories.reduce((sum, category) => sum + countMagazineArticles(category.id), 0);
                  return (
                    <details
                      className="rounded-xl bg-white/70 ring-1 ring-slate-200/70"
                      key={group}
                      open={open}
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-2.5 py-2 text-[13px] font-black text-slate-800 [&::-webkit-details-marker]:hidden">
                        <span>{group}</span>
                        <span className="shrink-0 text-[11px] font-bold text-slate-400">
                          {groupCount}편
                        </span>
                      </summary>
                      <ul className="space-y-0.5 px-1 pb-2">
                        {categories.map((category) => {
                          const active = activeCategory === category.id;
                          return (
                            <li key={category.id}>
                              <Link
                                className={`flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 ${
                                  active ? "bg-slate-100 font-black text-slate-950" : "text-slate-600 hover:bg-slate-50"
                                }`}
                                href={magazineDirectoryPath(category.id)}
                              >
                                <span className="text-[12.5px] font-semibold">{category.label}</span>
                                <span className="shrink-0 text-[10.5px] font-bold text-slate-400">
                                  {countMagazineArticles(category.id)}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  );
                })}
              </div>
              <Link
                className="mt-3 inline-flex text-[11px] font-bold text-slate-500 underline underline-offset-4 hover:text-slate-900"
                href="/news"
              >
                전체 글 보기
              </Link>
            </div>
          </div>

          <DirectoryTabs activeCategory={activeCategory} />
        </div>
      </section>

      {sponsor}

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {activeCategoryInfo && (
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] text-orange-600">DIRECTORY</p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{activeCategoryInfo.label}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {activeCategoryInfo.description} · {articles.length}편
              </p>
            </div>
            <Link className="text-xs font-bold text-slate-500 underline underline-offset-4 hover:text-slate-900" href="/news">
              전체 보기
            </Link>
          </div>
        )}

        {featured ? (
          <section aria-labelledby="magazine-feature">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black tracking-[0.18em] text-slate-500" id="magazine-feature">
                {activeCategory ? "이 디렉토리의 첫 글" : "이번 호 머리글"}
              </h2>
              <span className="text-[11px] font-semibold text-slate-400">EDITOR&apos;S PICK</span>
            </div>
            <Link
              className="interactive-card group grid overflow-hidden rounded-3xl border border-slate-200 bg-white hover:border-orange-200 hover:shadow-lg lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]"
              href={magazinePath(featured.slug)}
            >
              <div className="relative flex min-h-52 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#123a8c] via-[#3b2f8f] to-[#7a42e8] p-6 text-white sm:p-8">
                {featured.thumbnail ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={featured.thumbnail.alt}
                      className="absolute inset-0 h-full w-full object-cover object-left"
                      src={featured.thumbnail.src}
                    />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-slate-950/10" />
                  </>
                ) : null}
                <div className="relative flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-black tracking-[0.14em]">
                    {findMagazineCategory(featured.category).label}
                  </span>
                  <span className="text-[10px] font-bold text-white/60">FEATURED</span>
                </div>
                <div aria-hidden="true" className="relative text-[5.5rem] font-black leading-none text-white/15 sm:text-[7rem]">
                  01
                </div>
                <p className="relative text-[11px] font-bold text-white/70">
                  {featured.readingMinutes}분 읽기 · {formatMagazineDate(featured.publishedAt)}
                </p>
              </div>
              <div className="flex min-w-0 flex-col p-6 sm:p-8">
                <h3 className="text-2xl font-black leading-tight tracking-tight text-slate-950 group-hover:text-[var(--brand-primary)] sm:text-3xl">
                  {featured.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-[15px]">{featured.subtitle}</p>
                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-5">
                  {featured.keyPoints.map((point, index) => (
                    <li className="flex gap-2.5 text-[13px] leading-6 text-slate-600" key={point}>
                      <span className="font-black text-orange-600">{String(index + 1).padStart(2, "0")}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-auto pt-6 text-xs font-bold text-slate-400">
                  {featured.author} · {magazineAuthor.role}
                </p>
              </div>
            </Link>
          </section>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-600">아직 이 디렉토리에 글이 없습니다.</p>
            <Link className="mt-4 inline-flex min-h-10 items-center rounded-full bg-slate-950 px-4 text-xs font-bold text-white" href="/news">
              전체 글 보기
            </Link>
          </div>
        )}

        {rest.length > 0 && (
          <section aria-labelledby="magazine-latest" className="mt-12">
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl" id="magazine-latest">
                {activeCategory ? "같은 디렉토리의 다른 글" : "이번 호의 글"}
              </h2>
              <span className="text-[11px] font-semibold text-slate-400">{rest.length}편</span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article, index) => (
                <ArticleCard article={article} index={index} key={article.slug} />
              ))}
            </div>
          </section>
        )}

        {!activeCategory && path.length > 0 && (
          <section aria-labelledby="magazine-path" className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-[10px] font-black tracking-[0.2em] text-orange-600">START HERE</p>
            <h2 className="mt-2 text-xl font-black tracking-tight text-slate-950 sm:text-2xl" id="magazine-path">
              처음 오셨다면 이 순서로 읽으세요
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              퍼널 → DB → 상품. 세 편이면 1인 사업자의 판매 동선이 한 번에 정리됩니다.
            </p>
            <ol className="mt-6 grid gap-4 lg:grid-cols-3">
              {path.map((article, index) => (
                <li key={article.slug}>
                  <Link
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 p-5 hover:border-orange-300 hover:bg-orange-50/40"
                    href={magazinePath(article.slug)}
                  >
                    <span className="text-[11px] font-black tracking-[0.16em] text-orange-600">STEP {index + 1}</span>
                    <span className="mt-2 text-base font-black leading-snug text-slate-950 group-hover:text-[var(--brand-primary)]">
                      {article.title}
                    </span>
                    <span className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{article.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        {activeCategoryInfo ? (
          <MagazineDirectoryGuide category={activeCategoryInfo} articles={articles} />
        ) : null}

        <div className="mt-14">
          <MagazineConversionBand />
        </div>
      </div>
    </main>
  );
}
