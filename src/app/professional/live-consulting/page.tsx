import type { Metadata } from "next";
import { ProductionFoundationPage } from "@/components/business-os/production-foundation-page";

export const metadata: Metadata = { title: "Live Consulting | DEMO", description: "전문가 상담 구조와 확인 경계를 설명하는 공개 데모입니다." };

export default function LiveConsultingPage() {
  return <ProductionFoundationPage eyebrow="LIVE CONSULTING" title="검증된 정보에서 시작하는 상담" description="실시간 상담, 예약, 영상 통화, 전문가 배정은 아직 제공하지 않습니다. 이 화면은 상담 전에 확인해야 할 정보와 사람의 책임 경계를 설명합니다." facts={["전문가 자격과 국가별 범위는 연결 전에 확인해야 합니다.", "AI 요약은 상담 또는 법률·금융 판단을 대체하지 않습니다.", "예약·연락·결제는 현재 실행되지 않습니다."]} nextAction={{ href: "/pro", label: "Professional 안내 보기" }} />;
}
