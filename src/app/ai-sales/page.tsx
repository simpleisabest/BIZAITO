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
      status="PREVIEW · 자동 영업 실행 전"
      statusDescription="현재 AI Sales Engine과 자동 발송은 제공하지 않습니다. DATA Foundation과 실제 고객 검증 이후에도 발송과 거래에는 Human Control을 유지합니다."
      actions={[{ href: "/customer-maker", label: "고객 문제부터 정리", description: "누구의 어떤 문제를 해결할지 질문으로 시작합니다." }, { href: "/my/customers", label: "내 고객 확인", description: "회원 본인의 고객과 후속 행동을 확인합니다." }]}
    />
  );
}
