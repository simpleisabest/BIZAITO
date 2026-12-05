import type { Metadata } from "next";
import { cookies } from "next/headers";

import { SponsorAdminConsole } from "@/components/sponsor/sponsor-admin-console";
import { Card, Container } from "@/components/ui";
import { adminTokenConfigured, SPONSOR_ADMIN_COOKIE, verifyAdminCookie } from "@/lib/sponsor/admin-auth";
import { getAdminData } from "@/lib/sponsor/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "스폰서 입찰 관리",
};

type Props = { searchParams: Promise<{ error?: string }> };

export default async function AdminSponsorPage({ searchParams }: Props) {
  const { error } = await searchParams;

  if (!adminTokenConfigured()) {
    return (
      <Container>
        <Card className="mx-auto mt-16 max-w-xl" padding="lg">
          <h1 className="text-xl font-bold text-foreground">관리자 화면이 닫혀 있습니다</h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Vercel 환경변수에 <code className="rounded bg-surface-subtle px-1">SPONSOR_ADMIN_TOKEN</code>(16자 이상 임의 문자열)을 등록하면 이 화면이 열립니다.
            값이 없으면 누구도 관리자 기능을 쓸 수 없도록 기본으로 잠가 두었습니다.
          </p>
        </Card>
      </Container>
    );
  }

  const cookieStore = await cookies();
  const allowed = verifyAdminCookie(cookieStore.get(SPONSOR_ADMIN_COOKIE)?.value);

  if (!allowed) {
    return (
      <Container>
        <Card className="mx-auto mt-16 max-w-md" padding="lg">
          <h1 className="text-xl font-bold text-foreground">스폰서 입찰 관리</h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">운영자 토큰을 입력해 주세요.</p>
          {error ? <p className="mt-2 text-xs font-semibold text-error">토큰이 맞지 않습니다.</p> : null}
          <form action="/api/sponsor-admin/login" className="mt-4 grid gap-3" method="post">
            <label className="grid gap-1 text-sm font-semibold text-foreground">
              운영자 토큰
              <input
                autoComplete="current-password"
                className="min-h-10 rounded-[var(--radius-button)] border border-border bg-surface px-3 text-sm text-foreground"
                name="token"
                required
                type="password"
              />
            </label>
            <button className="min-h-10 rounded-[var(--radius-button)] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover" type="submit">
              열기
            </button>
          </form>
        </Card>
      </Container>
    );
  }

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
