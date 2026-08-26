import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";

export function AccountManagement() {
  return (
    <section
      aria-labelledby="account-management-heading"
      className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6"
    >
      <p className="text-xs font-bold tracking-[0.14em] text-primary">ACCOUNT</p>
      <h2 className="mt-2 text-xl font-bold text-foreground" id="account-management-heading">
        계정 관리
      </h2>
      <p className="mt-2 text-sm leading-6 text-text-secondary">
        현재 기기에서 로그아웃하거나 계정 설정을 확인할 수 있습니다.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link
          className="interactive-button inline-flex min-h-11 items-center justify-center rounded-xl border border-primary bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
          href="/my/settings"
        >
          설정
        </Link>
        <LogoutButton />
      </div>
    </section>
  );
}
