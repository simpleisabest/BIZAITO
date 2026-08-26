import type { Metadata } from "next";
import { connection } from "next/server";

import { MemberDashboardGate, MyDashboard } from "@/components/my";
import { Container } from "@/components/ui";
import { isActiveMember } from "@/lib/auth/member-status";
import { getMemberCenterSnapshot } from "@/lib/member/member-center";
import { getSalesDashboardData } from "@/lib/sales/activity";

export const metadata: Metadata = {
  title: "MY BIZAITO",
  description: "BIZAITO 회원 활동과 다음 행동을 관리하는 회원전용 Dashboard",
  robots: { index: false, follow: false },
};

export default async function MyPage() {
  await connection();
  const member = await isActiveMember();
  const dashboardData = member
    ? await Promise.all([getMemberCenterSnapshot(), getSalesDashboardData()])
    : null;

  return (
    <div className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_32%)] py-10 sm:py-14">
      <Container>
        {dashboardData ? <MyDashboard {...dashboardData[0]} sales={dashboardData[1]} /> : <MemberDashboardGate />}
      </Container>
    </div>
  );
}
