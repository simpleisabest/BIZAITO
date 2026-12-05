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
      description="하나의 계정으로 BIZAITO의 서비스를 시작하세요."
      eyebrow="JOIN BIZAITO"
      title="회원가입"
    >
      <SocialAuthButtons nextPath={nextPath} compact />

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

      <p className="mt-3 break-keep text-center text-xs leading-5 text-text-muted">
        가입 전에 궁금한 점은{" "}
        <Link className="font-semibold text-primary hover:text-primary-hover" href="/faq">
          자주 묻는 질문
        </Link>
        에서 바로 확인할 수 있습니다. 전화·카카오톡 상담은 하지 않습니다.
      </p>
    </AuthPageShell>
  );
}
