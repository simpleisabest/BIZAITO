import { NextResponse } from "next/server";

import { listLiveSellerProducts } from "@/lib/seller/service";

export const revalidate = 300;

const SITE = "https://www.bizaito.com";

/**
 * 공개 신상품 피드.
 *
 * 패밀리 사이트(오마이렌탈·프라임코딩랩·디비톡·픽스월드·인덱스월드·네오스툴즈·백링크시그널 등)의
 * 블로그·교차 홍보 블록이 비자이토 신상품을 그대로 읽어 갈 수 있게 공개 상품만 내보낸다.
 * 판매자 이메일·파일 경로·정산 정보 같은 민감정보는 절대 포함하지 않는다.
 */
export async function GET() {
  const products = await listLiveSellerProducts(60).catch(() => []);
  const items = products
    .filter((product) => product.status === "live")
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      title: product.title,
      tagline: product.tagline,
      category: product.category,
      price: { amount: product.priceKrw, currency: "KRW", free: product.priceKrw === 0 },
      affiliateRate: product.affiliateRate,
      sellerName: product.sellerName,
      image: product.thumbnailUrl ?? product.logoUrl ?? null,
      url: `${SITE}/store/${product.slug}`,
      newsUrl: `${SITE}/news/${product.slug}`,
      publishedAt: product.createdAt,
      updatedAt: product.updatedAt,
    }));

  return NextResponse.json(
    {
      source: "BIZAITO",
      feed: "store-products",
      generatedAt: new Date().toISOString(),
      count: items.length,
      items,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
    },
  });
}
