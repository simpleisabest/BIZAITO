import type { Metadata } from "next";
import Link from "next/link";

import { requireAdminAccess } from "@/lib/admin/authorization";
import { listSalesman365Leads } from "@/lib/salesman365/leads";

import { Salesman365LeadsTable } from "./leads-table";

/**
 * 온라인 세일즈맨 365 신청 DB — 커맨드 센터(대표님 Google 계정) 전용.
 *
 * 신청 폼이 D1(`salesman365_leads`)에 쌓은 내용을 최신순으로 보여 주고,
 * 그대로 카톡·엑셀에 붙일 수 있게 순수 텍스트(CSV)로 복사할 수 있다.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "세일즈맨 365 신청 DB",
  robots: { index: false, follow: false, noarchive: true, nocache: true },
};

export default async function Salesman365LeadsPage() {
  await requireAdminAccess();
  const leads = await listSalesman365Leads(300);

  return (
    <main className="min-h-dvh bg-[#f4f6fb] pb-16">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <nav className="flex items-center gap-1.5 text-[12px] text-[#8290a8]">
          <Link className="hover:text-[#315dff]" href="/command">
            커맨드 센터
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-[#4b5563]">세일즈맨 365 신청 DB</span>
        </nav>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-black tracking-tight text-[#121a2e]">세일즈맨 365 신청 DB</h1>
            <p className="mt-1.5 text-[13px] leading-6 text-[#5b6779]">
              무료 가이드·상담 신청 폼으로 들어온 최근 {leads.length}건입니다. 광고성 정보 수신 동의는
              따로 표시했고, 동의하지 않은 분께는 광고를 보내지 않습니다.
            </p>
          </div>
          <a
            className="rounded-xl bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-4 py-2.5 text-[13px] font-black text-white shadow-sm"
            href="/salesman365"
            rel="noopener noreferrer"
            target="_blank"
          >
            신청 페이지 열기 ↗
          </a>
        </div>

        <div className="mt-5">
          <Salesman365LeadsTable
            leads={leads.map((lead) => ({
              id: lead.id,
              name: lead.name,
              email: lead.email,
              phone: lead.phone ?? "",
              industry: lead.industry ?? "",
              plan: [lead.buildPlan, lead.blogPlan, lead.shortsPlan].filter(Boolean).join(" + "),
              estimateBuildKrw: lead.estimateBuildKrw ?? 0,
              estimateMonthlyKrw: lead.estimateMonthlyKrw ?? 0,
              locale: lead.locale ?? "",
              marketingConsent: lead.marketingConsent === true,
              memo: lead.memo ?? "",
              createdAt: lead.createdAt,
            }))}
          />
        </div>
      </div>
    </main>
  );
}
