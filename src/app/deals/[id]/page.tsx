import type { Metadata } from "next";
import { ProductionFoundationPage } from "@/components/business-os/production-foundation-page";

export const metadata: Metadata = { title: "Deal Detail | DEMO", description: "저장이나 거래를 실행하지 않는 Deal Room 상세 데모입니다." };

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductionFoundationPage eyebrow="DEAL DETAIL" title={`DEMO Deal · ${id}`} description="URL 식별자는 화면 예시일 뿐 실제 고객, 계약 또는 거래를 가리키지 않습니다." facts={["SYNTHETIC DATA ONLY", "No contract, payment, settlement or file is stored.", "Human review is required before any future agreement."]} nextAction={{ href: "/deals", label: "Deal Room으로 돌아가기" }} />;
}
