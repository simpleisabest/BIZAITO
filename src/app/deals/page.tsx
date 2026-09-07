import type { Metadata } from "next";
import { ProductionFoundationPage } from "@/components/business-os/production-foundation-page";

export const metadata: Metadata = { title: "Deal Room | DEMO", description: "Opportunity부터 사람의 합의까지 연결하는 Deal Room 공개 데모입니다." };

export default function DealsPage() {
  return <ProductionFoundationPage eyebrow="DEAL ROOM" title="합의와 근거를 한 흐름에서 확인하세요" description="Deal Room의 데이터 계약은 로컬에만 존재합니다. 실제 제안, 견적, 계약, 파일, 결제와 정산은 연결되지 않았습니다." facts={["Opportunity와 상담 근거를 추적하는 구조입니다.", "계약·결제·정산 상태는 모두 DEMO입니다.", "법적 합의와 금액 실행에는 당사자 확인이 필요합니다."]} nextAction={{ href: "/deals/demo", label: "DEMO Deal 상세 보기" }} />;
}
