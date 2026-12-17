import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";

import { StoreCartLink } from "@/components/store/purchase-provider";
import { MarketGrid } from "@/components/store/market/market-card";
import { CuratedToolGrid } from "@/components/store/curated/curated-tool-card";
import { StoreSearchBar } from "@/components/store/store-search-bar";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";
import { marketCopy } from "@/config/market-copy";
import { storeMeta } from "@/config/store";
import { curatedSectionCopy, curatedTools } from "@/config/store-curated";
import {
  countStoreListings,
  findStoreListing,
  groupStoreListingsByCategory,
  isStoreCategory,
  isStorePriceFilter,
  isStoreSort,
  storeCategories,
  storeListHref,
  storeListings,
  storePriceFilters,
  storeSortOptions,
  type StoreCategoryId,
  type StoreListingFilters,
} from "@/config/store-catalog";
import { filterMarketListings, marketMetrics, marketRateRange } from "@/config/store-market";
import { localeFromPath } from "@/lib/i18n/language-targets";
import { sellerProductToListing } from "@/lib/seller/listing";
import { listLiveSellerProducts, sellerReviewStats } from "@/lib/seller/service";

const pageDescription =
  "비자이토(BIZAITO) 마켓플레이스 — 전자책·AI 자동화 툴·SaaS·강의를 골라 내 링크로 소개하면 판매의 20~50%를 받습니다. 수수료율·건당 수익·인기 지수로 비교하고, 홍보 링크·QR·문구를 1초 만에 받으세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/store" },
  title: "마켓플레이스 · 수수료 20~50% 파트너 마켓",
  description: pageDescription,
  openGraph: {
    description: "상품을 골라 내 링크로 소개하면 판매의 20~50%. 수수료율·건당 수익·홍보 링크까지 한 화면에서.",
    images: [{ alt: "비자이토 마켓플레이스 · 수수료 20~50%", height: 630, url: "/brand/og-store.png", width: 1200 }],
    locale: "ko_KR",
    siteName: "BIZAITO",
    title: "팔리는 상품에, 가장 높은 수수료를",
    type: "website",
    url: "/store",
  },
  twitter: {
    card: "summary_large_image",
    description: "수수료율·건당 수익으로 비교하고, 내 링크로 바로 홍보",
    images: ["/brand/og-store.png"],
    title: "팔리는 상품에, 가장 높은 수수료를",
  },
};

type StorePageProps = {
  searchParams: Promise<{
    q?: string | string[];
    price?: string | string[];
    sort?: string | string[];
    category?: string | string[];
    product?: string | string[];
    ref?: string | string[];
  }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const params = await searchParams;
  // 언어는 주소 접두사에서 읽는다(`/en/store`가 열리면 자동으로 영어 문구가 나온다).
  // 지금은 한국어 화면만 있으므로 `ko`가 기본이고, 문구 사전만 30개 언어로 늘리면 된다.
  const headerList = await headers();
  const locale = localeFromPath((headerList.get("x-bizaito-path") ?? "/store").split(/[?#]/)[0] || "/store");
  const copy = marketCopy(locale);

  const query = firstValue(params.q).slice(0, 60);
  const priceValue = firstValue(params.price);
  const sortValue = firstValue(params.sort);
  const categoryValue = firstValue(params.category);
  const price = isStorePriceFilter(priceValue) ? priceValue : "all";
  const sort = isStoreSort(sortValue) ? sortValue : "recommended";
  const category: StoreCategoryId | undefined = isStoreCategory(categoryValue) ? categoryValue : undefined;
  const filters: StoreListingFilters = { query, price, category, sort };
  const partnerCode = firstValue(params.ref).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  const requestedProduct = findStoreListing(firstValue(params.product));

  // 셀러 셀프 입점 상품 + 검증된 후기 수(후기순 정렬·카드 배지).
  const sellerProducts = await listLiveSellerProducts(24);
  const reviewStats = await sellerReviewStats([
    ...storeListings.map((listing) => listing.slug),
    ...sellerProducts.map((product) => product.slug),
  ]);
  const sellerListings = sellerProducts.map((product) => sellerProductToListing(product, reviewStats[product.slug]));
  const allListings = [...sellerListings, ...storeListings];

  const counts = countStoreListings(allListings);
  const filtered = filterMarketListings(allListings, { ...filters, reviewStats });
  const isSearching = query.length > 0;
  // 카테고리 칩의 개수는 지금 고른 가격 탭 기준으로 센다(전체 17 · 무료 5 · 유료 9와 어긋나지 않게).
  const categoryCounts = new Map<StoreCategoryId, number>(
    groupStoreListingsByCategory(filterMarketListings(allListings, { price })).map((section) => [
      section.category.id,
      section.listings.length,
    ]),
  );

  // 머리말 지표 — 전부 설정값·계산값이다(지어낸 수치 없음).
  const marketStats = (() => {
    const partnerReady = allListings.filter((listing) => marketMetrics(listing, copy).partnerable);
    const rates = partnerReady.map((listing) => marketMetrics(listing, copy).rate ?? 0);
    const bestRate = rates.length > 0 ? Math.max(...rates) : null;
    const rewards = partnerReady.map((listing) => marketMetrics(listing, copy).rewardKrw ?? 0);
    const bestReward = rewards.length > 0 ? Math.max(...rewards) : null;
    return [
      { label: copy.stats.products, value: `${counts.total}`, suffix: locale === "ko" ? "개" : "" },
      { label: copy.stats.topRate, value: bestRate === null ? "—" : `${Math.round(bestRate * 100)}%`, suffix: "" },
      {
        label: copy.stats.topReward,
        value: bestReward === null ? "—" : bestReward.toLocaleString("ko-KR"),
        suffix: locale === "ko" ? "원" : " KRW",
      },
      { label: copy.stats.partnerReady, value: `${partnerReady.length}`, suffix: locale === "ko" ? "개" : "" },
    ];
  })();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BIZAITO 마켓플레이스",
    numberOfItems: allListings.length,
    itemListElement: allListings.map((listing, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: listing.name,
        description: listing.summary,
        category: storeCategories.find((item) => item.id === listing.category)?.label,
        brand: { "@type": "Brand", name: listing.seller },
        offers: {
          "@type": "Offer",
          price: listing.price.kind === "paid" ? listing.price.priceKrw : 0,
          priceCurrency: "KRW",
          availability: listing.status === "live" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
          url:
            listing.linkKind === "external" && listing.href
              ? listing.href
              : `https://www.bizaito.com/store/${listing.slug}`,
        },
      },
    })),
  };

  const listTitle = isSearching
    ? copy.list.titleSearch(query)
    : category
      ? copy.list.titleCategory(copy.categories[category])
      : copy.list.title;

  return (
    <div className="store-market min-w-0 bg-white pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      {/* ── 마켓 헤더 ─────────────────────────────────────────────── */}
      <section className="store-market-hero border-b border-[#e8edf5] bg-[linear-gradient(180deg,#f7f9fd_0%,#ffffff_78%)] pt-7 sm:pt-10">
        <Container>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-black tracking-[0.18em] text-[#2b4bd0]">{copy.eyebrow}</p>
              <h1 className="mt-2 break-keep text-[1.65rem] font-black leading-[1.22] tracking-[-0.02em] text-[#0F172A] sm:text-[2.15rem]">
                {copy.titleLead}
                BIZ<span className="text-[#123a8c]">AI</span>TO
                {copy.titleTrail}
              </h1>
              <p className="mt-2.5 max-w-[44rem] break-keep text-[14px] leading-7 text-[#5b6779] sm:text-[15px]">
                {copy.hero(marketRateRange.label)}
              </p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <StoreCartLink />
              <Link
                className="interactive-button inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#0F172A] px-4 text-[13.5px] font-black text-white hover:bg-[#1b2740] sm:flex-none"
                href="/seller"
              >
                {copy.ctas.sellerRegister}
              </Link>
              <Link
                className="interactive-button inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#cbd5e1] bg-white px-4 text-[13.5px] font-black text-[#0F172A] hover:border-[#2b4bd0] hover:text-[#1d4ed8] sm:flex-none"
                href="/store/partner"
              >
                {copy.ctas.partnerManage}
              </Link>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {marketStats.map((stat) => (
              <div className="rounded-2xl border border-[#e3e9f2] bg-white px-3.5 py-2.5" key={stat.label}>
                <dt className="text-[11px] font-bold tracking-[0.04em] text-[#8b98ab]">{stat.label}</dt>
                <dd className="mt-0.5 text-[17px] font-black tracking-tight text-[#0F172A]">
                  {stat.value}
                  {stat.suffix ? <span className="text-[12px] font-black text-[#8b98ab]">{stat.suffix}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── 주력 배너(대표님 지시 2026-12-10: 스토어 첫 자리는 온라인 세일즈맨 365) ── */}
      <section className="pt-5">
        <Container>
          <div className="overflow-hidden rounded-[20px] bg-[linear-gradient(120deg,#0c1530_0%,#1b2a6b_50%,#4c1d95_100%)] p-4 text-white sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-black tracking-[0.18em] text-[#9ec1ff]">FLAGSHIP · BIZAITO</p>
                <p className="mt-1.5 break-keep text-[1.05rem] font-black leading-6 sm:text-[1.2rem]">
                  온라인 세일즈맨 365 — Gmail 하나로 30개 언어 자동 영업
                </p>
                <p className="mt-1.5 max-w-[42rem] break-keep text-[12.5px] leading-6 text-white/75">
                  아무것도 안 하셔도 됩니다. 구축 550,000원부터, 하루 1~10편 자동 발행·20종 라인업까지 한 번에
                  세팅합니다.
                </p>
              </div>
              <Link
                className="interactive-button inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[13.5px] font-black text-[#123a8c] hover:bg-[#eef3ff]"
                href="/salesman365"
              >
                30초 견적 계산하기
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 해외 AI·업무툴 한국어 큐레이션 (2026-12-17 대표님 지시) ─────────
          기존 마켓 그리드·필터를 건드리지 않고, 주력 배너 아래에 한 줄 섹션으로 끼워 넣는다.
          카드는 외부로 바로 보내지 않고 한국어 상세(/store/[slug])로 보낸다. ── */}
      <section aria-labelledby="curated-title" className="mt-6">
        <Container>
          <div className="min-w-0">
            <p className="text-[11px] font-black tracking-[0.18em] text-[#2b4bd0]">{curatedSectionCopy.eyebrow}</p>
            <h2
              className="mt-1.5 break-keep text-[19px] font-black leading-[1.35] tracking-tight text-[#0F172A] sm:text-[22px]"
              id="curated-title"
            >
              {curatedSectionCopy.title}
            </h2>
          </div>
          <p className="mt-1.5 max-w-[48rem] break-keep text-[13px] leading-6 text-[#5b6779]">
            {curatedSectionCopy.description}
          </p>
          <div className="mt-4">
            <CuratedToolGrid tools={curatedTools} />
          </div>
          <p className="mt-2.5 break-keep text-[11.5px] leading-5 text-[#8b98ab]">{curatedSectionCopy.note}</p>
        </Container>
      </section>

      {/* ── 검색 · 정렬 · 카테고리 ─────────────────────────────────── */}
      <section aria-label={copy.search.label} className="mt-6">
        <Container>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <StoreSearchBar filters={filters} strings={copy.search} />
            </div>
            <div
              aria-label={copy.sort.label}
              className="no-scrollbar -mx-1 flex min-w-0 items-center gap-1 overflow-x-auto px-1 pb-1 sm:pb-0"
              role="group"
            >
              <span className="shrink-0 pl-1 pr-0.5 text-[11.5px] font-bold text-[#8b98ab]">{copy.sort.label}</span>
              {storeSortOptions.map((option) => {
                const isActive = sort === option.id;
                return (
                  <Link
                    aria-current={isActive ? "true" : undefined}
                    className={`shrink-0 rounded-full px-2.5 py-1.5 text-[12.5px] font-bold ${
                      isActive ? "bg-[#0F172A] text-white" : "text-[#7b8798] hover:bg-[#f1f5f9] hover:text-[#0F172A]"
                    }`}
                    href={storeListHref({ ...filters, sort: option.id })}
                    key={option.id}
                  >
                    {copy.sort.options[option.id]}
                  </Link>
                );
              })}
            </div>
          </div>

          <nav aria-label={copy.filters.allCategories} className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
            <Link
              aria-current={category ? undefined : "true"}
              className={`interactive-button inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-bold ${
                category
                  ? "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#0F172A] hover:text-[#0F172A]"
                  : "border-[#0F172A] bg-[#0F172A] text-white"
              }`}
              href={storeListHref({ ...filters, category: undefined })}
            >
              {copy.filters.allCategories}
            </Link>
            {storeCategories.map((item) => {
              const isActive = category === item.id;
              // 지금 가격 탭에 상품이 없는 카테고리는 숨긴다. 단, 선택된 카테고리는 남겨 해제할 수 있게 한다.
              if (!isActive && (categoryCounts.get(item.id) ?? 0) === 0) return null;
              return (
                <Link
                  aria-current={isActive ? "true" : undefined}
                  className={`interactive-button inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-bold ${
                    isActive
                      ? "border-[#2b4bd0] bg-[#eef3ff] text-[#1d4ed8]"
                      : "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#0F172A] hover:text-[#0F172A]"
                  }`}
                  href={storeListHref({ ...filters, category: item.id })}
                  key={item.id}
                  title={locale === "ko" ? item.description : undefined}
                >
                  {copy.categories[item.id]}
                  <span className={`text-[11px] font-black ${isActive ? "text-[#1d4ed8]" : "text-[#a3aebf]"}`}>
                    {categoryCounts.get(item.id) ?? 0}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={copy.filters.priceLabel}>
              {storePriceFilters.map((option) => {
                const isActive = price === option.id;
                const label =
                  option.id === "all"
                    ? `${copy.filters.allPrice} ${counts.total}`
                    : option.id === "free"
                      ? `${copy.filters.freePrice} ${counts.free}`
                      : `${copy.filters.paidPrice} ${counts.paid}`;
                return (
                  <Link
                    aria-current={isActive ? "true" : undefined}
                    className={`interactive-button inline-flex min-h-8 items-center rounded-lg border px-2.5 text-[12px] font-bold ${
                      isActive
                        ? "border-[#ffd3ae] bg-[#fff2e6] text-[#b64b00]"
                        : "border-[#e3e9f2] bg-white text-[#7b8798] hover:border-[#c7d3e6] hover:text-[#0F172A]"
                    }`}
                    href={storeListHref({ ...filters, price: option.id })}
                    key={option.id}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
            <p className="text-[12px] font-bold text-[#8b98ab]">
              {copy.filters.count(filtered.length)}
              {isSearching ? ` · ${copy.filters.searching(query)}` : ""}
              {category ? ` · ${copy.categories[category]}` : ""}
            </p>
          </div>
        </Container>
      </section>

      {partnerCode || requestedProduct ? (
        <section aria-label="제휴 링크 안내" className="mt-5">
          <Container>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-[#dbe4f0] bg-[#f4f8ff] px-4 py-3 text-[13px]">
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1d4ed8]">
                {locale === "ko" ? "파트너 추천 링크로 접속" : "Referred by a partner"}
              </span>
              {requestedProduct ? <span className="font-bold text-[#0F172A]">{requestedProduct.name}</span> : null}
              {partnerCode ? (
                <span className="text-[#5b6779]">
                  {locale === "ko" ? "파트너 코드" : "Code"} {partnerCode}
                </span>
              ) : null}
              <span className="text-[11.5px] text-[#8290a8]">
                {locale === "ko"
                  ? "이 링크로 구매하시면 소개한 파트너에게 보상이 지급됩니다. 결제 금액은 같습니다."
                  : "Purchases through this link are credited to the referring partner. The price is the same."}
              </span>
            </div>
          </Container>
        </section>
      ) : null}

      {/* ── 구매 안심 4가지 ───────────────────────────────────────── */}
      <section aria-label="구매 안심 안내" className="mt-4">
        <Container>
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {[
              { title: "무료는 즉시 체험", line: "0원 상품은 가입 없이 바로" },
              { title: "유료는 결제 후 바로", line: "전자책은 결제 확인 즉시 다운로드" },
              { title: "24시간 · 3회 링크", line: "서명된 다운로드 링크, 재발급 가능" },
              { title: "다운로드 전 전액 환불", line: "청약철회 고지·동의 후 결제" },
            ].map((point) => (
              <li className="rounded-xl border border-[#eef1f7] bg-[#fbfcfe] px-3 py-2" key={point.title}>
                <p className="text-[12px] font-bold text-[#0F172A]">{point.title}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-[#8b98ab]">{point.line}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── 상품 목록 ─────────────────────────────────────────────── */}
      <section aria-labelledby="market-list-title" className="mt-6">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[19px] font-black tracking-tight text-[#0F172A]" id="market-list-title">
                {listTitle}
              </h2>
              <p className="mt-0.5 break-keep text-[12.5px] text-[#7b8798]">
                {copy.list.sub(copy.sort.options[sort])}
              </p>
            </div>
            {isSearching || category || sort !== "recommended" ? (
              <Link className="text-[12.5px] font-bold text-[#1d4ed8] underline underline-offset-2" href="/store">
                {copy.filters.seeAll}
              </Link>
            ) : null}
          </div>

          {filtered.length > 0 ? (
            <div className="mt-4">
              <MarketGrid copy={copy} listings={filtered} />
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-[#e6eaf0] bg-white p-8 text-center">
              <p className="text-[15px] font-bold text-[#0F172A]">{copy.filters.emptyTitle}</p>
              <p className="mt-1.5 break-keep text-[13px] text-[#5b6779]">{copy.filters.emptyBody}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link
                  className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13px] font-bold text-[#0F172A] hover:bg-[#f7f9fc]"
                  href="/store"
                >
                  {copy.filters.seeAll}
                </Link>
                <Link
                  className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#FF6F0F] px-4 text-[13px] font-black text-white hover:brightness-95"
                  href="/seller"
                >
                  {copy.filters.registerCta}
                </Link>
              </div>
            </div>
          )}
        </Container>
      </section>

      <section className="mt-12 sm:mt-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ffd9bd] bg-[#fff7ef] px-5 py-4">
            <div className="min-w-0">
              <p className="text-[14px] font-black text-[#0F172A]">내 상품도 마켓에 올릴 수 있습니다</p>
              <p className="mt-0.5 break-keep text-[12.5px] leading-5 text-[#8a5a2b]">
                무료(0원) 또는 9,900원 이상 유료 상품. 제휴 요율은 20~50% 안에서 판매자가 정합니다.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#0F172A] px-4 text-[13px] font-bold text-white hover:bg-[#1b2740]"
                href="/seller"
              >
                입점 안내 보기
              </Link>
              <Link
                className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13px] font-bold text-[#0F172A] hover:bg-[#f7f9fc]"
                href="/store/partner"
              >
                {copy.ctas.partnerManage}
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-6">
              <h2 className="text-lg font-black text-[#0F172A]">구매 전에 확인하세요</h2>
              <ul className="mt-4 grid gap-3 text-[13px] leading-6 text-[#5b6779]">
                <li>
                  <strong className="text-[#0F172A]">디지털 상품·용역</strong> — 전자책은 파일 다운로드,
                  진단·세팅·창업반은 일정 안내 후 진행합니다.
                </li>
                <li>
                  <strong className="text-[#0F172A]">청약철회</strong> — 파일을 내려받은 뒤에는 청약철회가
                  제한됩니다. 결제 화면에서 고지에 동의해야 결제됩니다.
                </li>
                <li>
                  <strong className="text-[#0F172A]">외부 서비스</strong> — 카드에 ‘사이트에서 열기’로 표시된
                  상품은 외부 사이트에서 가입·결제하며, 이용 조건은 그 사이트의 안내를 따릅니다.
                </li>
                <li>
                  <strong className="text-[#0F172A]">문의</strong> — 주문·환불은{" "}
                  <a className="font-semibold text-[#FF6F0F]" href={`mailto:${storeMeta.supportEmail}`}>
                    {storeMeta.supportEmail}
                  </a>
                  로 접수해 주세요. 영업일 3일 내 처리합니다.
                </li>
              </ul>
            </div>

            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-6">
              <h2 className="text-lg font-black text-[#0F172A]">자주 묻는 질문</h2>
              <dl className="mt-4 grid gap-4">
                {[
                  {
                    question: "수수료율은 어떻게 정해지나요?",
                    answer:
                      "상품마다 판매자가 정한 제휴 요율을 20~50% 안에서 표시합니다. 1건 판매에 한 번만 보상하고, 내가 소개한 파트너의 실적을 다시 나누는 2단계 보상은 하지 않습니다.",
                  },
                  {
                    question: "홍보 링크는 어떻게 쓰나요?",
                    answer:
                      "상품 카드의 홍보 링크 받기에서 내 파트너 코드를 넣으면 그 코드가 박힌 주소와 QR, 카톡·블로그에 붙일 문구가 한 번에 복사됩니다. 그 링크로 구매가 일어나면 내 실적으로 잡힙니다.",
                  },
                  {
                    question: "무료 상품과 유료 상품이 같이 있나요?",
                    answer:
                      "네. 무료 상품은 바로 체험·다운로드하고, 유료 상품은 9,900원부터 시작합니다. 위쪽의 전체·무료·유료 탭으로 나눠 볼 수 있습니다.",
                  },
                  {
                    question: "전자책은 언제 받나요?",
                    answer:
                      "결제가 확인되는 즉시 완료 화면에 다운로드 버튼이 열립니다. 링크는 24시간 동안 3회까지 사용할 수 있고, 만료되면 주문조회에서 다시 발급할 수 있습니다.",
                  },
                ].map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-[13px] font-bold text-[#0F172A]">Q. {faq.question}</dt>
                    <dd className="mt-1 break-keep text-[13px] leading-6 text-[#5b6779]">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-4">
            <StoreBusinessInfo />
          </div>
        </Container>
      </section>
    </div>
  );
}
