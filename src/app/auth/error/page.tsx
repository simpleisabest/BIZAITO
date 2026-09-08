import type { Metadata } from "next";
import Link from "next/link";

import { AuthPageShell } from "@/components/auth/auth-page-shell";

export const metadata: Metadata = {
  title: "로그인 오류",
  description: "BIZAITO 로그인 오류 안내",
};

const safeErrorMessages: Record<string, string> = {
  account_restricted: "현재 계정 상태에서는 BIZAITO 회원 기능을 이용할 수 없습니다.",
  cancelled: "소셜 로그인이 취소되었습니다. 원할 때 다시 시도할 수 있습니다.",
  configuration: "소셜 로그인 설정을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
  consent_storage_required:
    "필수동의 문서 또는 저장소를 안전하게 확인할 수 없어 로그인을 완료하지 않았습니다.",
  exchange_failed: "인증 정보를 확인하지 못했습니다. 소셜 로그인을 다시 시도해 주세요.",
  membership_unavailable:
    "회원 상태를 안전하게 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  missing_code: "인증 응답이 올바르지 않습니다. 소셜 로그인을 다시 시작해 주세요.",
  provider: "소셜 인증 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
  provider_mismatch: "요청한 로그인 방식과 인증 결과가 일치하지 않습니다.",
  verification_failed: "로그인 정보를 안전하게 확인하지 못했습니다. 다시 시도해 주세요.",
};

type AuthErrorPageProps = {
  searchParams: Promise<{ reason?: string }>;
};

export default async function AuthErrorPage({ searchParams }: AuthErrorPageProps) {
  const { reason } = await searchParams;
  const message = safeErrorMessages[reason ?? ""] ?? safeErrorMessages.provider;

  return (
    <AuthPageShell
      description={message}
      eyebrow="AUTH ERROR"
      title="로그인을 완료하지 못했습니다"
    >
      <div className="space-y-3">
        <Link
          className="interactive-button flex min-h-12 w-full items-center justify-center rounded-lg bg-primary px-5 py-3 font-semibold text-white hover:bg-primary-hover"
          href="/login"
        >
          로그인으로 돌아가기
        </Link>
        <Link className="flex min-h-11 items-center justify-center rounded-lg border border-primary/30 text-sm font-semibold text-primary hover:bg-primary-soft" href="/ko/help/login-troubleshooting?from=/auth/error">
          문제 해결하기
        </Link>
        <Link
          className="flex min-h-11 items-center justify-center text-sm font-semibold text-text-secondary hover:text-primary"
          href="/"
        >
          홈페이지로 이동
        </Link>
      </div>
    </AuthPageShell>
  );
}
