import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AffiliateCopyButton, SellerDownloadButton } from "@/components/store/seller-product-actions";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";
import { formatKrw } from "@/config/store";
import { findStoreProduct } from "@/config/store";
import { findSellerProductSafe } from "@/lib/seller/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "다운로드 · 감사합니다",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ slug: string }> };

/**
 * 무료 셀러 상품의 땡큐 화면.
 * 다운로드를 시작해도 이 화면이 남아 '추천 링크 복사하고 N% 수익 받기'로 바로 전환된다.
 */
export default async function SellerThanksPage({ params }: PageProps) {
  const { slug } = await params;
  if (findStoreProduct(slug)) redirect(`/store/${slug}`);
  const product = await findSellerProductSafe(slug);
  if (!product || product.status !== "live") notFound();

  return (
    <div className="min-w-0 bg-[#f7f9fc] pb-16">
      <Container className="max-w-3xl pt-10 sm:pt-14">
        <div className="rounded-[24px] border border-[#e6eaf0] bg-white p-6 sm:p-8">
          <span className="inline-flex rounded-full bg-[#eaf8ee] px-3 py-1 text-[11px] font-black text-[#15803d]">감사합니다</span>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-[#18243a] sm:text-3xl">{product.title}</h1>
          <p className="mt-2 text-[13.5px] leading-6 text-[#697386]">
            {product.sellerName}님의 무료 상품입니다. 아래 버튼으로 받아 가세요. 로그인한 회원만 다운로드할 수 있고,
            받은 파일은 외부 링크가 아니라 비자이토가 서명한 주소로 전달됩니다.
          </p>

          <div className="mt-5 grid gap-2 rounded-xl bg-[#fbfcfe] px-4 py-3 text-[12.5px] text-[#697386]">
            <p className="flex justify-between">
              <span>판매가</span>
              <span className="font-bold text-[#18243a]">{formatKrw(product.priceKrw)}</span>
            </p>
            <p className="flex justify-between">
              <span>제공</span>
              <span className="font-bold text-[#18243a]">{product.fileName ?? "서비스 URL"}</span>
            </p>
          </div>

          <div className="mt-5">
            {product.fileUrl ? (
              <SellerDownloadButton fileName={product.fileName} slug={product.slug} />
            ) : product.serviceUrl ? (
              <a
                className="interactive-button flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white hover:brightness-95"
                href={product.serviceUrl}
                rel="nofollow noopener noreferrer"
                target="_blank"
              >
                서비스 열기
              </a>
            ) : null}
          </div>

          {product.affiliateRate > 0 ? (
            <div className="mt-6">
              <AffiliateCopyButton rate={product.affiliateRate} slug={product.slug} />
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              className="interactive-button inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
              href={`/store/${product.slug}`}
            >
              상품 페이지로
            </Link>
            <Link
              className="interactive-button inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
              href={`/news/${product.slug}`}
            >
              신상품 소식 보기
            </Link>
          </div>
        </div>

        <div className="mt-4">
          <StoreBusinessInfo compact />
        </div>
      </Container>
    </div>
  );
}
