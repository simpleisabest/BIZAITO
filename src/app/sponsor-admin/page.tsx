import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SponsorAdminConsole } from "@/components/sponsor/sponsor-admin-console";
import { Card, Container } from "@/components/ui";
import { getCommandCenterActor } from "@/lib/command-center/guard";
import { getAdminData } from "@/lib/sponsor/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { follow: false, index: false, noarchive: true },
  title: "커맨드 센터 · 스폰서 입찰",
};

export default async function AdminSponsorPage() {
  // 운영자 Google 인증 하나만 통과한다. 비밀번호·토큰 로그인은 제거되었다.
  const operator = await getCommandCenterActor();
  if (!operator) redirect(`/command-center?next=${encodeURIComponent("/sponsor-admin")}`);

  let data: Awaited<ReturnType<typeof getAdminData>> | null = null;
  try {
    data = await getAdminData();
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <Container>
        <Card className="mx-auto mt-16 max-w-xl" padding="lg">
          <h1 className="text-xl font-bold text-foreground">입찰 데이터를 읽지 못했습니다</h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Supabase 연결(NEXT_PUBLIC_SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY)과 마이그레이션 적용 상태를 확인해 주세요.
          </p>
        </Card>
      </Container>
    );
  }

  return (
    <Container>
      <div className="py-8">
        <SponsorAdminConsole emailConfigured={data.emailConfigured} groups={data.groups} round={data.round} storage={data.storage} />
      </div>
    </Container>
  );
}
