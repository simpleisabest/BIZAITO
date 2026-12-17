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
import { CuratedToolDetail } from "@/components/store/curated/curated-tool-detail";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { findCuratedTool, curatedToolSlugs } from "@/config/store-curated";
import { findStoreDetail } from "@/config/store-detail";
import { storeEvidence, storeHeroStats, storeOgImage } from "@/config/store-wadiz";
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
  // 자체 판매 상품 + 해외 도구 한국어 상세(2026-12-17)를 함께 미리 만든다.
  return [...storeProductSlugs, ...curatedToolSlugs].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const curated = findCuratedTool(slug);
  if (curated) {
    const description = `${curated.hook} ${curated.cardSummary} 공식 가격 ${curated.verifiedAt} 확인.`;
    return {
      alternates: { canonical: `/store/${curated.slug}` },
      title: `${curated.name} 한국어 안내 — ${curated.tag}`,
      description,
      openGraph: {
        description,
        images: [{ alt: `${curated.hook} · BIZAITO`, height: 630, url: "/brand/og-store.png", width: 1200 }],
        locale: "ko_KR",
        siteName: "BIZAITO",
        title: curated.hook,
        type: "website",
        url: `/store/${curated.slug}`,
      },
      twitter: {
        card: "summary_large_image",
        description,
        images: ["/brand/og-store.png"],
        title: curated.hook,
      },
    };
  }
  const product = findStoreProduct(slug);
  if (!product) {
    const sellerProduct = await findSellerProductSafe(slug);
    if (!sellerProduct) return { title: "상품을 찾을 수 없습니다" };
    const sellerDescription = `${sellerProduct.tagline} · ${formatKrw(sellerProduct.priceKrw)} (VAT 포함)`;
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
  // 카카오톡 미리보기에서는 제목·설명·그림이 함께 보인다. 큰 후크 문장을 제목으로 쓴다.
  const detail = findStoreDetail(product.slug);
  const hook = detail?.hook ?? product.subtitle;
  return {
    alternates: { canonical: `/store/${product.slug}` },
    title: product.title,
    description,
    openGraph: {
      description: `${product.subtitle} · ${formatKrw(product.priceKrw)} · ${product.delivery}`,
      images: [{ alt: `${hook} · BIZAITO`, height: 630, url: storeOgImage(product.slug), width: 1200 }],
      locale: "ko_KR",
      siteName: "BIZAITO",
      title: hook,
      type: "website",
      url: `/store/${product.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      description: `${product.subtitle} · ${formatKrw(product.priceKrw)}`,
      images: [storeOgImage(product.slug)],
      title: hook,
    },
  };
}

/** 상품별 "숫자 1개"가 없으면 분량·구성에서 하나를 고른다(임의 수치를 만들지 않는다). */
function heroStat(slug: string, fallback: string) {
  return storeHeroStats[slug] ?? { label: "구성", value: fallback };
}

/** 상품별 구매 전 확인 FAQ — 모두 상품 정본 데이터에서 만든다. */
function buildFaqs(product: NonNullable<ReturnType<typeof findStoreProduct>>) {
  const firstInclude = product.includes[0] ?? "상품 구성";
  return [
    {
      answer: `${firstInclude} 외에 ${Math.max(0, product.includes.length - 1)}가지가 더 포함됩니다. 아래 ‘구성’에서 전체를 확인하세요.`,
      question: "무엇을 받나요?",
    },
    { answer: product.fulfillment, question: "결제하면 언제 받나요?" },
    { answer: `${product.refundPolicy.headline} ${product.refundPolicy.lines[0] ?? ""}`.trim(), question: "환불되나요?" },
    { answer: product.audience.forWhom[0] ?? "상품 소개를 참고해 주세요.", question: "누구에게 맞나요?" },
    {
      answer: product.consultationRecommended
        ? "범위가 큰 상품입니다. 결제 전에 상담으로 일정·범위를 먼저 확인하실 수 있습니다."
        : "결제 전에 문의가 필요하면 상품 페이지 아래 1:1 문의로 남겨 주세요. 영업일 3일 안에 답변합니다.",
      question: "사기 전에 물어볼 수 있나요?",
    },
  ];
}

export default async function StoreProductPage({ params }: PageProps) {
  const { slug } = await params;
  // 해외 AI·업무툴 큐레이션 — 자체 결제 없이 한국어 상세 + 공식 제휴 링크로 보낸다.
  const curated = findCuratedTool(slug);
  if (curated) return <CuratedToolDetail tool={curated} />;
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
  const detail = findStoreDetail(product.slug);
  const stat = heroStat(product.slug, formatKrw(product.priceKrw));
  const evidence = storeEvidence[product.slug] ?? [];
  const faqs = buildFaqs(product);
  const cover = detail?.thumbnail ?? product.preview[0]?.src ?? null;
  const isEbook = product.kind === "ebook" || product.kind === "coaching";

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

  const benefitCards = (detail?.features ?? []).slice(0, 2);
  const pairs = (detail?.problems ?? []).slice(0, 3).map((problem, index) => ({
    after: detail?.features[index]?.title ?? "달라지는 점",
    afterBody: detail?.features[index]?.body ?? "",
    before: problem,
  }));

  return (
    <div className="min-w-0 bg-white pb-28 sm:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />

      {/* ① 핵심 비주얼 + 메시지 1줄 + 숫자 1개 */}
      <section className="bg-[#0F172A] pb-8 sm:pb-10">
        <Container className="pt-5 sm:pt-7">
          <nav aria-label="위치" className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#93a6c4]">
            <Link className="hover:text-white" href="/store">
              스토어
            </Link>
            <span aria-hidden="true">›</span>
            <span className="text-[#cbd5e1]">{product.shortTitle}</span>
          </nav>

          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[#FF6F0F] px-3 py-1 text-[11px] font-black text-white">{product.badge}</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-[#dbe4f0]">
                  {product.kind === "ebook"
                    ? "전자책"
                    : product.kind === "coaching"
                      ? "전자책 + 1:1"
                      : product.kind === "academy"
                        ? "교육 과정"
                        : "세팅·제작"}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-[#dbe4f0]">비자이토(BIZAITO)</span>
              </div>

              <h1 className="mt-3 break-keep text-[1.72rem] font-black leading-[1.26] tracking-tight text-white sm:text-[2.5rem]">
                {product.title.includes(" — ") ? (
                  <>
                    {product.title.split(" — ")[0]}
                    <br className="sm:hidden" />
                    <span className="hidden sm:inline"> — </span>
                    <span className="block sm:inline">{product.title.split(" — ")[1]}</span>
                  </>
                ) : (
                  product.title
                )}
              </h1>
              <p className="mt-2 break-keep text-[14.5px] font-semibold leading-7 text-[#ffb27a] sm:text-[17px]">
                {detail?.hook ?? product.subtitle}
              </p>
              <p className="mt-2 max-w-[40rem] text-[13px] leading-6 text-[#c7d2e2] sm:text-[14px]">
                {detail?.hookSub ?? product.subtitle}
              </p>

              <div className="mt-5 flex items-end gap-3">
                <span className="text-[3rem] font-black leading-none tracking-tight text-white sm:text-[3.6rem]">
                  {stat.value}
                </span>
                <span className="pb-1.5 text-[12.5px] font-bold leading-5 text-[#9fb3d1]">{stat.label}</span>
              </div>
              <p className="mt-2 text-[12px] leading-5 text-[#93a6c4]">위 숫자는 이 상품의 실제 분량·기간·구성입니다.</p>
            </div>

            {cover ? (
              <div className="overflow-hidden rounded-[20px] border border-white/10 bg-white/[0.04] lg:rounded-[24px]">
                <Image
                  alt={`${product.title} 대표 이미지`}
                  className="h-auto w-full object-cover"
                  height={900}
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  src={cover}
                  width={1200}
                />
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      <Container className="pt-6 sm:pt-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)] lg:items-start">
          <div className="min-w-0">
            {/* ② 장점 2개 압축 */}
            <section aria-labelledby="benefits-title">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="benefits-title">
                  이 상품이 바꾸는 것
                </h2>
                <span className="text-[12px] font-bold text-[#94a3b8]">핵심 2가지</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {benefitCards.length > 0 ? (
                  benefitCards.map((feature, index) => (
                    <article className="rounded-[20px] border border-[#e2e8f0] bg-[#f8fafc] p-5" key={feature.title}>
                      <span className="grid size-8 place-items-center rounded-xl bg-[#0F172A] text-[12px] font-black text-white">
                        {index + 1}
                      </span>
                      <h3 className="mt-3 text-[15px] font-black leading-6 text-[#0F172A]">{feature.title}</h3>
                      <p className="mt-1.5 text-[13px] leading-6 text-[#5b6779]">{feature.body}</p>
                    </article>
                  ))
                ) : (
                  <article className="rounded-[20px] border border-[#e2e8f0] bg-[#f8fafc] p-5 sm:col-span-2">
                    <h3 className="text-[15px] font-black text-[#0F172A]">{product.subtitle}</h3>
                    <p className="mt-1.5 text-[13px] leading-6 text-[#5b6779]">{product.summary}</p>
                  </article>
                )}
              </div>
            </section>

            {/* Before / After */}
            {pairs.length > 0 ? (
              <section aria-labelledby="before-after-title" className="mt-10">
                <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="before-after-title">
                  하기 전과 후
                </h2>
                <p className="mt-1 text-[12.5px] leading-6 text-[#64748b]">
                  같은 일을 하더라도 동선이 정리되면 남는 것이 달라집니다.
                </p>
                <ul className="mt-4 grid gap-2">
                  {pairs.map((pair) => (
                    <li className="rounded-2xl border border-[#e2e8f0] bg-white p-4" key={pair.before}>
                      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
                        <div className="rounded-xl bg-[#fef2f2] px-3.5 py-3">
                          <p className="text-[10.5px] font-black tracking-[0.1em] text-[#b91c1c]">BEFORE</p>
                          <p className="mt-1 text-[12.5px] leading-6 text-[#7f1d1d]">{pair.before}</p>
                        </div>
                        <span aria-hidden="true" className="hidden text-[18px] font-black text-[#94a3b8] sm:block">
                          →
                        </span>
                        <div className="rounded-xl bg-[#f0fdf4] px-3.5 py-3">
                          <p className="text-[10.5px] font-black tracking-[0.1em] text-[#15803d]">AFTER</p>
                          <p className="mt-1 text-[12.5px] font-bold leading-6 text-[#14532d]">{pair.after}</p>
                          {pair.afterBody ? (
                            <p className="mt-0.5 text-[11.5px] leading-5 text-[#3f6212]">{pair.afterBody}</p>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* ③ 실물·작동 증거 */}
            <section aria-labelledby="evidence-title" className="mt-10">
              <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="evidence-title">
                말이 아니라 화면으로 확인하세요
              </h2>
              <p className="mt-1 text-[12.5px] leading-6 text-[#64748b]">
                미리보기와 실제 작동 화면입니다. 없는 후기나 수치는 싣지 않습니다.
              </p>

              {product.preview.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {product.preview.map((image) => (
                    <figure className="min-w-0" key={image.src}>
                      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-sm">
                        <Image
                          alt={image.alt}
                          className="h-auto w-full"
                          height={1287}
                          sizes="(max-width: 640px) 100vw, 33vw"
                          src={image.src}
                          width={910}
                        />
                      </div>
                      <figcaption className="mt-1.5 text-center text-[11.5px] text-[#8290a8]">{image.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}

              {evidence.length > 0 ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {evidence.map((item) => (
                    <a
                      className="interactive-card flex min-h-[92px] flex-col justify-between rounded-2xl border border-[#dbeafe] bg-[#f5f9ff] p-4 hover:border-[#93c5fd]"
                      href={item.href}
                      key={item.title}
                      rel="noopener noreferrer"
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                    >
                      <div>
                        <p className="text-[13px] font-black text-[#0F172A]">{item.title}</p>
                        <p className="mt-1 text-[11.5px] leading-5 text-[#475569]">{item.body}</p>
                      </div>
                      <p className="mt-2 text-[12px] font-black text-[#1d4ed8]">{item.cta} →</p>
                    </a>
                  ))}
                </div>
              ) : null}
            </section>

            {/* ④ 구성 */}
            <section aria-labelledby="includes-title" className="mt-10">
              <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="includes-title">
                무엇이 들어 있나요
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {product.includes.map((item) => (
                  <li className="flex gap-2 rounded-xl border border-[#eef2f7] bg-[#f8fafc] px-3.5 py-3 text-[13px] leading-6 text-[#334155]" key={item}>
                    <span aria-hidden="true" className="mt-0.5 shrink-0 font-black text-[#FF6F0F]">
                      ✓
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-xl bg-[#f8fafc] px-4 py-3 text-[12px] leading-6 text-[#475569]">{product.delivery}</p>
            </section>

            {/* 목차·진행 순서 */}
            <section aria-labelledby="toc-title" className="mt-10">
              <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="toc-title">
                {isEbook ? "목차" : "진행 순서"}
              </h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {product.toc.map((group) => (
                  <div className="rounded-2xl border border-[#e2e8f0] bg-white p-4" key={group.label}>
                    <h3 className="text-[12.5px] font-black leading-5 text-[#0F172A]">{group.label}</h3>
                    <ul className="mt-2 grid gap-1">
                      {group.items.map((item) => (
                        <li className="text-[12px] leading-5 text-[#64748b]" key={item}>
                          · {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* 대상 */}
            <section aria-labelledby="audience-title" className="mt-10">
              <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="audience-title">
                맞는 사람, 맞지 않는 사람
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-4">
                  <h3 className="text-[12.5px] font-black text-[#166534]">이런 분께 맞습니다</h3>
                  <ul className="mt-2 grid gap-1.5">
                    {product.audience.forWhom.map((item) => (
                      <li className="text-[12.5px] leading-6 text-[#14532d]" key={item}>
                        ✓ {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
                  <h3 className="text-[12.5px] font-black text-[#92400e]">이런 경우엔 맞지 않습니다</h3>
                  <ul className="mt-2 grid gap-1.5">
                    {product.audience.notForWhom.map((item) => (
                      <li className="text-[12.5px] leading-6 text-[#78350f]" key={item}>
                        · {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section aria-labelledby="faq-title" className="mt-10">
              <h2 className="text-[21px] font-black tracking-tight text-[#0F172A]" id="faq-title">
                구매 전 자주 묻는 질문
              </h2>
              <dl className="mt-4 grid gap-2">
                {faqs.map((faq) => (
                  <div className="rounded-2xl border border-[#e2e8f0] bg-white p-4" key={faq.question}>
                    <dt className="text-[13px] font-black text-[#0F172A]">Q. {faq.question}</dt>
                    <dd className="mt-1 text-[12.5px] leading-6 text-[#5b6779]">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          {/* 쿠팡형 구매 박스 */}
          <aside className="min-w-0 lg:sticky lg:top-24">
            <div className="rounded-[22px] border border-[#e2e8f0] bg-white p-5 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
              <p className="text-[12px] font-bold text-[#64748b]">{product.shortTitle}</p>
              <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                {product.listPriceKrw && product.listPriceKrw > product.priceKrw ? (
                  <span className="text-[14px] font-semibold text-[#9aa6b8] line-through">{formatKrw(product.listPriceKrw)}</span>
                ) : null}
                <span className="text-[28px] font-black leading-none text-[#0F172A]">{formatKrw(product.priceKrw)}</span>
                <span className="text-[12px] font-semibold text-[#8290a8]">VAT 포함</span>
              </p>
              {product.discountLabel ? (
                <p className="mt-2 inline-flex rounded-full bg-[#fff1e6] px-2.5 py-1 text-[11px] font-black text-[#c2410c]">
                  {product.discountLabel}
                </p>
              ) : null}
              <p className="mt-1.5 text-[11.5px] text-[#94a3b8]">
                공급가액 {formatKrw(vat.supply)} · 부가세 {formatKrw(vat.vat)}
              </p>

              <div className="mt-3 grid gap-1 rounded-xl bg-[#f8fafc] px-3.5 py-3 text-[12px] leading-5 text-[#475569]">
                <p className="font-bold text-[#0F172A]">{product.delivery}</p>
                <p>{product.refundPolicy.headline}</p>
                <p>주문번호로 조회 · 문의 {storeMeta.supportEmail}</p>
              </div>

              <div className="mt-4 grid gap-2">
                <StorePayLink
                  className="interactive-button inline-flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] px-6 py-3.5 text-[16px] font-black text-white shadow-[0_6px_16px_rgba(255,111,15,0.28)] hover:brightness-95"
                  slug={product.slug}
                >
                  {formatKrw(product.priceKrw)} 구매하기
                </StorePayLink>
                <StoreAddToCartButton className="w-full py-3 text-[13.5px]" slug={product.slug} />
                <StoreCopyPayLink
                  className="interactive-button inline-flex w-full items-center justify-center rounded-xl border border-[#e2e8f0] bg-white px-4 py-2.5 text-[12px] font-bold text-[#475569] hover:bg-[#f8fafc]"
                  slug={product.slug}
                />
              </div>

              <ul className="mt-3 grid gap-1 text-[11px] leading-5 text-[#8290a8]">
                <li>· 비회원 구매 가능, 주문번호로 조회</li>
                <li>· 결제 화면에서 청약철회 고지 확인 후 결제</li>
              </ul>

              {product.consultationRecommended ? (
                <div className="mt-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3.5 py-3">
                  <p className="text-[12px] font-black text-[#92400e]">상담 후 진행을 권합니다</p>
                  <p className="mt-0.5 text-[11.5px] leading-5 text-[#78350f]">
                    범위·일정을 먼저 확인한 뒤 계약·분납으로 진행할 수 있습니다.
                  </p>
                  <a
                    className="mt-1.5 inline-flex text-[11.5px] font-black text-[#b45309] underline underline-offset-2"
                    href={`mailto:${storeMeta.supportEmail}`}
                  >
                    이메일로 상담 신청 →
                  </a>
                </div>
              ) : null}

              <Link
                className="mt-3 block text-center text-[11px] font-semibold text-[#64748b] underline underline-offset-2 hover:text-[#FF6F0F]"
                href="/store/refund"
              >
                환불·청약철회 규정 보기
              </Link>
            </div>

            <div className="mt-3 rounded-[18px] border border-[#e2e8f0] bg-[#f8fafc] p-4">
              <p className="text-[12px] font-black text-[#0F172A]">이 상품을 소개하고 보상받기</p>
              <p className="mt-1 text-[11.5px] leading-5 text-[#64748b]">
                파트너 링크로 판매되면 상품별 20~50%를 받습니다(1단계).
              </p>
              <Link
                className="mt-2 inline-flex text-[12px] font-black text-[#1d4ed8] underline underline-offset-2"
                href="/store/partner"
              >
                파트너 포털에서 링크 만들기 →
              </Link>
            </div>
          </aside>
        </div>

        <section className="mt-12 overflow-hidden rounded-[22px] bg-[#0F172A] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#9fb3d1]">READY TO START</p>
              <h2 className="mt-2 text-xl font-black leading-snug sm:text-2xl">지금 필요한 단계부터 시작하세요</h2>
              <p className="mt-2 max-w-xl text-[13px] leading-6 text-white/70">{product.purchaseNote}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StorePayLink
                className="interactive-button inline-flex items-center justify-center rounded-xl bg-[#FF6F0F] px-6 py-3.5 text-[15px] font-black text-white hover:brightness-95"
                slug={product.slug}
              >
                {formatKrw(product.priceKrw)} 구매하기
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
        <span className="sr-only">{storeMeta.title}</span>
      </Container>

      <StoreBuyBar priceKrw={product.priceKrw} slug={product.slug} />
    </div>
  );
}
