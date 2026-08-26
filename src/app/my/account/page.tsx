import { MemberPageShell } from "@/components/my/member-page-shell";
import { requireMemberSession } from "@/lib/member/member-center";

const providers = ["google", "kakao", "naver", "apple", "email"] as const;

export default async function MyAccountPage() {
  const { user } = await requireMemberSession();
  const connected = new Set(user.identities?.map((identity) => identity.provider) ?? []);
  return <MemberPageShell title="계정 정보 및 보안" description="인증 Provider 연결 상태와 계정 보안 Foundation입니다."><div className="grid gap-4 sm:grid-cols-2">{providers.map((provider) => <article className="rounded-2xl border border-border bg-white p-5" key={provider}><p className="font-bold capitalize text-foreground">{provider}</p><p className="mt-2 text-sm text-text-secondary">{connected.has(provider) ? "연결됨" : "연결되지 않음"}</p></article>)}</div><div className="mt-5 rounded-2xl border border-border bg-white p-5 text-sm leading-6 text-text-secondary"><p className="font-bold text-foreground">Security Foundation</p><p className="mt-2">가입일: {new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(new Date(user.created_at))}</p><p>비밀번호 변경·재설정은 Email Credential 정책과 별도 화면 연결이 필요합니다.</p><p>Provider 연결 해제는 회원탈퇴와 분리하며 현재 UI에서는 실행하지 않습니다.</p></div></MemberPageShell>;
}
