type MemberSummaryProps = {
  accountStatus: string | null;
  activeReferralCount: number;
  availableCredit: number;
  monthlyReferralCredit: number;
  profileCompletion: number;
  referralCount: number;
};

export function MemberSummary(props: MemberSummaryProps) {
  const items = [
    ["회원 상태", props.accountStatus ?? "확인 불가"],
    ["프로필 완성도", `${props.profileCompletion}%`],
    ["보유 Credit", formatCredit(props.availableCredit)],
    ["추천회원", String(props.referralCount)],
    ["활동 추천회원", String(props.activeReferralCount)],
    ["이번 달 추천 Credit", formatCredit(props.monthlyReferralCredit)],
    ["알림", "0"],
    ["최근 활동", "없음"],
  ];
  return <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="회원 요약">{items.map(([label,value]) => <article className="rounded-2xl border border-border bg-white p-4 shadow-sm" key={label}><p className="text-xs font-bold text-text-muted">{label}</p><p className="mt-2 text-xl font-bold text-foreground">{value}</p></article>)}</section>;
}

function formatCredit(value: number) { return new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 4 }).format(value); }
