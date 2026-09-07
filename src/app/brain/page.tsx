import type { Metadata } from "next";
import { ProductionFoundationPage } from "@/components/business-os/production-foundation-page";

export const metadata: Metadata = { title: "BIZAITO BRAIN | DEMO", description: "근거와 사람의 확인을 우선하는 BIZAITO BRAIN 공개 데모 안내입니다." };

export default function BrainPage() {
  return <ProductionFoundationPage eyebrow="BIZAITO BRAIN" title="근거를 다음 행동으로 정리하는 BRAIN" description="현재는 로컬 규칙 기반 DEMO 계약만 준비되어 있습니다. 실제 AI Agent, 고객 DATA, 외부 Tool은 연결하지 않습니다." facts={["Fact와 AI Inference를 분리합니다.", "고위험 결과는 사람의 검토와 승인이 필요합니다.", "DEMO event는 실제 업무 실행이나 성과를 뜻하지 않습니다."]} nextAction={{ href: "/business", label: "Business 여정 보기" }} />;
}
