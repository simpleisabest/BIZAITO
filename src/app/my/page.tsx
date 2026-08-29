import type { Metadata } from "next";
import { connection } from "next/server";

import { MyDashboard } from "@/components/my";
import { Container } from "@/components/ui";
import { getMemberCenterSnapshot, requireMemberSession } from "@/lib/member/member-center";
import { getSalesDashboardData } from "@/lib/sales/activity";

export const metadata: Metadata = {
  title: "MY BIZAITO",
  description: "BIZAITO 회원 활동과 다음 행동을 관리하는 회원전용 Dashboard",
  robots: { index: false, follow: false },
};

export default async function MyPage() {
  await connection();
  await requireMemberSession("/my");
  const dashboardData = await Promise.all([getMemberCenterSnapshot(), getSalesDashboardData()]);

  return (
    <div className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_32%)] py-10 sm:py-14">
      <Container>
        <MyDashboard {...dashboardData[0]} sales={dashboardData[1]} />
      </Container>
    </div>
  );
}
