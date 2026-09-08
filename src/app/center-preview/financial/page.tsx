import type { Metadata } from "next";
import { FinancialBusinessPreview } from "@/components/financial/financial-business-preview";

export const metadata: Metadata = { title: "Financial Business Preview | BIZAITO", robots: { index: false, follow: false, noarchive: true } };
export default function Page(){return <main className="min-h-dvh bg-slate-50 px-4 py-6 sm:px-6 sm:py-10"><FinancialBusinessPreview audience="CENTER" /></main>;}
