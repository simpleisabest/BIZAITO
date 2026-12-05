import type { Metadata } from "next";

import { StoreCartView } from "@/components/store/cart-view";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "장바구니 · BIZAITO 스토어",
  robots: { index: false, follow: false },
  alternates: { canonical: "/store/cart" },
};

export default function StoreCartPage() {
  return (
    <div className="min-w-0 bg-[#f7f9fc] pb-16">
      <StoreCartView />
      <Container>
        <StoreBusinessInfo compact />
      </Container>
    </div>
  );
}
