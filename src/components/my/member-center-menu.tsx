import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";

const menuItems = [
  ["01", "대시보드", "/my"], ["02", "내 프로필", "/my/profile"],
  ["03", "계정 정보", "/my/account"], ["04", "로그인 및 보안", "/my/account"],
  ["05", "연결된 계정", "/my/account"], ["06", "약관 및 동의", "/my/consents"],
  ["07", "알림", "/my/notifications"], ["08", "추천 프로그램", "/my/referrals"],
  ["09", "크레딧", "/my/credits"], ["10", "구독/멤버십", null],
  ["11", "결제내역", null], ["12", "쿠폰/혜택", null],
  ["13", "저장한 항목", null], ["14", "내 활동", null],
  ["15", "내 문서", null], ["16", "개인정보 관리", "/my/settings"],
  ["17", "고객지원", null], ["19", "회원탈퇴", "/my/settings"],
  ["20", "고객관리", "/my/customers"],
  ["21", "고객 메시지", "/my/communication"],
] as const;

export function MemberCenterMenu() {
  return (
    <section aria-labelledby="member-menu-heading" className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-foreground" id="member-menu-heading">Member Center</h2>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {menuItems.map(([number, label, href]) => href ? (
          <Link className="flex min-h-11 items-center gap-3 rounded-xl border border-border px-3 text-sm font-semibold text-foreground hover:border-primary hover:text-primary" href={href} key={`${number}-${label}`}>
            <span className="text-xs text-text-muted">{number}</span>{label}
          </Link>
        ) : (
          <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-dashed border-border px-3 text-sm text-text-secondary" key={`${number}-${label}`}>
            <span><span className="mr-3 text-xs text-text-muted">{number}</span>{label}</span><span className="text-xs">준비 중</span>
          </div>
        ))}
        <div className="rounded-xl border border-border p-2"><span className="sr-only">18. </span><LogoutButton /></div>
      </div>
    </section>
  );
}
