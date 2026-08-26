import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "MARKET",
  description: "SaaS, AI Agent와 디지털 상품 거래를 준비하는 BIZAITO MARKET",
};

export default function MarketPage() {
  return (
    <ServicePageShell
      eyebrow="BIZAITO MARKET"
      title="AI 비즈니스 결과물이 거래로 이어지는 곳"
      description="향후 검증된 SaaS, AI Agent, Template, Automation과 Digital Product를 탐색하고 거래할 수 있는 MARKET Foundation입니다."
      roadmap="현재 상품, 구매, 결제와 판매자 정산 기능은 제공하지 않습니다. 심사, 거래, 결제, 정산과 세무 정책을 검증한 후 단계적으로 연결합니다."
    />
  );
}
