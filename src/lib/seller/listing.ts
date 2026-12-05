import type { StoreCategoryId, StoreListing } from "@/config/store-catalog";
import { sellerCategoryLabel, type SellerCategoryId, type SellerProduct } from "./domain";

/** 셀러 카테고리를 스토어 진열 카테고리로 옮긴다(기존 6개 섹션 유지). */
export function toStoreCategory(id: SellerCategoryId): StoreCategoryId {
  switch (id) {
    case "ebook":
      return "ebook";
    case "agent":
      return "agent";
    case "saas":
      return "saas";
    case "pwa":
      return "pwa";
    case "course":
      return "education";
    case "template":
    case "service":
    default:
      return "automation";
  }
}

/** 셀프 입점 상품을 /store 카드(StoreListing)로 바꾼다. */
export function sellerProductToListing(
  product: SellerProduct,
  stats?: { count: number; ratingSum: number },
): StoreListing {
  const isFree = product.priceKrw === 0;
  const reviewCount = stats?.count ?? 0;
  const highlights = [
    sellerCategoryLabel(product.category),
    reviewCount > 0 ? `후기 ${reviewCount}` : "셀러 직접 등록",
    product.downloadCount > 0 ? `다운로드 ${product.downloadCount}` : "셀프 입점",
  ];
  return {
    slug: product.slug,
    name: product.title,
    nameEn: product.sellerName.toUpperCase().slice(0, 18),
    monogram: product.title.replace(/\s+/g, "").slice(0, 2) || "BI",
    summary: product.tagline,
    description: product.description.slice(0, 240),
    category: toStoreCategory(product.category),
    price: isFree
      ? { kind: "free", label: "무료" }
      : { kind: "paid", priceKrw: product.priceKrw, label: `${product.priceKrw.toLocaleString("ko-KR")}원` },
    formLabel: `${sellerCategoryLabel(product.category)} · 셀러 입점`,
    seller: product.sellerName,
    highlights,
    accent: isFree ? "from-[#38bdf8] to-[#1d4ed8]" : "from-[#fb923c] to-[#ea580c]",
    status: "live",
    linkKind: "internal",
    href: `/store/${product.slug}`,
    purchaseMode: isFree ? "free-download" : "inquiry",
    publishedAt: product.createdAt.slice(0, 10),
    popularity: product.popularityScore,
    featured: false,
  };
}
