import Image from "next/image";
import Link from "next/link";

import { formatListingPrice, type StoreListing } from "@/config/store-catalog";

import { StoreCopyPayLink, StorePayLink } from "./pay-link";

const statusStyles: Record<StoreListing["status"], string> = {
  live: "bg-[#e8f7ee] text-[#15803d]",
  preparing: "bg-[#f1f5f9] text-[#64748b]",
};

function listingCtaLabel(listing: StoreListing) {
  if (listing.status === "preparing") return "출시 준비 중";
  if (listing.price.kind === "free") return "무료로 체험";
  if (listing.purchaseMode === "inquiry") return "구매 문의";
  return "사이트에서 열기";
}

/**
 * /store 상품 카드 (플레이스토어형).
 *
 * - 내부 상품(전자책·세팅): 상세(/store/[slug])로 이동하고, 유료는 옵션 시트를 바로 연다.
 * - 외부 솔루션: 공식 사이트를 새 창으로 연다.
 * - 준비 중: 누를 수 있는 링크를 만들지 않고 상태만 보여 준다.
 */
export function StoreListingCard({ listing }: { listing: StoreListing }) {
  const isInternal = listing.linkKind === "internal" && listing.href;
  const isExternal = listing.linkKind === "external" && listing.href;

  return (
    <article
      className="interactive-card flex h-full min-w-0 flex-col rounded-[20px] border border-[#e6eaf0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] sm:p-5"
      data-listing={listing.slug}
      data-status={listing.status}
    >
      {listing.thumbnail ? (
        <div className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#eef1f7]">
          <Image
            alt=""
            className="object-cover"
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
            src={listing.thumbnail}
          />
        </div>
      ) : null}
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${listing.accent} text-[13px] font-black tracking-tight text-white shadow-sm`}
        >
          {listing.monogram}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[16px] font-black leading-6 text-[#18243a]">{listing.name}</h3>
          <p className="mt-0.5 truncate text-[11px] font-semibold tracking-[0.08em] text-[#8290a8]">
            {listing.seller} · {listing.formLabel}
          </p>
        </div>
        <p className="shrink-0 text-right">
          {listing.listPriceKrw && listing.listPriceKrw > (listing.price.kind === "paid" ? listing.price.priceKrw : 0) ? (
            <span className="block text-[11px] font-semibold leading-4 text-[#9aa6b8] line-through">
              {new Intl.NumberFormat("ko-KR").format(listing.listPriceKrw)}원
            </span>
          ) : null}
          <span className="block text-[15px] font-black leading-5 text-[#18243a]">
            {formatListingPrice(listing.price)}
          </span>
          {listing.featured ? (
            <span className="mt-1 inline-flex rounded-full bg-[#fff2e8] px-2 py-0.5 text-[10px] font-black text-[#b64b00]">
              추천
            </span>
          ) : null}
        </p>
      </div>

      <p className="mt-3 line-clamp-2 min-h-[44px] text-[13px] leading-[22px] text-[#5b6779]">
        {listing.summary}
      </p>

      {listing.discountLabel ? (
        <p className="mt-2 inline-flex w-fit rounded-full bg-[#fff1e6] px-2.5 py-1 text-[11px] font-black text-[#c2410c]">
          {listing.discountLabel}
        </p>
      ) : null}

      <ul className="mt-3 flex flex-wrap gap-1.5">
        {listing.highlights.slice(0, 3).map((highlight) => (
          <li
            className="rounded-full bg-[#f5f7fa] px-2.5 py-1 text-[11px] font-semibold text-[#66748a]"
            key={highlight}
          >
            {highlight}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {isInternal ? (
          <>
            <Link
              className="interactive-button inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-2 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
              href={listing.href as string}
            >
              자세히 보기
            </Link>
            {listing.price.kind === "paid" && listing.purchaseMode === "inquiry" ? (
              <Link
                className="interactive-button inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-[#FF6F0F] px-4 py-2 text-[13px] font-black text-white hover:brightness-95"
                href={listing.href as string}
              >
                {listing.ctaLabel ?? "구매 문의"}
              </Link>
            ) : listing.price.kind === "paid" ? (
              <>
                <StorePayLink
                  className="interactive-button inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-[#FF6F0F] px-4 py-2 text-[13px] font-black text-white hover:brightness-95"
                  slug={listing.slug}
                >
                  바로 결제하기
                </StorePayLink>
                <StoreCopyPayLink className="interactive-button inline-flex min-h-10 items-center justify-center rounded-xl border border-[#e6eaf0] bg-white px-2.5 py-2 text-[12px] font-bold text-[#4b5563] hover:border-[#FF6F0F] hover:text-[#c2410c]" label="링크" slug={listing.slug} />
              </>
            ) : (
              <Link
                className="interactive-button inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-[#FF6F0F] px-4 py-2 text-[13px] font-black text-white hover:brightness-95"
                href={listing.href as string}
              >
                무료로 받기
              </Link>
            )}
          </>
        ) : isExternal ? (
          <a
            className="interactive-button inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#ffd9bd] bg-[#fff7ef] px-4 py-2 text-[13px] font-black text-[#c2410c] hover:border-[#FF6F0F] hover:bg-[#fff2e8]"
            href={listing.href as string}
            rel="noopener noreferrer"
            target="_blank"
          >
            {listingCtaLabel(listing)}
            <span aria-hidden="true">↗</span>
            <span className="sr-only">(새 창에서 열림)</span>
          </a>
        ) : (
          <span
            className={`inline-flex min-h-10 w-full items-center justify-center rounded-xl px-4 py-2 text-[12px] font-bold ${statusStyles[listing.status]}`}
          >
            {listing.releaseNote ?? listingCtaLabel(listing)}
          </span>
        )}
      </div>
    </article>
  );
}

export function StoreListingGrid({ listings }: { listings: readonly StoreListing[] }) {
  return (
    <ul className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {listings.map((listing) => (
        <li className="min-w-0" key={listing.slug}>
          <StoreListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}
