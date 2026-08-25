import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "회원가입",
  description: "BIZAITO 계정 회원가입 화면",
};

export default function SignupPage() {
  return (
    <AuthPageShell
      eyebrow="JOIN BIZAITO"
      title="회원가입"
      description="하나의 계정으로 BIZAITO의 서비스를 시작하세요."
    >
      <SocialAuthButtons />

      <SignupForm />

      <p className="mt-6 border-t border-border pt-6 text-center text-sm text-text-secondary">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-semibold text-primary hover:text-primary-hover">
          로그인
        </Link>
      </p>
    </AuthPageShell>
  );
}
