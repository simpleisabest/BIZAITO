import type { Metadata } from "next";

import { ServicePageShell } from "@/components/service-page-shell";

export const metadata: Metadata = {
  title: "AI SALES",
  description: "BIZAITO DATA, MATCH, FUNNEL과 CRM을 연결하는 AI Sales Engine Foundation",
};

export default function AiSalesPage() {
  return (
    <ServicePageShell
      eyebrow="BIZAITO AI SALES"
      title="팔고 싶은 것을, 실제 Business Action으로"
      description="AI SALES는 상품 분석, ICP, 고객 매칭, Lead Scoring, Funnel, Content와 CRM을 연결하는 장기 Orchestration Layer입니다."
      roadmap="현재 AI Sales Engine과 자동 영업 기능은 제공하지 않습니다. DATA Foundation과 실제 고객 검증 이후 각 Engine을 순서대로 연결하며, 발송과 거래에는 Compliance 및 Human Control을 유지합니다."
    />
  );
}
