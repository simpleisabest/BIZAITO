import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountDeletionPanel } from "@/components/my/account-deletion-panel";
import { SettingsPanel } from "@/components/my/settings-panel";
import { Container } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "계정 관리",
  description: "BIZAITO 로그아웃과 회원탈퇴 관리",
  robots: { index: false, follow: false },
};

export default async function AccountSettingsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login?next=%2Fmy%2Fsettings");
  }

  return (
    <div className="bg-background py-10 sm:py-14">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Link className="text-sm font-bold text-primary" href="/my">
            ← MY BIZAITO
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">
            계정 관리
          </h1>
          <div className="mt-7"><SettingsPanel /></div>
          <section className="mt-7 rounded-2xl border border-error/25 bg-white p-5 shadow-sm sm:p-7">
            <p className="text-xs font-bold tracking-[0.14em] text-error">DANGER ZONE</p>
            <h2 className="mt-2 text-xl font-bold text-foreground">회원탈퇴</h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              회원탈퇴 시 BIZAITO 계정 이용과 현재 Session이 종료됩니다.
            </p>
            <div className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm leading-6 text-text-secondary">
              <p className="font-bold text-foreground">데이터 처리 안내</p>
              <p className="mt-1">
                현재 기능은 Local E2E 테스트용입니다. Production의 삭제·익명화·법적 증적
                보존기간과 재가입 정책은 LEGAL REVIEW REQUIRED 상태입니다.
              </p>
              <p className="mt-2">
                최근 로그인 후 15분 이내에만 탈퇴할 수 있습니다. 시간이 지났다면 로그아웃 후
                다시 로그인해 주세요.
              </p>
            </div>
            <AccountDeletionPanel />
          </section>
        </div>
      </Container>
    </div>
  );
}
