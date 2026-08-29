import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { EmailLoginForm } from "@/components/auth/email-login-form";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";

export const metadata: Metadata = {
  title: "로그인",
  description: "BIZAITO 계정 로그인 화면",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const nextPath = getSafeNextPath(next);

  return (
    <AuthPageShell
      description="BIZAITO에서 AI 비즈니스 여정을 계속하세요."
      eyebrow="WELCOME BACK"
      title="로그인"
    >
      <SocialAuthButtons nextPath={nextPath} title="간편 로그인" />

      <EmailLoginForm nextPath={nextPath} />

      <p className="auth-account-switch mt-5 border-t border-border pt-5 pb-1 text-center text-sm text-text-secondary">
        아직 계정이 없으신가요?{" "}
        <Link
          className="font-semibold text-primary hover:text-primary-hover"
          href={nextPath === "/" ? "/signup" : `/signup?next=${encodeURIComponent(nextPath)}`}
        >
          회원가입
        </Link>
      </p>
    </AuthPageShell>
  );
}
