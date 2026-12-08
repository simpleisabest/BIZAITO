import type { Metadata } from "next";

import { CheckoutForm } from "@/components/store/checkout-form";
import { findStoreProduct } from "@/config/store";
import { getStorePaymentMode, publicPaymentConfig } from "@/lib/store/portone";

export const metadata: Metadata = {
  title: "주문서 · BIZAITO 스토어",
  description: "비회원 주문서. 이름과 결제 이메일만으로 결제할 수 있습니다.",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ product?: string | string[] }>;
};

export default async function StoreCheckoutPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.product) ? params.product[0] : params.product;
  const product = raw ? findStoreProduct(raw) : undefined;

  return (
    <CheckoutForm
      defaultSlug={product?.slug}
      paymentMode={getStorePaymentMode()}
      testChannel={publicPaymentConfig().testChannel}
    />
  );
}
