import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  StoreAddToCartButton,
  StoreBuyBar,
} from "@/components/store/purchase-provider";
import { StoreCopyPayLink, StorePayLink } from "@/components/store/pay-link";
import { SellerInquiryChat } from "@/components/store/seller-inquiry-chat";
import { SellerProductDetail } from "@/components/store/seller-product-detail";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";
import { affiliatePolicy } from "@/config/affiliate";
import { company } from "@/config/company";
import { findStoreDetail } from "@/config/store-detail";
import {
  findStoreProduct,
  formatKrw,
  storeMeta,
  storeProductSlugs,
  vatBreakdown,
} from "@/config/store";
import { findSellerProductSafe, listSellerReviewsSafe } from "@/lib/seller/service";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return storeProductSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = findStoreProduct(slug);
  if (!product) {
    const sellerProduct = await findSellerProductSafe(slug);
    if (!sellerProduct) return { title: "상품을 찾을 수 없습니다" };
    const sellerDescription = `${sellerProduct.tagline} · ${formatKrw(sellerProduct.priceKrw)} (VAT 포함) · 셀러 셀프 입점 상품`;
    return {
      alternates: { canonical: `/store/${sellerProduct.slug}` },
      title: sellerProduct.title,
      description: sellerDescription,
      robots: sellerProduct.status === "live" ? undefined : { index: false, follow: false },
      openGraph: {
        description: sellerDescription,
        title: `${sellerProduct.title} · BIZAITO 스토어`,
        type: "website",
        images: sellerProduct.thumbnailUrl ? [{ url: sellerProduct.thumbnailUrl }] : undefined,
      },
    };
  }
  const description = `${product.subtitle} · ${formatKrw(product.priceKrw)} (VAT 포함) · ${product.delivery}`;
  return {
    alternates: { canonical: `/store/${product.slug}` },
    title: product.title,
    description,
    openGraph: {
      description,
      title: `${product.title} · BIZAITO 스토어`,
      type: "website",
      images: product.preview[0] ? [{ url: product.preview[0].src }] : undefined,
    },
  };
}

export default async function StoreProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = findStoreProduct(slug);
  if (!product) {
    const sellerProduct = await findSellerProductSafe(slug);
    if (!sellerProduct) notFound();
    if (sellerProduct.status !== "live") {
      return (
        <Container className="py-20 text-center">
          <p className="text-[11px] font-black tracking-[0.16em] text-[#b45309]">HIDDEN PRODUCT</p>
          <h1 className="mt-2 text-xl font-black text-[#18243a]">이 상품은 현재 숨김 처리되었습니다</h1>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-[#697386]">
            {sellerProduct.hiddenReason ?? "판매자 요청 또는 운영 정책에 따라 잠시 내려갔습니다."}
            <br />
            판매자 회원은 그대로이며, 다른 상품은 계속 판매됩니다.
          </p>
          <Link className="mt-6 inline-flex rounded-xl bg-[#18243a] px-5 py-3 text-[13px] font-bold text-white" href="/store">
            다른 상품 보기
          </Link>
        </Container>
      );
    }
    const sellerReviews = await listSellerReviewsSafe(sellerProduct.slug);
    return <SellerProductDetail product={sellerProduct} reviews={sellerReviews} />;
  }

  const vat = vatBreakdown(product.priceKrw);
  const isEbook = product.kind === "ebook" || product.kind === "coaching";
  const detail = findStoreDetail(product.slug);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.summary,
    sku: product.sku,
    brand: { "@type": "Brand", name: "BIZAITO" },
    offers: {
      "@type": "Offer",
      price: product.priceKrw,
      priceCurrency: "KRW",
      availability: "https://schema.org/InStock",
      url: `https://www.bizaito.com/store/${product.slug}`,
      seller: { "@type": "Organization", name: company.legalName },
    },
  };

  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#fff7ef_0%,#ffffff_30%)] pb-28 sm:pb-16">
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
          <span className="text-[#697386]">{product.shortTitle}</span>
        </nav>

        <section className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)] lg:items-start">
          <div className="min-w-0">
            {detail ? (
              <div className="mb-4 overflow-hidden rounded-[20px] border border-[#e6eaf0] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
                <Image
                  alt={`${product.title} 안내 이미지`}
                  className="h-auto w-full"
                  height={900}
                  priority
                  sizes="(max-width: 1024px) 100vw, 640px"
                  src={detail.thumbnail}
                  width={1200}
                />
              </div>
            ) : null}
            <span className="inline-flex rounded-full bg-[#fff2e8] px-3 py-1 text-[11px] font-black text-[#b64b00]">
              {product.badge}
            </span>
            <h1 className="mt-3 text-[1.9rem] font-black leading-[1.18] tracking-tight text-[#18243a] sm:text-4xl">
              {product.title}
            </h1>
            <p className="mt-3 text-[15px] font-semibold leading-7 text-[#c2410c] sm:text-base">{product.subtitle}</p>
            <p className="mt-4 max-w-2xl text-[14px] leading-7 text-[#697386] sm:text-[15px] sm:leading-8">
              {product.summary}
            </p>

            <dl className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <dt className="text-[11px] font-bold tracking-[0.12em] text-[#8290a8]">판매가</dt>
                <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  {product.listPriceKrw && product.listPriceKrw > product.priceKrw ? (
                    <span className="text-[15px] font-semibold text-[#9aa6b8] line-through">
                      {formatKrw(product.listPriceKrw)}
                    </span>
                  ) : null}
                  <span className="text-[30px] font-black leading-none text-[#18243a]">{formatKrw(product.priceKrw)}</span>
                  <span className="text-[12px] font-semibold text-[#8290a8]">VAT 포함</span>
                </dd>
                {product.discountLabel ? (
                  <dd className="mt-2 inline-flex rounded-full bg-[#fff1e6] px-2.5 py-1 text-[11px] font-black text-[#c2410c]">
                    {product.discountLabel}
                  </dd>
                ) : null}
              </div>
              <div className="text-[12px] leading-5 text-[#8290a8]">
                공급가액 {formatKrw(vat.supply)} · 부가세 {formatKrw(vat.vat)}
              </div>
            </dl>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {product.includes.slice(0, 4).map((item) => (
                <p className="flex gap-2 rounded-xl border border-[#f0e2d6] bg-white px-3.5 py-2.5 text-[13px] leading-5 text-[#4b5563]" key={item}>
                  <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#FF6F0F]">
                    ✓
                  </span>
                  <span className="min-w-0">{item}</span>
                </p>
              ))}
            </div>

            <div className="mt-6 hidden flex-wrap gap-2 sm:flex">
              <StorePayLink
                className="interactive-button inline-flex min-w-[180px] items-center justify-center rounded-xl bg-[#FF6F0F] px-6 py-3.5 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95"
                slug={product.slug}
              >
                바로 결제하기
              </StorePayLink>
              <StoreAddToCartButton className="px-5 py-3.5 text-[14px]" slug={product.slug} />
              <StoreCopyPayLink className="interactive-button inline-flex items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-3.5 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]" slug={product.slug} />
              <a
                className="interactive-button inline-flex items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-5 py-3.5 text-[14px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
                href={`mailto:${storeMeta.supportEmail}`}
              >
                이메일 문의
              </a>
            </div>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-24">
            <div className="rounded-[20px] border border-[#e6eaf0] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
              <p className="text-[12px] font-bold tracking-[0.12em] text-[#8290a8]">주문 요약</p>
              <p className="mt-2 flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#697386]">{product.shortTitle}</span>
                <span className="text-right">
                  {product.listPriceKrw && product.listPriceKrw > product.priceKrw ? (
                    <span className="block text-[11px] font-semibold text-[#9aa6b8] line-through">
                      {formatKrw(product.listPriceKrw)}
                    </span>
                  ) : null}
                  <span className="text-[19px] font-black text-[#18243a]">{formatKrw(product.priceKrw)}</span>
                </span>
              </p>
              <div className="mt-2 grid gap-1 border-t border-[#eef1f5] pt-2 text-[12px] text-[#8290a8]">
                <p className="flex justify-between">
                  <span>부가세</span>
                  <span>포함 {formatKrw(vat.vat)}</span>
                </p>
                <p className="flex justify-between">
                  <span>배송비</span>
                  <span>무료 · 디지털 즉시 다운로드</span>
                </p>
              </div>
              <p className="mt-3 rounded-lg bg-[#fbfcfe] px-3 py-2 text-[12px] leading-5 text-[#697386]">{product.delivery}</p>

              <div className="mt-4 grid gap-2">
                <StorePayLink
                  className="interactive-button inline-flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] px-6 py-3.5 text-[15px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95"
                  slug={product.slug}
                >
                  바로 결제하기
                </StorePayLink>
                <StoreAddToCartButton className="w-full py-3 text-[13px]" slug={product.slug} />
                <StoreCopyPayLink className="interactive-button inline-flex w-full items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[12px] font-bold text-[#4b5563] hover:bg-[#f7f9fc]" slug={product.slug} />
              </div>

              <ul className="mt-4 grid gap-1.5 text-[11px] leading-4 text-[#8290a8]">
                <li>· 비회원 구매, 주문번호로 조회</li>
                <li>· 다운로드 전 7일 이내 전액 환불</li>
                <li>· 링크는 24시간 · 3회, 재발급 가능</li>
              </ul>
              <Link className="mt-3 block text-center text-[11px] font-semibold text-[#697386] underline underline-offset-2 hover:text-[#FF6F0F]" href="/store/refund">
                환불·청약철회 규정 보기
              </Link>
              <p className="mt-2 text-center text-[10.5px] leading-4 text-[#8290a8]">
                입점 수수료 {Math.round(affiliatePolicy.platformFeeRate * 100)}%(PG 포함) · 판매자·BIZAITO에 문의
              </p>
            </div>

            {product.consultationRecommended ? (
              <div className="mt-3 rounded-[16px] border border-[#f0e2d6] bg-[#fff7ef] p-4">
                <p className="text-[12px] font-bold text-[#b64b00]">상담 후 진행을 권합니다</p>
                <p className="mt-1 text-[12px] leading-5 text-[#697386]">
                  고가 상품은 상담에서 범위·일정을 확인한 뒤 계약·분납으로 진행할 수 있습니다.
                </p>
                <a
                  className="mt-2 inline-flex text-[12px] font-bold text-[#c2410c] underline underline-offset-2"
                  href={`mailto:${storeMeta.supportEmail}`}
                >
                  이메일로 문의 →
                </a>
              </div>
            ) : null}
          </aside>
        </section>

        {detail ? (
          <section aria-labelledby="detail-story" className="mt-12 sm:mt-16">
            <div className="overflow-hidden rounded-[24px] bg-[linear-gradient(135deg,#0d1b3e_0%,#1b2a6b_50%,#4c1d95_100%)] px-6 py-8 text-white sm:px-9 sm:py-10">
              <p className="text-[11px] font-black tracking-[0.18em] text-[#9ec1ff]">WHY THIS PRODUCT</p>
              <p className="mt-3 text-[1.35rem] font-black leading-[1.4] sm:text-[1.6rem]" id="detail-story">
                “{detail.hook}”
              </p>
              <p className="mt-3 max-w-[44rem] text-[13.5px] leading-6 text-white/75">{detail.hookSub}</p>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div className="rounded-[20px] border border-[#f0e2d6] bg-[#fffaf5] p-5">
                <h2 className="text-[15px] font-black text-[#b45309]">이런 상황이라면</h2>
                <ul className="mt-3 grid gap-2.5">
                  {detail.problems.map((problem) => (
                    <li className="flex gap-2 text-[13px] leading-6 text-[#4b5563]" key={problem}>
                      <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#b45309]">
                        !
                      </span>
                      <span className="min-w-0">{problem}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[20px] border border-[#dbe4f7] bg-[#f7faff] p-5">
                <h2 className="text-[15px] font-black text-[#123a8c]">이 상품이 하는 일</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {detail.features.map((feature) => (
                    <div className="min-w-0 rounded-xl border border-[#e3e8f2] bg-white p-3.5" key={feature.title}>
                      <p className="text-[13px] font-black leading-5 text-[#18243a]">{feature.title}</p>
                      <p className="mt-1 text-[12px] leading-5 text-[#5b6779]">{feature.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-[24px] border border-[#d8efdc] bg-[#f5fbf6] p-5 sm:p-6">
              <p className="text-[11px] font-black tracking-[0.16em] text-[#15803d]">HOW YOU EARN</p>
              <h2 className="mt-2 text-[1.15rem] font-black leading-snug text-[#14532d]">
                {detail.revenue.headline}
              </h2>
              <ol className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {detail.revenue.steps.map((step, index) => (
                  <li className="rounded-2xl border border-[#d8efdc] bg-white p-4" key={step.title}>
                    <span
                      aria-hidden="true"
                      className="grid size-7 place-items-center rounded-lg bg-[#15803d] text-[11.5px] font-black text-white"
                    >
                      {index + 1}
                    </span>
                    <p className="mt-2 text-[13px] font-black leading-5 text-[#18243a]">{step.title}</p>
                    <p className="mt-1 text-[12px] leading-5 text-[#5b6779]">{step.body}</p>
                  </li>
                ))}
              </ol>
              {detail.revenue.math ? (
                <dl className="mt-3 grid gap-1.5 rounded-xl bg-white/70 p-3.5 sm:grid-cols-2">
                  {detail.revenue.math.map((row) => (
                    <div className="flex flex-wrap items-baseline justify-between gap-1" key={row.label}>
                      <dt className="text-[12px] text-[#4b5563]">{row.label}</dt>
                      <dd className="text-[12.5px] font-black text-[#14532d]">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <p className="mt-3 text-[11px] leading-5 text-[#6b7f70]">{detail.revenue.note}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <StorePayLink
                  className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl bg-[#FF6F0F] px-6 py-3 text-[14.5px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95"
                  slug={product.slug}
                >
                  {formatKrw(product.priceKrw)} 바로 결제하기
                </StorePayLink>
                <StoreAddToCartButton className="px-5 py-3 text-[13.5px]" slug={product.slug} />
              </div>
            </div>
          </section>
        ) : null}

        <section aria-labelledby="toc-title" className="mt-12 sm:mt-16">
          <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="toc-title">
            {isEbook ? "목차 · 분량" : "진행 순서"}
          </h2>
          <p className="mt-1 text-[13px] text-[#697386]">
            {isEbook ? "4부 20장 · A4 60쪽 · 읽는 시간 약 2시간" : "결제 후 안내되는 일정과 작업 순서입니다."}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {product.toc.map((group) => (
              <div className="rounded-[16px] border border-[#e6eaf0] bg-white p-4" key={group.label}>
                <h3 className="text-[12px] font-black leading-5 text-[#c2410c]">{group.label}</h3>
                <ul className="mt-2 grid gap-1.5">
                  {group.items.map((item) => (
                    <li className="text-[12px] leading-5 text-[#697386]" key={item}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {product.preview.length > 0 ? (
          <section aria-labelledby="preview-title" className="mt-12 sm:mt-16">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="preview-title">
                  미리보기
                </h2>
                <p className="mt-1 text-[13px] text-[#697386]">표지 · 목차 · 본문 첫 페이지를 그대로 확인하세요.</p>
              </div>
              <span className="text-[11px] text-[#8290a8]">실제 PDF 60쪽 중 3쪽</span>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {product.preview.map((image, index) => (
                <figure className="min-w-0" key={image.src}>
                  <div className="overflow-hidden rounded-xl border border-[#e6eaf0] bg-white shadow-sm">
                    <Image
                      alt={image.alt}
                      className="h-auto w-full"
                      height={1287}
                      priority={index === 0}
                      sizes="(max-width: 640px) 100vw, 33vw"
                      src={image.src}
                      width={910}
                    />
                  </div>
                  <figcaption className="mt-2 text-center text-[12px] text-[#8290a8]">{image.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="audience-title" className="mt-12 sm:mt-16">
          <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="audience-title">
            이런 분께 맞습니다
          </h2>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <div className="rounded-[16px] border border-[#d8efdc] bg-[#f5fbf6] p-5">
              <h3 className="text-[13px] font-black text-[#15803d]">대상</h3>
              <ul className="mt-3 grid gap-2">
                {product.audience.forWhom.map((item) => (
                  <li className="flex gap-2 text-[13px] leading-6 text-[#3f4a5a]" key={item}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#15803d]">
                      ✓
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[16px] border border-[#f0e2d6] bg-[#fffaf5] p-5">
              <h3 className="text-[13px] font-black text-[#b45309]">대상이 아닌 경우</h3>
              <ul className="mt-3 grid gap-2">
                {product.audience.notForWhom.map((item) => (
                  <li className="flex gap-2 text-[13px] leading-6 text-[#3f4a5a]" key={item}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#b45309]">
                      ·
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="price-title" className="mt-12 sm:mt-16">
          <h2 className="text-xl font-black tracking-tight text-[#18243a]" id="price-title">
            가격 · 구성 · 환불
          </h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="rounded-[16px] border border-[#e6eaf0] bg-white p-5">
              <h3 className="text-[13px] font-black text-[#18243a]">구성</h3>
              <ul className="mt-3 grid gap-2">
                {product.includes.map((item) => (
                  <li className="flex gap-2 text-[13px] leading-6 text-[#4b5563]" key={item}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#FF6F0F]">
                      ✓
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-lg bg-[#fbfcfe] px-3 py-2 text-[12px] leading-5 text-[#697386]">{product.fulfillment}</p>
            </div>
            <div className="rounded-[16px] border border-[#e6eaf0] bg-white p-5">
              <h3 className="text-[13px] font-black text-[#18243a]">환불 · 청약철회</h3>
              <p className="mt-2 text-[13px] font-semibold leading-6 text-[#c2410c]">{product.refundPolicy.headline}</p>
              <ul className="mt-3 grid gap-1.5">
                {product.refundPolicy.lines.map((line) => (
                  <li className="flex gap-2 text-[12px] leading-5 text-[#697386]" key={line}>
                    <span aria-hidden="true">·</span>
                    <span className="min-w-0">{line}</span>
                  </li>
                ))}
              </ul>
              <Link className="mt-3 inline-flex text-[12px] font-bold text-[#697386] underline underline-offset-2 hover:text-[#FF6F0F]" href="/store/refund">
                전체 환불 규정 보기
              </Link>
            </div>
          </div>
          <p className="mt-3 rounded-xl border border-[#f0e2d6] bg-[#fff7ef] px-4 py-3 text-[12px] leading-5 text-[#8a5a2b]">
            {product.purchaseNote}
          </p>
        </section>

        <section className="mt-12 overflow-hidden rounded-[22px] bg-[#18243a] px-6 py-8 text-white sm:mt-16 sm:px-10 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#ffb27a]">READY TO START</p>
              <h2 className="mt-2 text-xl font-black leading-snug sm:text-2xl">
                지금 필요한 단계부터 시작하세요
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-6 text-white/70">
                결제는 포트원 V2로 처리됩니다. 결제·환불 문의는 이메일로 접수해 주세요.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StorePayLink
                className="interactive-button inline-flex items-center justify-center rounded-xl bg-[#FF6F0F] px-6 py-3.5 text-[15px] font-black text-white hover:brightness-95"
                slug={product.slug}
              >
                {formatKrw(product.priceKrw)} 바로 결제하기
              </StorePayLink>
              <a
                className="interactive-button inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 py-3.5 text-[14px] font-bold text-white hover:bg-white/10"
                href={`mailto:${storeMeta.supportEmail}`}
              >
                이메일 문의
              </a>
            </div>
          </div>
        </section>

        <SellerInquiryChat productSlug={product.slug} productTitle={product.title} />

        <div className="mt-8">
          <StoreBusinessInfo />
        </div>
      </Container>

      <StoreBuyBar slug={product.slug} />
      <span className="sr-only">{storeMeta.title}</span>
    </div>
  );
}
