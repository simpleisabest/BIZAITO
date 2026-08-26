import { MemberPageShell } from "@/components/my/member-page-shell";
import { ProfileShareCard } from "@/components/my/profile-share-card";
import { requireMemberSession } from "@/lib/member/member-center";
import { ProfileEditForm } from "./profile-edit-form";

export default async function MyProfilePage() {
  const { supabase, user } = await requireMemberSession();
  const { data: profile } = await supabase.from("profiles").select("display_name, username, avatar_path, bio, account_status, created_at").eq("id", user.id).maybeSingle();
  const { data: referral } = await supabase.from("referral_profiles").select("referral_code").eq("user_id", user.id).maybeSingle();
  const metadata = user.user_metadata ?? {};
  const provider = user.identities?.find((identity) => identity.provider)?.provider ?? user.app_metadata.provider;
  const { data: signedAvatar } = profile?.avatar_path ? await supabase.storage.from("profile-avatars").createSignedUrl(profile.avatar_path, 3600) : { data: null };
  const providerAvatar = typeof metadata.avatar_url === "string" ? metadata.avatar_url : typeof metadata.picture === "string" ? metadata.picture : null;
  return <MemberPageShell title="내 프로필" description="내 프로필 정보를 관리하고 다른 사람과 공유할 수 있습니다.">
    <ProfileEditForm avatarUrl={signedAvatar?.signedUrl ?? providerAvatar} metadata={metadata} profile={profile} />
    <ProfileShareCard displayName={profile?.display_name ?? metadata.name?.toString() ?? "BIZAITO 회원"} bio={profile?.bio ?? null} username={profile?.username ?? null} referralCode={referral?.referral_code ?? null} />
    <dl className="mt-5 divide-y divide-border rounded-2xl border border-border bg-white px-5">
      {[["이메일", user.email ?? "확인 불가"], ["가입 Provider", provider ?? "확인 불가"], ["가입일", formatDate(profile?.created_at ?? user.created_at)], ["회원 상태", profile?.account_status ?? "확인 불가"]].map(([label, value]) => <div className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]" key={label}><dt className="font-bold text-foreground">{label}</dt><dd className="break-words text-text-secondary">{value}</dd></div>)}
    </dl>
    <p className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm text-text-secondary">Provider identity와 이메일은 인증 시스템 원본이며 이 화면에서 임의 수정하지 않습니다. 전화번호·관심사·직업 정보는 현재 schema에 없어 수집하지 않습니다.</p>
  </MemberPageShell>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(new Date(value));
}
