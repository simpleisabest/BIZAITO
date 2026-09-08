import type { Metadata } from "next";
import { connection } from "next/server";

import { MyDashboard } from "@/components/my";
import { getMemberCenterSnapshot, requireMemberSession } from "@/lib/member/member-center";
import { getSalesDashboardData } from "@/lib/sales/activity";
import { getAccessibleCenters } from "@/lib/center/authorization";

export const metadata: Metadata = {
  title: "MY BIZAITO",
  description: "오늘의 AI 추천과 활동, 성장 기회를 확인하는 BIZAITO 회원 홈",
  robots: { index: false, follow: false },
};

export default async function MyPage() {
  await connection();
  await requireMemberSession("/my");
  const dashboardData = await Promise.all([getMemberCenterSnapshot(), getSalesDashboardData(), getAccessibleCenters()]);

  return (
    <div className="px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
      <MyDashboard {...dashboardData[0]} sales={dashboardData[1]} accessibleCenters={dashboardData[2]} />
    </div>
  );
}
