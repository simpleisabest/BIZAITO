import { BusinessFoundation } from "./business-foundation";
import { AccountManagement } from "./account-management";
import { MyActivity } from "./my-activity";
import { OpportunityPanel } from "./opportunity-panel";
import { ProfileCompletion } from "./profile-completion";
import { QuickActions } from "./quick-actions";
import { TodayPanel } from "./today-panel";
import { MemberCenterMenu } from "./member-center-menu";
import { MemberSummary } from "./member-summary";
import { SalesCalendarDialog } from "@/components/sales/sales-calendar-dialog";
import type { getSalesDashboardData } from "@/lib/sales/activity";

type MyDashboardProps = {
  accountStatus: string | null;
  activeReferralCount: number;
  availableCredit: number;
  displayName?: string | null;
  monthlyReferralCredit: number;
  profileCompletion: number;
  referralCount: number;
  recentActivities: Array<{ id: string; event_type: string; occurred_at: string; source: string }>;
  sales: Awaited<ReturnType<typeof getSalesDashboardData>>;
};

export function MyDashboard({ displayName, sales, ...summary }: MyDashboardProps) {
  return (
    <div className="space-y-7">
      <header>
        <p className="text-sm font-bold tracking-[0.16em] text-primary">MY BIZAITO</p>
        <div className="mt-3 flex items-start justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {displayName ? `${displayName}님, 오늘 무엇을 해볼까요?` : "오늘 무엇을 해볼까요?"}
          </h1>
          <SalesCalendarDialog activities={sales.activities} calendarConnectors={sales.calendarConnectors} customers={sales.customers} eventTypes={sales.eventTypes} todayCount={sales.summary.todayCount}/>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">활동, 다음 행동, 저장된 자산과 비즈니스 기회를 한곳에서 관리하는 회원 Dashboard입니다.</p>
      </header>

      <MemberSummary {...summary} />

      <MemberCenterMenu />

      <TodayPanel summary={sales.summary} />

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <ProfileCompletion />
        <QuickActions />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <MyActivity activities={summary.recentActivities} />
        <OpportunityPanel />
      </div>

      <BusinessFoundation />

      <AccountManagement />
    </div>
  );
}
