import type { Metadata } from "next";
import { DigitalOwnershipPreview } from "@/components/business/digital-ownership-preview";

export const metadata: Metadata = { title: "NFT · 디지털 소유권 | BIZAITO", description: "NFT 프로젝트의 Information·Business Zone을 기존 BIZAITO Capability로 연결하는 Preview입니다." };
export default function DigitalOwnershipPage() { return <DigitalOwnershipPreview />; }
