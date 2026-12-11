import type { Metadata } from "next";
import Link from "next/link";

import { requireAdminAccess } from "@/lib/admin/authorization";
import { listSalesman365Leads } from "@/lib/salesman365/leads";
import { readLeadStats } from "@/lib/salesman365/stats";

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
  const [leads, stats] = await Promise.all([listSalesman365Leads(300), readLeadStats()]);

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

        {stats ? (
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "전체 수집", value: `${stats.totals.all}건` },
              { label: "최근 7일", value: `${stats.totals.last7Days}건` },
              { label: "최근 30일", value: `${stats.totals.last30Days}건` },
              {
                label: "언어 상위",
                value:
                  stats.byLocale
                    .slice(0, 3)
                    .map((row) => `${row.locale} ${row.count}`)
                    .join(" · ") || "-",
              },
            ].map((card) => (
              <div className="rounded-2xl border border-[#e3e8f2] bg-white px-4 py-3.5" key={card.label}>
                <p className="text-[11.5px] font-bold tracking-[0.08em] text-[#8290a8]">{card.label}</p>
                <p className="mt-1 text-[18px] font-black text-[#18243a]">{card.value}</p>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-4 rounded-2xl border border-[#dbe4f7] bg-[#f4f7ff] px-4 py-3 text-[12px] leading-5 text-[#123a8c]">
          통계 API: <code className="rounded bg-white px-1.5 py-0.5 font-mono">GET /api/leads/stats</code>{" "}
          (커맨드 센터 세션 또는 <code className="rounded bg-white px-1.5 py-0.5 font-mono">LEADS_STATS_TOKEN</code>{" "}
          베어러 토큰). 미니앱·아침 브리핑이 이 주소로 나라별·사이트별 건수를 당겨옵니다.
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
              details: lead.details ?? "",
              createdAt: lead.createdAt,
            }))}
          />
        </div>
      </div>
    </main>
  );
}
