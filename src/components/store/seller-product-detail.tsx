/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

import { Container } from "@/components/ui";
import {
  SellerReportButton,
  SellerReviewForm,
} from "@/components/store/seller-product-actions";
import { SellerInquiryChat } from "@/components/store/seller-inquiry-chat";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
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

/**
 * 셀러 셀프 입점 상품 상세 — 고객 화면.
 *
 * 2026-12-12 대표님 지시
 * - 내부 분배 구조·수수료율·결제대행사 이름은 고객 화면에 쓰지 않는다.
 * - 비자이토 직접 판매 상품과 같은 톤(남색 히어로 + 흰 본문 + 하단 고정 구매바)으로 맞춘다.
 * - 판매자 정보·문의·환불 책임 안내는 그대로 유지한다.
 */
export function SellerProductDetail({
  product,
  reviews,
}: {
  product: SellerProduct;
  reviews: readonly SellerReview[];
}) {
  const isFree = product.priceKrw === 0;
  const rating = averageRating(reviews);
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
    <div className="min-w-0 bg-white pb-28 sm:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      {/* 히어로 */}
      <section className="bg-[#0F172A] pb-8 sm:pb-10">
        <Container className="pt-5 sm:pt-7">
          <nav aria-label="위치" className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#93a6c4]">
            <Link className="hover:text-white" href="/store">
              스토어
            </Link>
            <span aria-hidden="true">›</span>
            <Link className="hover:text-white" href={`/store?category=${product.category}`}>
              {sellerCategoryLabel(product.category)}
            </Link>
            <span aria-hidden="true">›</span>
            <span className="text-[#cbd5e1]">{product.title}</span>
          </nav>

          <div className="mt-4 flex flex-wrap items-start gap-4">
            {product.logoUrl ? (
              <img alt="" className="size-16 shrink-0 rounded-2xl border border-white/15 object-cover" src={product.logoUrl} />
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-[#dbe4f0]">
                  셀러 셀프 입점
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-[#dbe4f0]">
                  {sellerCategoryLabel(product.category)}
                </span>
              </div>
              <h1 className="mt-3 text-[1.8rem] font-black leading-[1.24] tracking-tight text-white sm:text-[2.3rem]">
                {product.title}
              </h1>
              <p className="mt-2 text-[15px] font-semibold leading-7 text-[#ffb27a]">{product.tagline}</p>
              <p className="mt-1.5 text-[12px] text-[#9fb3d1]">
                판매자 · {product.sellerName}
                {reviews.length > 0 ? ` · ★ ${rating} · 후기 ${reviews.length}개` : " · 첫 후기를 기다리는 중"}
              </p>
            </div>
          </div>

          {product.thumbnailUrl ? (
            <div className="mt-5 overflow-hidden rounded-[20px] border border-white/10">
              <img alt={`${product.title} 대표 이미지`} className="h-auto w-full object-cover" src={product.thumbnailUrl} />
            </div>
          ) : null}
        </Container>
      </section>

      <Container className="pt-6 sm:pt-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)] lg:items-start">
          <div className="min-w-0">
            <section className="rounded-[22px] border border-[#e2e8f0] bg-white p-5 sm:p-6">
              <h2 className="text-[18px] font-black text-[#0F172A]">상품 소개</h2>
              <DescriptionBody text={product.description} />
              {product.detailImages.length > 0 ? (
                <div className="mt-5 grid gap-3">
                  {product.detailImages.map((image) => (
                    <img alt={`${product.title} 상세 이미지`} className="h-auto w-full rounded-xl border border-[#e2e8f0]" key={image} src={image} />
                  ))}
                </div>
              ) : null}
            </section>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[11px] text-[#8290a8]">
                공개 {product.createdAt.slice(0, 10)} · 다운로드 {product.downloadCount}회
              </span>
              <SellerReportButton slug={product.slug} />
            </div>

            <section aria-labelledby="reviews-title" className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="reviews-title">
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
                    <li className="rounded-xl border border-[#e2e8f0] bg-white p-4" key={review.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12.5px] font-bold text-[#18243a]">
                          {review.buyerName}
                          <span className="ml-2 rounded-full bg-[#eaf8ee] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                            구매 확인
                          </span>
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
                <p className="mt-4 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-center text-[12.5px] leading-6 text-[#8290a8]">
                  아직 후기가 없습니다. 없는 후기를 지어내지 않습니다. 받아 보셨다면 첫 후기를 남겨 주세요.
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
          </div>

          {/* 구매 박스 */}
          <aside className="min-w-0 lg:sticky lg:top-24">
            <div className="rounded-[22px] border border-[#e2e8f0] bg-white p-5 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
              <p className="text-[12px] font-bold text-[#64748b]">{product.title}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-[26px] font-black leading-none text-[#0F172A]">{formatKrw(product.priceKrw)}</span>
                <span className="text-[12px] font-semibold text-[#8290a8]">VAT 포함</span>
              </p>

              <div className="mt-3 grid gap-1 rounded-xl bg-[#f8fafc] px-3.5 py-3 text-[12px] leading-5 text-[#475569]">
                <p className="font-bold text-[#0F172A]">{isFree ? "로그인 후 바로 다운로드" : "판매자에게 구매 문의"}</p>
                <p>{isFree ? "무료 상품입니다. 받은 뒤 후기를 남길 수 있습니다." : "결제·전달 일정은 판매자가 안내합니다."}</p>
                <p>문의 응답은 1:1 채팅 또는 이메일로 받습니다.</p>
              </div>

              <div className="mt-4 grid gap-2">
                {isFree ? (
                  <Link
                    className="interactive-button flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white shadow-[0_8px_20px_rgba(255,111,15,0.26)] hover:brightness-95"
                    href={`/store/${product.slug}/thanks`}
                  >
                    무료로 받기
                  </Link>
                ) : (
                  <a
                    className="interactive-button flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white hover:brightness-95"
                    href="#inquiry"
                  >
                    판매자에게 구매 문의
                  </a>
                )}
                {product.serviceUrl ? (
                  <a
                    className="interactive-button flex w-full items-center justify-center rounded-xl border border-[#cbd5e1] bg-white py-3 text-[13px] font-bold text-[#0F172A] hover:bg-[#f8fafc]"
                    href={product.serviceUrl}
                    rel="nofollow noopener noreferrer"
                    target="_blank"
                  >
                    서비스 사이트 먼저 보기
                  </a>
                ) : null}
              </div>

              <ul className="mt-3 grid gap-1 text-[11px] leading-5 text-[#8290a8]">
                <li>· 셀러가 직접 등록한 상품입니다</li>
                <li>· 결제·환불 문의는 1:1 채팅으로 판매자에게</li>
                <li>· 외부 직거래 유도는 자동 숨김</li>
              </ul>
            </div>

            {product.affiliateRate > 0 ? (
              <div className="mt-3 rounded-[18px] border border-[#e2e8f0] bg-[#f8fafc] p-4">
                <p className="text-[12px] font-black text-[#0F172A]">이 상품을 소개하고 보상받기</p>
                <p className="mt-1 text-[11.5px] leading-5 text-[#64748b]">
                  파트너 링크로 판매되면 상품별 20~50%를 받습니다(1단계 단일 보상).
                </p>
                <Link
                  className="mt-2 inline-flex text-[12px] font-black text-[#1d4ed8] underline underline-offset-2"
                  href="/store/partner"
                >
                  파트너 포털에서 링크 만들기 →
                </Link>
              </div>
            ) : null}
          </aside>
        </div>

        <div className="mt-8">
          <StoreBusinessInfo />
        </div>
        <p className="mt-3 text-[11px] leading-5 text-[#8290a8]">
          이 상품은 셀러가 직접 등록·관리합니다. 상품 정보·가격·광고·환불 책임은 판매자에게 있으며, 상품 문의·환불은 위
          1:1 채팅으로 판매자에게 접수해 주세요. 분쟁이 접수되면 비자이토가 중재에 참여합니다.
        </p>
      </Container>

      {/* 모바일 하단 고정 구매바 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2e8f0] bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur sm:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 shrink-0 pl-1 pr-1">
            <p className="text-[10px] font-bold text-[#94a3b8]">판매가</p>
            <p className="text-[15px] font-black leading-5 text-[#0F172A]">{formatKrw(product.priceKrw)}</p>
          </div>
          {isFree ? (
            <Link
              className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#FF6F0F] px-4 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.3)] touch-manipulation"
              href={`/store/${product.slug}/thanks`}
            >
              무료로 받기
            </Link>
          ) : (
            <a
              className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#FF6F0F] px-4 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.3)] touch-manipulation"
              href="#inquiry"
            >
              판매자에게 구매 문의
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
