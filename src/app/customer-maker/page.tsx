import type { Metadata } from "next";
import { CustomerMakerPreview } from "@/components/customer-maker/customer-maker-preview";

export const metadata: Metadata = { title: "Customer Maker | BIZAITO", description: "고객을 만들기 위한 계획과 실행을 시작합니다.", robots: { index: false, follow: false, noarchive: true } };
export default function Page(){return <CustomerMakerPreview />;}
