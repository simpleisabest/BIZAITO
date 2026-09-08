import type { getSalesDashboardData } from "@/lib/sales/activity";
import type { AccessibleCenter } from "@/lib/center/access-policy";
import { MemberBottomNavigation } from "./member-bottom-navigation";
import { MemberHome } from "./member-home";
import { MyCommunityFoundation } from "./my-community-foundation";

export type MyDashboardProps = {
  accountStatus: string | null; activeReferralCount: number; availableCredit: number;
  displayName?: string | null; monthlyReferralCredit: number; profileCompletion: number;
  qualifiedReferralCount: number; referralCode: string | null;
  referralCount: number; recentActivities: Array<{ id: string; event_type: string; occurred_at: string; source: string }>;
  sales: Awaited<ReturnType<typeof getSalesDashboardData>>;
  accessibleCenters: AccessibleCenter[];
};

export function MyDashboard(props: MyDashboardProps) {
  return <><MemberHome {...props} /><MyCommunityFoundation /><MemberBottomNavigation /></>;
}
