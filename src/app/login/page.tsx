import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { Button } from "@/components/ui";

export const metadata: Metadata = {
  title: "로그인",
  description: "BIZAITO 계정 로그인 화면",
};

const inputClassName =
  "mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-surface px-4 py-3 text-base text-foreground shadow-sm outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-soft";

export default function LoginPage() {
  return (
    <AuthPageShell
      eyebrow="WELCOME BACK"
      title="로그인"
      description="BIZAITO에서 AI 비즈니스 여정을 계속하세요."
    >
      <SocialAuthButtons />

      <form className="space-y-5">
        <div>
          <label htmlFor="login-email" className="text-sm font-semibold text-foreground">
            이메일
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            className={inputClassName}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="login-password" className="text-sm font-semibold text-foreground">
              비밀번호
            </label>
            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-primary hover:text-primary-hover"
            >
              비밀번호 찾기
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호를 입력하세요"
            required
            className={inputClassName}
          />
        </div>

        <Button type="button" size="lg" className="w-full">
          로그인
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-6 text-center text-sm text-text-secondary">
        아직 계정이 없으신가요?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:text-primary-hover">
          회원가입
        </Link>
      </p>
    </AuthPageShell>
  );
}
