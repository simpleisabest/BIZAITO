import type { Metadata } from "next";
import { RepresentativeCenterPreview } from "@/components/center/representative-center-preview";

export const metadata: Metadata = { title: "대표센터 Preview | BIZAITO", description: "대표센터 계층 Dashboard의 무권한 Local Frontend Preview입니다." };
export default function RepresentativeCenterPreviewPage() { return <RepresentativeCenterPreview />; }
