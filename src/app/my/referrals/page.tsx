import { MemberPageShell } from "@/components/my/member-page-shell";
import { ReferralLinkCopy } from "@/components/my/referral-link-copy";
import { getMemberCenterSnapshot } from "@/lib/member/member-center";

export default async function MyReferralsPage() {
  const data = await getMemberCenterSnapshot();
  return <MemberPageShell title="추천 프로그램" description="v1은 직접 추천만 지원하며 다단계 보상은 지원하지 않습니다."><div className="rounded-2xl border border-border bg-white p-5 sm:p-6"><p className="text-sm font-bold text-text-muted">내 추천코드</p><p className="mt-2 text-2xl font-bold text-foreground">{data.referralCode ?? "생성되지 않음"}</p>{data.referralCode ? <div className="mt-4"><ReferralLinkCopy code={data.referralCode} /></div> : null}</div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["직접 추천회원",data.referralCount],["Qualified",data.qualifiedReferralCount],["Active",data.activeReferralCount],["이번 달 Credit",data.monthlyReferralCredit]].map(([label,value]) => <article className="rounded-2xl border border-border bg-white p-4" key={label}><p className="text-xs font-bold text-text-muted">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></article>)}</div><div className="mt-4 rounded-2xl border border-dashed border-border p-5 text-sm text-text-secondary">Referral Level과 다음 Level 진행률은 승인된 Level Rule이 없어 표시하지 않습니다. 최근 Reward History도 아직 없습니다.</div></MemberPageShell>;
}
