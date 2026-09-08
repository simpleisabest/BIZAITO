import type { Metadata } from "next";
import { VerticalBusinessPreview } from "@/components/business/vertical-business-preview";

export const metadata: Metadata = { title: "Web3 비즈니스 | BIZAITO", description: "Web3 Information과 Business Zone을 기존 BIZAITO Capability와 연결하는 Preview입니다." };
export default function Web3BusinessPage() { return <VerticalBusinessPreview verticalId="web3" />; }
