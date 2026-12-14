import Image from "next/image";
import Link from "next/link";

import { marketCopy, type MarketCopy } from "@/config/market-copy";
import { marketMetrics } from "@/config/store-market";
import type { StoreListing } from "@/config/store-catalog";

import { PromoteButton } from "./promote-dialog";

/**
 * `/store` 마켓 카드 — 클릭뱅크 마켓플레이스형.
 *
 * 판매자(파트너)가 먼저 보는 정보 순서로 놓았다:
 *  ① 얼마를 받는가(수수료율 배지) → ② 팔릴 만한가(인기 지수·건당 수익·판매 유형)
 *  → ③ 어떻게 홍보하는가(홍보 링크) → ④ 구매자에게 보여 줄 상세.
 * 숫자는 모두 `store-market.ts`가 설정값·정산식으로 계산한 값이다(지어낸 수치 없음).
 * 색은 비자이토 고유 톤(흰 카드 · 남색 글자 · 주황 수수료 배지)만 쓴다.
 * 문구는 `market-copy.ts`에서만 온다(30개 언어 확장 대비).
 */
export function MarketCard({ listing, copy = marketCopy("ko") }: { listing: StoreListing; copy?: MarketCopy }) {
  const metrics = marketMetrics(listing, copy);
  const categoryLabel = copy.categories[listing.category] ?? listing.category;
  const isInternal = listing.linkKind === "internal" && listing.href;
  const isExternal = listing.linkKind === "external" && listing.href;
  const detailHref = listing.href ?? "#";

  const detailLabel =
    listing.purchaseMode === "inquiry"
      ? copy.card.detailInquiry
      : listing.price.kind === "free"
        ? copy.card.detailFree
        : copy.card.detailBuy;

  const cells = [
    { label: copy.card.popularity, value: `${metrics.popularity}`, hint: copy.card.popularityHint },
    { label: copy.card.reward, value: metrics.rewardLabel, hint: copy.card.rewardHint },
    { label: copy.card.salesType, value: metrics.salesType, hint: copy.card.salesTypeHint },
  ];

  return (
    <article
      className="market-card interactive-card flex h-full min-w-0 flex-col rounded-[18px] border border-[#e3e9f2] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#c7d3e6] hover:shadow-[0_10px_24px_rgba(15,23,42,0.07)]"
      data-listing={listing.slug}
      data-rate={metrics.rate ?? ""}
    >
      <div className="flex items-start gap-3">
        {listing.thumbnail ? (
          <div className="relative size-[64px] shrink-0 overflow-hidden rounded-[14px] border border-[#eef1f7] bg-[#f3f6fb]">
            <Image alt="" className="object-cover" fill sizes="64px" src={listing.thumbnail} />
          </div>
        ) : (
          <span
            aria-hidden="true"
            className={`grid size-[64px] shrink-0 place-items-center rounded-[14px] bg-gradient-to-br ${listing.accent} text-[15px] font-black tracking-tight text-white`}
          >
            {listing.monogram}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-[#eef2f8] px-1.5 py-0.5 text-[10.5px] font-black tracking-[0.02em] text-[#4b5a72]">
              {categoryLabel}
            </span>
            <span className="truncate text-[10.5px] font-bold text-[#98a4b5]">{listing.seller}</span>
          </div>
          <h3 className="mt-1.5 line-clamp-2 break-keep text-[15.5px] font-black leading-[1.35] tracking-tight text-[#0F172A]">
            {listing.name}
          </h3>
          <p className="mt-1 line-clamp-2 break-keep text-[12.5px] leading-[1.55] text-[#5b6779]">{listing.summary}</p>
        </div>
      </div>

      {/* ① 수수료율 — 카드에서 가장 세게 보이는 숫자 */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={
            metrics.badgeTone === "rate"
              ? "inline-flex items-baseline gap-1 rounded-lg bg-[#fff2e6] px-2.5 py-1 text-[15px] font-black tracking-tight text-[#b64b00] ring-1 ring-inset ring-[#ffd3ae]"
              : "inline-flex items-center rounded-lg bg-[#f1f5f9] px-2.5 py-1 text-[12px] font-black text-[#64748b]"
          }
        >
          {metrics.badgeTone === "rate" ? (
            <>
              <span className="text-[11px] font-black text-[#c2410c]">{copy.card.rateWord}</span>
              <span>{metrics.rate === null ? "—" : `${Math.round(metrics.rate * 100)}%`}</span>
            </>
          ) : (
            metrics.badgeLabel
          )}
        </span>
        <span className="text-right text-[13px] font-black text-[#0F172A]">
          {listing.listPriceKrw && listing.price.kind === "paid" && listing.listPriceKrw > listing.price.priceKrw ? (
            <span className="mr-1 text-[11px] font-semibold text-[#9aa6b8] line-through">
              {new Intl.NumberFormat("ko-KR").format(listing.listPriceKrw)}원
            </span>
          ) : null}
          {metrics.priceLabel}
        </span>
      </div>

      {/* ② 핵심 지표 3종(테두리로 나눈 옅은 면) */}
      <dl className="mt-2.5 grid grid-cols-3 overflow-hidden rounded-xl border border-[#e8edf5] bg-[#fbfcfe] text-center">
        {cells.map((cell) => (
          <div className="min-w-0 border-l border-[#e8edf5] px-1.5 py-2 first:border-l-0" key={cell.label} title={cell.hint}>
            <dt className="truncate text-[10.5px] font-bold text-[#8b98ab]">{cell.label}</dt>
            <dd className="mt-0.5 truncate text-[13.5px] font-black tracking-tight text-[#0F172A]">{cell.value}</dd>
          </div>
        ))}
      </dl>

      {/* ③④ 액션 */}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
        {isInternal ? (
          <>
            {metrics.partnerable ? (
              <PromoteButton
                label={copy.card.promote}
                product={{
                  slug: listing.slug,
                  name: listing.name,
                  summary: listing.summary,
                  rateLabel: metrics.rateLabel,
                  rewardLabel: metrics.rewardLabel,
                  salesType: metrics.salesType,
                }}
                strings={copy.promote}
              />
            ) : (
              <span className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-dashed border-[#dbe2ec] px-3 text-[12px] font-bold text-[#94a3b8]">
                {copy.card.notPartnerable}
              </span>
            )}
            <Link
              className="interactive-button inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-[#FF6F0F] px-3 py-2 text-[13px] font-black text-white hover:brightness-95"
              href={detailHref}
            >
              {detailLabel}
              <span aria-hidden="true">→</span>
            </Link>
          </>
        ) : isExternal ? (
          <a
            className="interactive-button inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#ffd9bd] bg-[#fff7ef] px-3 py-2 text-[13px] font-black text-[#c2410c] hover:border-[#FF6F0F] hover:bg-[#fff2e8]"
            href={detailHref}
            rel="noopener noreferrer"
            target="_blank"
          >
            {listing.price.kind === "free" ? copy.card.freeTrial : copy.card.openSite}
            <span aria-hidden="true">↗</span>
            <span className="sr-only">{copy.card.newWindow}</span>
          </a>
        ) : (
          <span className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-[#f1f5f9] px-3 py-2 text-[12px] font-bold text-[#64748b]">
            {listing.releaseNote ?? copy.card.comingSoon}
          </span>
        )}
      </div>
    </article>
  );
}

export function MarketGrid({ listings, copy }: { listings: readonly StoreListing[]; copy?: MarketCopy }) {
  return (
    <ul className="grid min-w-0 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
      {listings.map((listing) => (
        <li className="min-w-0" key={listing.slug}>
          <MarketCard copy={copy} listing={listing} />
        </li>
      ))}
    </ul>
  );
}
