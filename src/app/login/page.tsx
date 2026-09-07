import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { EmailLoginForm } from "@/components/auth/email-login-form";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { getConsentGatePath } from "@/lib/auth/post-auth-redirect";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "로그인",
  description: "BIZAITO 계정 로그인 화면",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string; reason?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, reason } = await searchParams;
  const nextPath = getSafeNextPath(next);
  const access = await getCurrentMemberAccess();

  if (access.status === "active") redirect(nextPath === "/" ? "/my" : nextPath);
  if (access.status === "consent_required" && access.provider) {
    redirect(getConsentGatePath(access.provider, nextPath));
  }

  const sessionMessage = reason === "session_expired"
    ? "보안을 위해 세션을 갱신하지 못했습니다. 다시 로그인해 주세요."
    : reason === "session_required"
      ? "이 기능을 계속하려면 로그인해 주세요."
      : undefined;

  return (
    <AuthPageShell
      description="저장한 작업과 고객 관리를 이어가세요."
      eyebrow="다시 오신 것을 환영합니다"
      title="로그인"
    >
      {sessionMessage ? <p role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-900">{sessionMessage}</p> : null}
      <SocialAuthButtons nextPath={nextPath} intent="login" />

      <EmailLoginForm nextPath={nextPath} />

      <p className="auth-account-switch mt-5 border-t border-border pt-5 pb-1 text-center text-sm text-text-secondary">
        아직 계정이 없으신가요?{" "}
        <Link
          className="inline-flex min-h-11 items-center font-semibold text-primary hover:text-primary-hover"
          href={nextPath === "/" ? "/signup" : `/signup?next=${encodeURIComponent(nextPath)}`}
        >
          회원가입
        </Link>
      </p>
    </AuthPageShell>
  );
}
