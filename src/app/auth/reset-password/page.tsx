import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import {
  passwordRecoveryCookieName,
  verifyPasswordRecoveryMarker,
} from "@/lib/auth/password-recovery";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "새 비밀번호 설정",
  description: "BIZAITO 새 비밀번호 설정",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { error } = await searchParams;
  const cookieStore = await cookies();
  const recoveryMarker = cookieStore.get(passwordRecoveryCookieName)?.value;
  let recoverySessionValid = false;

  if (!error && recoveryMarker) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      recoverySessionValid = Boolean(
        data.user && verifyPasswordRecoveryMarker(recoveryMarker, data.user.id),
      );
    } catch {
      recoverySessionValid = false;
    }
  }

  return (
    <AuthPageShell
      description="복구 링크가 확인된 경우에만 새 비밀번호를 설정할 수 있습니다."
      eyebrow="PASSWORD RECOVERY"
      title="새 비밀번호 설정"
    >
      {recoverySessionValid ? <ResetPasswordForm /> : <InvalidRecoveryState error={error} />}
    </AuthPageShell>
  );
}

function InvalidRecoveryState({ error }: { error?: string }) {
  const message =
    error === "network"
      ? "네트워크 문제로 복구 링크를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요."
      : "비밀번호 재설정 링크가 만료되었거나 유효하지 않습니다.";

  return (
    <div className="space-y-4 text-center">
      <p className="rounded-xl bg-error-soft p-4 text-sm leading-6 text-error">{message}</p>
      <Link
        className="interactive-button inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
        href="/auth/forgot-password"
      >
        재설정 메일 다시 요청
      </Link>
      <Link className="inline-flex min-h-10 items-center justify-center text-sm font-semibold text-primary" href="/login">
        로그인으로 돌아가기
      </Link>
    </div>
  );
}
