import { AdminAiActionSummary } from "@/components/admin/admin-ai-action-summary";
import { AdminAiAgent } from "@/components/admin/admin-ai-agent";
import { AdminBusinessPerformance } from "@/components/admin/admin-business-performance";
import { AdminCenterOverview } from "@/components/admin/admin-center-overview";
import { AdminExecutiveBrief } from "@/components/admin/admin-executive-brief";
import { AdminGrowthPipeline } from "@/components/admin/admin-growth-pipeline";
import { AdminKpiCard } from "@/components/admin/admin-kpi-card";
import { AdminNeoraLinks } from "@/components/admin/admin-neora-links";
import { AdminNeoraPartners } from "@/components/admin/admin-neora-partners";
import { AdminRecentActivity, type AdminActivity } from "@/components/admin/admin-recent-activity";
import { AdminSiteTraffic } from "@/components/admin/admin-site-traffic";
import { AdminSystemHealth } from "@/components/admin/admin-system-health";
import { AdminTopBanner } from "@/components/admin/admin-top-banner";
import { readNeoraPartners, unavailableNeoraPartnersOverview, type NeoraPartnersOverview } from "@/lib/neora/partners";
import { readTrafficOverview, unavailableTrafficOverview, type TrafficOverview } from "@/lib/traffic/store";

// 커맨드 센터는 항상 지금 값을 읽는다(접속 통계는 매번 새로 조회).
export const dynamic = "force-dynamic";

const kpis = [
  { label: "전체 회원", value: "128,540명", icon: "members", trend: "전월 대비 +8.4%", supportingText: "데모 회원 집계", status: "데모", tone: "demo", iconTone: "lavender" },
  { label: "활성 회원", value: "48,265명", icon: "members", trend: "전월 대비 +7.1%", supportingText: "데모 활성 회원", status: "데모", tone: "demo", iconTone: "blue" },
  { label: "운영 센터", value: "36개", icon: "centers", trend: "전월 대비 +2개", supportingText: "센터 DB 조회 없음", status: "데모", tone: "demo", iconTone: "mint" },
  { label: "매출 · 최근 30일", value: "1억 2,500만원", icon: "payments", trend: "전월 대비 +12.6%", supportingText: "데모 총매출", status: "데모", tone: "demo", iconTone: "orange" },
  { label: "AI 실행 업무", value: "24건", icon: "campaigns", trend: "진행률 72%", supportingText: "AI 런타임 미연결", status: "데모", tone: "demo", iconTone: "indigo" },
] as const;

const demoActivities: readonly AdminActivity[] = [
  { id: "demo-1", time: "10분 전", actor: "본사 AI 에이전트", action: "센터 성과 리포트 생성", resource: "성과 분석", center: "대전센터", status: "데모 완료" },
  { id: "demo-2", time: "25분 전", actor: "회원 분석 AI", action: "비활성 회원 분석 완료", resource: "회원 성장", center: null, status: "데모 완료" },
  { id: "demo-3", time: "1시간 전", actor: "캠페인 AI", action: "캠페인 최적화 실행", resource: "캠페인", center: "강남센터", status: "관찰 중" },
  { id: "demo-4", time: "2시간 전", actor: "재무 감시 AI", action: "정산 이상 탐지 알림", resource: "정산", center: "송도센터", status: "승인 필요" },
];

export function AdminDashboardPresentation({
  traffic = unavailableTrafficOverview(),
  neoraPartners = unavailableNeoraPartnersOverview(),
}: { traffic?: TrafficOverview; neoraPartners?: NeoraPartnersOverview } = {}) {
  return <div className="mx-auto w-full max-w-[1680px]">
    <AdminExecutiveBrief />
    <div className="mt-6"><AdminTopBanner /></div>
    <section aria-labelledby="kpi-title" className="mt-6"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="kpi-title" className="text-xs font-bold tracking-[0.12em] text-slate-600">핵심 KPI</h2><p className="text-[11px] font-semibold text-blue-600">데모 데이터 · 운영 DB 미연결</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{kpis.map((kpi) => <AdminKpiCard key={kpi.label} {...kpi} />)}</div></section>
    <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-24"><div className="xl:col-span-16"><AdminSiteTraffic overview={traffic} /></div><div className="xl:col-span-8"><AdminNeoraLinks /></div></div>
    <div className="mt-6"><AdminNeoraPartners overview={neoraPartners} /></div>
    <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-24"><div className="xl:col-span-12"><AdminCenterOverview /></div><div className="xl:col-span-6"><AdminAiAgent /></div><div className="xl:col-span-6"><AdminGrowthPipeline /></div></div>
    <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-24"><div className="xl:col-span-14"><AdminBusinessPerformance /></div><div className="xl:col-span-10"><AdminAiActionSummary /></div></div>
    <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-24"><div className="xl:col-span-8"><AdminSystemHealth /></div><div className="xl:col-span-16"><AdminRecentActivity activities={demoActivities} demo /></div></div>
  </div>;
}

export default async function AdminPage() {
  const [traffic, neoraPartners] = await Promise.all([readTrafficOverview(), readNeoraPartners()]);
  return <AdminDashboardPresentation traffic={traffic} neoraPartners={neoraPartners} />;
}
