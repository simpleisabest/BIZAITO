/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

import { Container } from "@/components/ui";
import {
  AffiliateCopyButton,
  SellerReportButton,
  SellerReviewForm,
} from "@/components/store/seller-product-actions";
import { SellerInquiryChat } from "@/components/store/seller-inquiry-chat";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { affiliatePolicy, formatRate, settlementComparison } from "@/config/affiliate";
import { formatKrw } from "@/config/store";
import { averageRating, sellerCategoryLabel, sellerProductHashtags, type SellerProduct, type SellerReview } from "@/lib/seller/domain";

function DescriptionBody({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];

  function flushList() {
    if (list.length === 0) return;
    blocks.push(
      <ul className="mt-2 grid gap-1.5 pl-1" key={`list-${blocks.length}`}>
        {list.map((item) => (
          <li className="flex gap-2 text-[13.5px] leading-7 text-[#4b5563]" key={item}>
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#FF6F0F]">
              ·
            </span>
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ul>,
    );
    list = [];
  }

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) {
      flushList();
      return;
    }
    if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h3 className="mt-6 text-[15px] font-black text-[#18243a]" key={`h-${index}`}>
          {line.slice(3)}
        </h3>,
      );
      return;
    }
    if (line.startsWith("# ")) {
      flushList();
      blocks.push(
        <h3 className="mt-6 text-[16px] font-black text-[#18243a]" key={`h-${index}`}>
          {line.slice(2)}
        </h3>,
      );
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      list.push(line.replace(/^[-*]\s+/, ""));
      return;
    }
    flushList();
    blocks.push(
      <p className="mt-2 text-[13.5px] leading-7 text-[#4b5563]" key={`p-${index}`}>
        {line}
      </p>,
    );
  });
  flushList();
  return <div className="mt-3">{blocks}</div>;
}

export function SellerProductDetail({
  product,
  reviews,
}: {
  product: SellerProduct;
  reviews: readonly SellerReview[];
}) {
  const isFree = product.priceKrw === 0;
  const rating = averageRating(reviews);
  const settlement = settlementComparison(product.priceKrw, product.affiliateRate);
  const hashtags = sellerProductHashtags(product);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bizaito.com";
  const productUrl = `${siteUrl}/store/${product.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.tagline,
    sku: `SELLER-${product.slug}`,
    brand: { "@type": "Brand", name: product.sellerName },
    ...(rating && reviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rating,
            reviewCount: reviews.length,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: product.priceKrw,
      priceCurrency: "KRW",
      availability: "https://schema.org/InStock",
      url: productUrl,
      seller: { "@type": "Organization", name: product.sellerName },
    },
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#fff7ef_0%,#ffffff_30%)] pb-24 sm:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <Container className="pt-6 sm:pt-8">
        <nav aria-label="위치" className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#8290a8]">
          <Link className="hover:text-[#FF6F0F]" href="/store">
            스토어
          </Link>
          <span aria-hidden="true">›</span>
          <Link className="hover:text-[#FF6F0F]" href={`/store?category=${product.category}`}>
            {sellerCategoryLabel(product.category)}
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-[#697386]">{product.title}</span>
        </nav>

        <section className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)] lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-[#fff2e8] px-3 py-1 text-[11px] font-black text-[#b64b00]">
                셀러 셀프 입점
              </span>
              <span className="inline-flex rounded-full bg-[#f1f5f9] px-2.5 py-1 text-[11px] font-bold text-[#64748b]">
                {sellerCategoryLabel(product.category)}
              </span>
              {product.affiliateRate > 0 ? (
                <span className="inline-flex rounded-full bg-[#f0edff] px-2.5 py-1 text-[11px] font-bold text-[#5b21b6]">
                  추천하면 {formatRate(product.affiliateRate)} 수익
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-start gap-4">
              {product.logoUrl ? (
                <img alt="" className="size-16 shrink-0 rounded-2xl border border-[#e6eaf0] object-cover" src={product.logoUrl} />
              ) : null}
              <div className="min-w-0">
                <h1 className="text-[1.9rem] font-black leading-[1.18] tracking-tight text-[#18243a] sm:text-4xl">{product.title}</h1>
                <p className="mt-2 text-[15px] font-semibold leading-7 text-[#c2410c] sm:text-base">{product.tagline}</p>
                <p className="mt-1 text-[12px] text-[#8290a8]">판매자 · {product.sellerName}</p>
              </div>
            </div>

            {product.thumbnailUrl ? (
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#e6eaf0] bg-white">
                <img alt={`${product.title} 썸네일`} className="h-auto w-full object-cover" src={product.thumbnailUrl} />
              </div>
            ) : null}

            <dl className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <dt className="text-[11px] font-bold tracking-[0.12em] text-[#8290a8]">판매가</dt>
                <dd className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-[30px] font-black leading-none text-[#18243a]">{formatKrw(product.priceKrw)}</span>
                  <span className="text-[12px] font-semibold text-[#8290a8]">VAT 포함</span>
                </dd>
              </div>
              {reviews.length > 0 ? (
                <div className="text-[12.5px] text-[#697386]">
                  <span aria-hidden="true" className="text-[#f59e0b]">
                    ★
                  </span>{" "}
                  <strong className="text-[#18243a]">{rating}</strong> · 후기 {reviews.length}개
                </div>
              ) : (
                <div className="text-[12px] text-[#8290a8]">첫 후기를 기다리고 있습니다</div>
              )}
            </dl>

            <div className="mt-6 rounded-[18px] border border-[#e6eaf0] bg-white p-5">
              <h2 className="text-[15px] font-black text-[#18243a]">상품 소개</h2>
              <DescriptionBody text={product.description} />
              {product.detailImages.length > 0 ? (
                <div className="mt-5 grid gap-3">
                  {product.detailImages.map((image) => (
                    <img alt={`${product.title} 상세 이미지`} className="h-auto w-full rounded-xl border border-[#e6eaf0]" key={image} src={image} />
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[11px] text-[#8290a8]">
                공개 {product.createdAt.slice(0, 10)} · 다운로드 {product.downloadCount}회
              </span>
              <SellerReportButton slug={product.slug} />
            </div>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-24">
            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[13px] font-semibold text-[#697386]">{product.title}</p>
                <p className="text-[19px] font-black text-[#18243a]">{formatKrw(product.priceKrw)}</p>
              </div>
              <div className="mt-2 grid gap-1 border-t border-[#eef1f5] pt-2 text-[12px] text-[#8290a8]">
                <p className="flex justify-between">
                  <span>입점 수수료</span>
                  <span>{formatRate(affiliatePolicy.platformFeeRate)} · PG 포함</span>
                </p>
                <p className="flex justify-between">
                  <span>제휴 요율</span>
                  <span>{product.affiliateRate > 0 ? formatRate(product.affiliateRate) : "미사용"}</span>
                </p>
                <p className="flex justify-between">
                  <span>전달</span>
                  <span>{isFree ? "로그인 후 다운로드" : "구매 문의 후 안내"}</span>
                </p>
              </div>

              <div className="mt-4 grid gap-2">
                {isFree ? (
                  <>
                    <Link
                      className="interactive-button flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white shadow-[0_8px_20px_rgba(255,111,15,0.26)] hover:brightness-95"
                      href={`/store/${product.slug}/thanks`}
                    >
                      무료로 받기
                    </Link>
                    <p className="text-center text-[11px] leading-4 text-[#8290a8]">로그인 후 다운로드 · 받은 뒤 추천 링크로 수익 받기</p>
                  </>
                ) : (
                  <>
                    <a
                      className="interactive-button flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white hover:brightness-95"
                      href="#inquiry"
                    >
                      판매자에게 구매 문의
                    </a>
                    <p className="text-center text-[11px] leading-4 text-[#8290a8]">
                      유료 셀러 상품의 카드 결제는 PG 심사 후 열립니다. 지금은 1:1 문의로 구매를 진행합니다.
                    </p>
                  </>
                )}
                {product.serviceUrl ? (
                  <a
                    className="interactive-button flex w-full items-center justify-center rounded-xl border border-[#d5dce7] bg-white py-3 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
                    href={product.serviceUrl}
                    rel="nofollow noopener noreferrer"
                    target="_blank"
                  >
                    서비스 사이트 먼저 보기
                  </a>
                ) : null}
              </div>

              <ul className="mt-4 grid gap-1.5 text-[11px] leading-4 text-[#8290a8]">
                <li>· 셀러가 직접 등록한 상품입니다</li>
                <li>· 결제·환불 문의는 1:1 채팅으로</li>
                <li>· 외부 직거래 유도는 자동 숨김</li>
              </ul>
            </div>

            {product.affiliateRate > 0 ? (
              <div className="mt-3">
                <AffiliateCopyButton rate={product.affiliateRate} slug={product.slug} />
                <p className="mt-2 rounded-xl bg-[#fbfcfe] px-3 py-2 text-[10.5px] leading-4 text-[#8290a8]">
                  제휴 판매 시 판매자 실수령은 {formatKrw(settlement.sellerNetAffiliate)}입니다(마케터 수수료 {formatKrw(settlement.affiliateGross)} 차감, VAT 포함).
                </p>
              </div>
            ) : null}
          </aside>
        </section>

        <section aria-labelledby="reviews-title" className="mt-12 sm:mt-16">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="reviews-title">
                구매자 후기
              </h2>
              <p className="mt-1 text-[12.5px] text-[#697386]">
                실제 구매·다운로드 이력이 확인된 사용자만 남길 수 있습니다.
              </p>
            </div>
            {reviews.length > 0 ? (
              <span className="text-[12.5px] text-[#697386]">
                <span aria-hidden="true" className="text-[#f59e0b]">
                  ★
                </span>{" "}
                {rating} · {reviews.length}개
              </span>
            ) : null}
          </div>

          {reviews.length > 0 ? (
            <ul className="mt-4 grid gap-2">
              {reviews.slice(0, 10).map((review) => (
                <li className="rounded-xl border border-[#e6eaf0] bg-white p-4" key={review.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12.5px] font-bold text-[#18243a]">
                      {review.buyerName}
                      <span className="ml-2 rounded-full bg-[#eaf8ee] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">구매 확인</span>
                    </p>
                    <p className="text-[11.5px] text-[#8290a8]">
                      <span aria-hidden="true" className="text-[#f59e0b]">
                        {"★".repeat(review.rating)}
                      </span>{" "}
                      {review.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-[13px] leading-6 text-[#4b5563]">{review.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-[#d5dce7] bg-[#fbfcfe] px-4 py-6 text-center text-[12.5px] text-[#8290a8]">
              아직 후기가 없습니다. 받아 보셨다면 첫 후기를 남겨 주세요.
            </p>
          )}

          <SellerReviewForm slug={product.slug} />
        </section>

        <SellerInquiryChat productSlug={product.slug} productTitle={product.title} />

        <section className="mt-10">
          <h2 className="text-[13px] font-bold text-[#697386]">이 상품의 태그</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {hashtags.map((tag) => (
              <li className="rounded-full bg-[#f1f5f9] px-3 py-1 text-[11.5px] font-semibold text-[#64748b]" key={tag}>
                #{tag}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-8">
          <StoreBusinessInfo />
        </div>
        <p className="mt-3 text-[11px] leading-5 text-[#8290a8]">
          이 상품은 셀러가 직접 등록·관리합니다. 상품 문의·환불은 위 1:1 채팅으로 판매자에게 접수해 주세요. 분쟁 시 비자이토가 중재에 참여합니다.
        </p>
      </Container>
    </div>
  );
}
