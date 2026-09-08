import type { Metadata } from "next";
import { VerticalBusinessPreview } from "@/components/business/vertical-business-preview";

export const metadata: Metadata = { title: "네트워크 비즈니스 | BIZAITO", description: "합법적인 판매조직 운영을 기존 BIZAITO Capability와 연결하는 Preview입니다." };
export default function NetworkBusinessPage() { return <VerticalBusinessPreview verticalId="network" />; }
