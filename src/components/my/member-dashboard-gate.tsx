import Link from "next/link";

export function MemberDashboardGate() {
  return (
    <section aria-labelledby="member-dashboard-gate-heading" className="mx-auto max-w-xl rounded-3xl border border-primary/15 bg-white p-7 text-center shadow-[0_18px_48px_rgba(37,99,235,0.1)] sm:p-10">
      <span aria-hidden="true" className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-lg font-bold text-white">MY</span>
      <h1 className="mt-5 text-2xl font-bold text-foreground" id="member-dashboard-gate-heading">MY BIZAITO는 회원전용입니다.</h1>
      <p className="mt-3 text-sm leading-6 text-text-secondary">회원가입 또는 로그인 후 나의 활동과 다음 행동을 한곳에서 관리할 수 있습니다.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link className="interactive-button inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2" href="/signup?next=%2Fmy">3초 회원가입</Link>
        <Link className="interactive-button inline-flex min-h-12 items-center justify-center rounded-xl border border-border-strong bg-white px-5 font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2" href="/login?next=%2Fmy">로그인</Link>
      </div>
      <p className="mt-4 text-xs text-text-muted">회원가입은 무료입니다.</p>
    </section>
  );
}
