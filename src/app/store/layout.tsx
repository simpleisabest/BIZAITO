import type { ReactNode } from "react";

import { StorePurchaseProvider, type StoreCatalogItem } from "@/components/store/purchase-provider";
import { storeProducts } from "@/config/store";

const catalog: StoreCatalogItem[] = storeProducts.map((product) => ({
  sku: product.sku,
  slug: product.slug,
  title: product.title,
  shortTitle: product.shortTitle,
  priceKrw: product.priceKrw,
  badge: product.badge,
}));

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <StorePurchaseProvider catalog={catalog}>{children}</StorePurchaseProvider>;
}
