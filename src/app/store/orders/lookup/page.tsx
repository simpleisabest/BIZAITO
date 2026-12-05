import type { Metadata } from "next";

import { LookupForm } from "@/components/store/lookup-form";
import { StoreBusinessInfo } from "@/components/store/store-business-info";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "주문조회 · BIZAITO 스토어",
  description: "비회원 주문을 주문번호와 결제 이메일로 조회하고 다운로드 링크를 재발급받으세요.",
  alternates: { canonical: "/store/orders/lookup" },
};

export default function StoreLookupPage() {
  return (
    <div className="min-w-0 bg-[#f7f9fc] pb-16">
      <LookupForm />
      <Container>
        <StoreBusinessInfo compact />
      </Container>
    </div>
  );
}
