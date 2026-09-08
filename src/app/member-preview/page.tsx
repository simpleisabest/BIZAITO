import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MyDashboard, type MyDashboardProps } from "@/components/my/my-dashboard";

export const metadata: Metadata = {
  title: "Local Member UI Preview",
  robots: { index: false, follow: false, noarchive: true },
};

const preview: MyDashboardProps = {
  accountStatus: "active",
  activeReferralCount: 0,
  availableCredit: 0,
  displayName: "회원",
  monthlyReferralCredit: 0,
  profileCompletion: 40,
  qualifiedReferralCount: 0,
  referralCode: null,
  referralCount: 0,
  recentActivities: [],
  accessibleCenters: [],
  sales: {
    activities: [],
    customers: [],
    eventTypes: [],
    calendarConnectors: { calendars: [], googleConfigured: false, statuses: [] },
    summary: { contractUpcoming: 0, followUp: 0, hot: 0, incompleteTasks: 0, notifications: 0, todayCount: 0 },
  },
};

export default function MemberPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <main className="bg-neutral-50 px-4 py-7 sm:px-6 lg:px-8 lg:py-9"><p className="mx-auto mb-4 max-w-[1520px] text-xs font-semibold text-amber-700">SYNTHETIC LOCAL PREVIEW · NO MEMBER DATA</p><MyDashboard {...preview} /></main>;
}
