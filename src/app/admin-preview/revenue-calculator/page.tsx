import type { Metadata } from "next";
import Link from "next/link";
import { RevenueCalculator } from "@/components/marketplace/revenue-calculator";

export const metadata: Metadata = {
  title: "Revenue Calculator Preview | BIZAITO",
  description: "VAT, 할인, PG, 원가와 역할별 수익배분을 검토하는 로컬 전용 Preview입니다.",
};

export default function RevenueCalculatorPreviewPage() {
  return <main className="mx-auto w-full min-w-0 max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
    <nav aria-label="현재 위치" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500"><Link className="min-h-11 content-center rounded-lg px-2 hover:text-violet-700" href="/admin-preview">Admin Preview</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-slate-800">Revenue Calculator</span></nav>
    <header className="mb-6 rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
      <p className="text-[11px] font-black tracking-[.16em] text-violet-700">REVENUE ENGINE · READ ONLY</p>
      <h1 className="mt-2 break-keep text-2xl font-black text-slate-950 sm:text-3xl">판매 전 수익구조를 투명하게 확인합니다</h1>
      <p className="mt-3 max-w-3xl break-keep text-sm leading-6 text-slate-600">상품 가격부터 VAT, 할인, PG, 원가, 본사·센터·공급자 배분까지 같은 정책 버전으로 확인합니다. 실제 결제와 지급 기능은 연결하지 않았습니다.</p>
    </header>
    <RevenueCalculator />
  </main>;
}
