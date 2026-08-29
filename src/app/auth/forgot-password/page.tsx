import type { Metadata } from "next";

import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "비밀번호 찾기",
  description: "BIZAITO 비밀번호 재설정 안내 메일 요청",
};

export default function ForgotPasswordPage() {
  return (
    <AuthPageShell
      description="가입할 때 사용한 이메일로 비밀번호 재설정 안내를 보내드립니다."
      eyebrow="PASSWORD HELP"
      title="비밀번호 찾기"
    >
      <ForgotPasswordForm />
    </AuthPageShell>
  );
}
