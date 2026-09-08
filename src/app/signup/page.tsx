import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";

export const metadata: Metadata = {
  title: "회원가입",
  description: "BIZAITO 계정 회원가입 화면",
};

type SignupPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { next } = await searchParams;
  const nextPath = getSafeNextPath(next);

  return (
    <AuthPageShell
      compact
      description="필요한 결과를 저장하고 다음 작업을 이어갈 때 계정을 만드세요."
      eyebrow="무료로 시작하기"
      title="회원가입"
    >
      <SocialAuthButtons nextPath={nextPath} compact intent="signup" />

      <SignupForm nextPath={nextPath} />

      <p className="auth-account-switch mt-5 border-t border-border pt-5 pb-1 text-center text-sm text-text-secondary">
        이미 계정이 있으신가요?{" "}
        <Link
          className="inline-flex min-h-10 items-center rounded-[var(--radius-button)] px-3 font-semibold text-primary hover:bg-primary-soft hover:text-primary-hover"
          href={nextPath === "/" ? "/login" : `/login?next=${encodeURIComponent(nextPath)}`}
        >
          로그인
        </Link>
      </p>
    </AuthPageShell>
  );
}
