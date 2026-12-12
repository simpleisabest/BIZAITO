import type { Metadata } from "next";
import Link from "next/link";

import { StoreListingGrid } from "@/components/store/store-listing-card";
import { StoreCartLink } from "@/components/store/purchase-provider";
import { StoreSearchBar } from "@/components/store/store-search-bar";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";
import { storeMeta } from "@/config/store";
import { sellerProductToListing } from "@/lib/seller/listing";
import { listLiveSellerProducts, sellerReviewStats } from "@/lib/seller/service";
import {
  countStoreListings,
  filterStoreListings,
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

const pageDescription =
  "전자책·AI 에이전트·SaaS·PWA까지, 1인 사업자에게 필요한 디지털 상품과 앱을 한곳에서 찾는 BIZAITO 스토어. 무료는 바로 체험하고, 유료(9,900원~)는 결제 확인 후 바로 받습니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/store" },
  title: "스토어 · 디지털 상품과 앱",
  description: pageDescription,
  openGraph: {
    description: "광고는 켰는데 DB가 안 남는다면 — 랜딩·폼·문자·결제까지 자동으로 잇는 전자책·세팅·AI 도구. 무료는 바로, 유료는 결제 후 바로.",
    images: [{ alt: "BIZAITO 스토어 · 광고는 켰는데 DB가 안 남는다면", height: 630, url: "/brand/og-store.png", width: 1200 }],
    locale: "ko_KR",
    siteName: "BIZAITO",
    title: "광고는 켰는데, DB가 안 남는다면",
    type: "website",
    url: "/store",
  },
  twitter: {
    card: "summary_large_image",
    description: "전자책·세팅·AI 도구 — 무료는 체험, 유료는 결제 후 바로",
    images: ["/brand/og-store.png"],
    title: "광고는 켰는데, DB가 안 남는다면",
  },
};

const trustPoints = [
  { title: "무료는 즉시 체험", line: "0원 상품은 가입 없이 바로" },
  { title: "유료는 결제 후 바로", line: "전자책은 결제 확인 즉시 다운로드" },
  { title: "24시간 · 3회 링크", line: "서명된 다운로드 링크, 재발급 가능" },
  { title: "다운로드 전 전액 환불", line: "청약철회 고지·동의 후 결제" },
];

const faqs = [
  {
    question: "무료 상품과 유료 상품이 같이 있나요?",
    answer:
      "네. 무료(0원) 상품은 바로 체험·다운로드하고, 유료 상품은 9,900원부터 시작합니다. 스토어 위쪽의 전체·무료·유료 탭으로 나눠 볼 수 있습니다.",
  },
  {
    question: "회원가입 없이 살 수 있나요?",
    answer:
      "네. 전자책·세팅 상품은 이름과 결제 이메일만으로 주문할 수 있습니다. 주문조회는 주문번호와 결제 이메일로 본인 확인 후 이용합니다.",
  },
  {
    question: "전자책은 언제 받나요?",
    answer:
      "결제가 확인되는 즉시 완료 화면에 다운로드 버튼이 열립니다. 링크는 24시간 동안 3회까지 사용할 수 있고, 만료되면 주문조회에서 다시 발급할 수 있습니다.",
  },
  {
    question: "SaaS·앱은 스토어에서 결제하나요?",
    answer:
      "BIZAITO가 직접 판매하는 전자책·세팅·강의는 스토어에서 결제합니다. 외부에서 운영 중인 SaaS와 무료 앱은 카드에서 공식 사이트로 이동하며, 가격·약관은 그 사이트의 안내를 따릅니다.",
  },
];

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
  const filtered = filterStoreListings(allListings, { ...filters, reviewStats });
  const isSearching = query.length > 0;
  const sections = groupStoreListingsByCategory(
    filterStoreListings(allListings, { price, sort, reviewStats }),
  );
  // 카테고리 칩의 개수는 지금 고른 가격 탭 기준으로 센다(전체 17 · 무료 10 · 유료 4와 어긋나지 않게).
  const categoryCounts = new Map<StoreCategoryId, number>(
    groupStoreListingsByCategory(filterStoreListings(allListings, { price })).map((section) => [
      section.category.id,
      section.listings.length,
    ]),
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BIZAITO 스토어",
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
          availability:
            listing.status === "live"
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
          url:
            listing.linkKind === "external" && listing.href
              ? listing.href
              : `https://www.bizaito.com/store/${listing.slug}`,
        },
      },
    })),
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#fff7ef_0%,#ffffff_34%)] pb-16 sm:pb-20">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      <section className="pt-8 sm:pt-12">
        <Container>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">BIZAITO STORE</p>
              <h1 className="mt-2 text-[1.7rem] font-black leading-[1.2] tracking-tight text-[#18243a] sm:text-4xl">
                필요한 디지털 상품과 앱을,
                <br className="sm:hidden" /> <span className="text-[#FF6F0F]">한곳에서</span>
              </h1>
              <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[#697386] sm:text-[15px]">
                전자책·AI 에이전트·SaaS·PWA·강의까지. 무료는 바로 써 보고, 유료는 결제 확인 후 바로
                받습니다. 카테고리별로 자동 진열되고, 검색과 필터로 원하는 것만 골라 보세요.
              </p>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <StoreCartLink />
              <Link
                className="interactive-button inline-flex min-h-9 items-center rounded-full border border-[#d5dce7] bg-white px-3.5 text-[12.5px] font-bold text-[#18243a] hover:border-[#FF6F0F] hover:text-[#c2410c]"
                href="/store/partner"
              >
                판매자·마케터 포털
              </Link>
            </div>
          </div>

          <div className="mt-5 max-w-[680px]">
            <StoreSearchBar filters={filters} />
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {trustPoints.map((point) => (
              <li className="rounded-xl border border-[#f0e2d6] bg-white/80 px-3.5 py-2.5" key={point.title}>
                <p className="text-[12.5px] font-bold text-[#18243a]">{point.title}</p>
                <p className="mt-0.5 text-[11.5px] leading-5 text-[#8290a8]">{point.line}</p>
              </li>
            ))}
          </ul>

          {/* 2026-12-10 대표님 지시 — 스토어 첫 자리는 온라인 세일즈맨 365(주력). */}
          <div className="mt-4 overflow-hidden rounded-[22px] bg-[linear-gradient(120deg,#0c1530_0%,#1b2a6b_50%,#4c1d95_100%)] p-5 text-white sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-black tracking-[0.18em] text-[#9ec1ff]">FLAGSHIP · BIZAITO</p>
                <p className="mt-1.5 text-[1.15rem] font-black leading-6 sm:text-[1.3rem]">
                  온라인 세일즈맨 365 — Gmail 하나로 30개 언어 자동 영업
                </p>
                <p className="mt-1.5 max-w-[42rem] text-[12.5px] leading-6 text-white/75">
                  아무것도 안 하셔도 됩니다. 구축 550,000원부터, 하루 1~10편 자동 발행·20종 라인업까지
                  한 번에 세팅합니다.
                </p>
              </div>
              <Link
                className="interactive-button inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-3 text-[14px] font-black text-[#123a8c] hover:bg-[#eef3ff]"
                href="/salesman365"
              >
                30초 견적 계산하기
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {sellerListings.length > 0 ? (
        <section aria-labelledby="new-sellers-title" className="mt-8 sm:mt-10">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="new-sellers-title">
                  셀러가 직접 올린 새 상품
                </h2>
                <p className="mt-1 text-[13px] text-[#697386]">
                  승인 대기 없이 셀프로 등록된 상품입니다. 무료는 로그인 후 바로 받고, 유료는 판매자에게 문의합니다.
                </p>
              </div>
              <Link className="text-[12.5px] font-bold text-[#c2410c] hover:underline" href="/seller#register">
                내 상품도 등록하기 →
              </Link>
            </div>
            <div className="mt-4">
              <StoreListingGrid listings={sellerListings.slice(0, 6)} />
            </div>
          </Container>
        </section>
      ) : null}

      {partnerCode || requestedProduct ? (
        <section aria-label="제휴 링크 안내" className="mt-6">
          <Container>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-[#dbe4f0] bg-[#f4f8ff] px-4 py-3 text-[13px]">
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1d4ed8]">
                파트너 추천 링크로 접속
              </span>
              {requestedProduct ? (
                <span className="font-bold text-[#18243a]">{requestedProduct.name}</span>
              ) : null}
              {partnerCode ? <span className="text-[#697386]">파트너 코드 {partnerCode}</span> : null}
              <span className="text-[11.5px] text-[#8290a8]">
                이 링크로 구매하시면 소개한 파트너에게 보상이 지급됩니다. 결제 금액은 같습니다.
              </span>
            </div>
          </Container>
        </section>
      ) : null}

      <section aria-label="스토어 필터" className="mt-8 sm:mt-10">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="가격 필터">
              {storePriceFilters.map((option) => {
                const isActive = price === option.id;
                return (
                  <Link
                    aria-current={isActive ? "true" : undefined}
                    className={`interactive-button inline-flex min-h-9 items-center rounded-full border px-3.5 text-[13px] font-bold ${
                      isActive
                        ? "border-[#18243a] bg-[#18243a] text-white"
                        : "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#FF6F0F] hover:text-[#c2410c]"
                    }`}
                    href={storeListHref({ ...filters, price: option.id })}
                    key={option.id}
                  >
                    {option.id === "all" ? `전체 ${counts.total}` : option.label}
                    {option.id === "free" ? ` ${counts.free}` : null}
                    {option.id === "paid" ? ` ${counts.paid}` : null}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-1 text-[12px]" role="group" aria-label="정렬">
              <span className="mr-1 text-[#8290a8]">정렬</span>
              {storeSortOptions.map((option) => {
                const isActive = sort === option.id;
                return (
                  <Link
                    aria-current={isActive ? "true" : undefined}
                    className={`rounded-full px-2.5 py-1.5 font-bold ${
                      isActive ? "bg-[#fff2e8] text-[#c2410c]" : "text-[#8290a8] hover:text-[#18243a]"
                    }`}
                    href={storeListHref({ ...filters, sort: option.id })}
                    key={option.id}
                  >
                    {option.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <nav aria-label="스토어 카테고리" className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            <Link
              aria-current={category ? undefined : "true"}
              className={`interactive-button inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-bold ${
                category
                  ? "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#FF6F0F] hover:text-[#c2410c]"
                  : "border-[#ffd9bd] bg-[#fff2e8] text-[#c2410c]"
              }`}
              href={storeListHref({ ...filters, category: undefined })}
            >
              전체 카테고리
            </Link>
            {storeCategories.map((item) => {
              const isActive = category === item.id;
              // 지금 가격 탭에 상품이 없는 카테고리는 숨긴다. 단, 선택된 카테고리는 남겨 해제할 수 있게 한다.
              if (!isActive && (categoryCounts.get(item.id) ?? 0) === 0) return null;
              return (
                <Link
                  aria-current={isActive ? "true" : undefined}
                  className={`interactive-button inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-bold ${
                    isActive
                      ? "border-[#ffd9bd] bg-[#fff2e8] text-[#c2410c]"
                      : "border-[#dde3ec] bg-white text-[#5b6779] hover:border-[#FF6F0F] hover:text-[#c2410c]"
                  }`}
                  href={storeListHref({ ...filters, category: item.id })}
                  key={item.id}
                  title={item.description}
                >
                  {item.label} {categoryCounts.get(item.id) ?? 0}
                </Link>
              );
            })}
          </nav>
        </Container>
      </section>

      {isSearching || category || sort === "reviews" ? (
        <section aria-labelledby="store-results-title" className="mt-8">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="store-results-title">
                  {isSearching
                    ? `‘${query}’ 검색 결과`
                    : category
                      ? storeCategories.find((item) => item.id === category)?.label
                      : "후기 많은 순"}
                </h2>
                <p className="mt-1 text-[13px] text-[#697386]">
                  {filtered.length}개 상품
                  {price !== "all" ? ` · ${storePriceFilters.find((option) => option.id === price)?.label}` : ""}
                </p>
              </div>
              <Link
                className="text-[12.5px] font-bold text-[#c2410c] underline underline-offset-2"
                href={storeListHref({ price, sort })}
              >
                전체 상품 보기
              </Link>
            </div>

            {filtered.length > 0 ? (
              <div className="mt-5">
                <StoreListingGrid listings={filtered} />
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[#e6eaf0] bg-white p-8 text-center">
                <p className="text-[15px] font-bold text-[#18243a]">조건에 맞는 상품이 없습니다.</p>
                <p className="mt-1.5 text-[13px] text-[#697386]">
                  검색어를 줄이거나 가격 필터를 바꿔 보세요. 없는 상품은 셀러가 직접 등록할 수 있습니다.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Link
                    className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
                    href="/store"
                  >
                    전체 상품 보기
                  </Link>
                  <Link
                    className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#FF6F0F] px-4 text-[13px] font-black text-white hover:brightness-95"
                    href="/seller"
                  >
                    셀프 입점하기
                  </Link>
                </div>
              </div>
            )}
          </Container>
        </section>
      ) : (
        <div className="mt-2">
          {sections.length === 0 ? (
            <section className="mt-6">
              <Container>
                <div className="rounded-2xl border border-[#e6eaf0] bg-white p-8 text-center">
                  <p className="text-[15px] font-bold text-[#18243a]">이 가격대의 상품이 아직 없습니다.</p>
                  <Link
                    className="mt-4 inline-flex text-[13px] font-bold text-[#c2410c] underline underline-offset-2"
                    href={storeListHref({ sort })}
                  >
                    전체 상품 보기
                  </Link>
                </div>
              </Container>
            </section>
          ) : (
            sections.map((section) => (
              <section
                aria-labelledby={`store-section-${section.category.id}`}
                className="mt-10 sm:mt-12"
                key={section.category.id}
              >
                <Container>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div className="min-w-0">
                      <h2
                        className="flex items-center gap-2 text-xl font-black tracking-tight text-[#18243a] sm:text-[22px]"
                        id={`store-section-${section.category.id}`}
                      >
                        {section.category.label}
                        <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-bold text-[#64748b]">
                          {section.listings.length}
                        </span>
                      </h2>
                      <p className="mt-1 text-[13px] text-[#697386]">{section.category.description}</p>
                    </div>
                    <Link
                      className="text-[12.5px] font-bold text-[#c2410c] hover:underline"
                      href={storeListHref({ price, sort, category: section.category.id })}
                    >
                      모아 보기 →
                    </Link>
                  </div>
                  <div className="mt-4">
                    <StoreListingGrid listings={section.listings} />
                  </div>
                </Container>
              </section>
            ))
          )}
        </div>
      )}

      <section className="mt-12 sm:mt-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ffd9bd] bg-[#fff7ef] px-5 py-4">
            <div className="min-w-0">
              <p className="text-[14px] font-black text-[#18243a]">내 상품도 스토어에 올릴 수 있습니다</p>
              <p className="mt-0.5 text-[12.5px] leading-5 text-[#8a5a2b]">
                무료(0원) 또는 9,900원 이상 유료 상품. 판매 조건은 입점 안내에서 확인하세요.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                className="interactive-button inline-flex min-h-10 items-center rounded-xl bg-[#18243a] px-4 text-[13px] font-bold text-white hover:bg-[#0f172a]"
                href="/seller"
              >
                입점 안내 보기
              </Link>
              <Link
                className="interactive-button inline-flex min-h-10 items-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
                href="/store/partner"
              >
                판매자·마케터 포털
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-6">
              <h2 className="text-lg font-black text-[#18243a]">구매 전에 확인하세요</h2>
              <ul className="mt-4 grid gap-3 text-[13px] leading-6 text-[#697386]">
                <li>
                  <strong className="text-[#18243a]">디지털 상품·용역</strong> — 전자책은 파일 다운로드,
                  진단·세팅·창업반은 일정 안내 후 진행합니다.
                </li>
                <li>
                  <strong className="text-[#18243a]">청약철회</strong> — 파일을 내려받은 뒤에는 청약철회가
                  제한됩니다. 결제 화면에서 고지에 동의해야 결제됩니다.
                </li>
                <li>
                  <strong className="text-[#18243a]">외부 서비스</strong> — 카드에 ‘사이트에서 열기’로 표시된
                  상품은 외부 사이트에서 가입·결제하며, 이용 조건은 그 사이트의 안내를 따릅니다.
                </li>
                <li>
                  <strong className="text-[#18243a]">문의</strong> — 주문·환불은{" "}
                  <a className="font-semibold text-[#FF6F0F]" href={`mailto:${storeMeta.supportEmail}`}>
                    {storeMeta.supportEmail}
                  </a>
                  로 접수해 주세요. 영업일 3일 내 처리합니다.
                </li>
              </ul>
            </div>

            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-6">
              <h2 className="text-lg font-black text-[#18243a]">자주 묻는 질문</h2>
              <dl className="mt-4 grid gap-4">
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-[13px] font-bold text-[#18243a]">Q. {faq.question}</dt>
                    <dd className="mt-1 text-[13px] leading-6 text-[#697386]">{faq.answer}</dd>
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
