import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { FindIdForm } from "@/components/auth/find-id-form";

export const metadata: Metadata = {
  title: "아이디 찾기",
  description: "BIZAITO 로그인 아이디 안내",
};

export default function FindIdPage() {
  return (
    <AuthPageShell
      description="로그인 아이디를 안전하게 확인하는 방법을 안내합니다."
      eyebrow="ACCOUNT HELP"
      title="아이디 찾기"
    >
      <div className="space-y-4">
        <section className="rounded-xl bg-primary-soft p-4 text-sm leading-6 text-primary">
          <p className="font-bold">가입할 때 사용한 이메일 주소가 BIZAITO 로그인 아이디입니다.</p>
          <p className="mt-2">
            개인정보 보호를 위해 이름이나 다른 정보로 가입 여부 또는 이메일 주소를 조회해
            드리지 않습니다.
          </p>
        </section>
        <section className="rounded-xl border border-border bg-surface p-4 text-sm leading-6 text-text-secondary">
          <h2 className="font-bold text-foreground">Google로 가입하셨나요?</h2>
          <p className="mt-2">Google로 가입하셨다면 Google 계정으로 로그인해 주세요.</p>
        </section>
        <section className="border-t border-border pt-4">
          <h2 className="text-base font-bold text-foreground">복구 이메일로 찾기</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            등록하고 인증한 복구 이메일의 소유 확인이 끝난 뒤에만 로그인 이메일을 마스킹하여 보여드립니다.
          </p>
          <div className="mt-4"><FindIdForm /></div>
        </section>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
            href="/login"
          >
            로그인으로 이동
          </Link>
          <Link
            className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl border border-border-strong px-4 text-sm font-bold text-foreground hover:bg-surface-subtle"
            href="/auth/forgot-password"
          >
            비밀번호 찾기
          </Link>
        </div>
      </div>
    </AuthPageShell>
  );
}
