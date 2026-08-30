import type { getSalesDashboardData } from "@/lib/sales/activity";
import { MemberBottomNavigation } from "./member-bottom-navigation";
import { MemberHome } from "./member-home";

export type MyDashboardProps = {
  accountStatus: string | null; activeReferralCount: number; availableCredit: number;
  displayName?: string | null; monthlyReferralCredit: number; profileCompletion: number;
  referralCount: number; recentActivities: Array<{ id: string; event_type: string; occurred_at: string; source: string }>;
  sales: Awaited<ReturnType<typeof getSalesDashboardData>>;
};

export function MyDashboard(props: MyDashboardProps) {
  return <><MemberHome {...props} /><MemberBottomNavigation /></>;
}
