import { MemberPageShell } from "@/components/my/member-page-shell";
import { requireMemberSession } from "@/lib/member/member-center";

const labels: Record<string,string> = { terms: "BIZAITO 이용약관", privacy_required: "개인정보 필수동의", email_advertising: "Email 광고성 정보 수신", sms_advertising: "SMS 광고성 정보 수신" };

export default async function MyConsentsPage() {
  const { supabase, user } = await requireMemberSession();
  const { data } = await supabase.from("consent_records").select("consent_type, document_version, required_or_optional, agreed, agreed_at, withdrawn_at, created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  const latest = new Map<string, NonNullable<typeof data>[number]>();
  for (const record of data ?? []) if (!latest.has(record.consent_type)) latest.set(record.consent_type, record);
  return <MemberPageShell title="약관 및 동의" description="문서 Version별로 저장된 본인의 최신 동의 상태입니다."><div className="grid gap-4 sm:grid-cols-2">{Object.entries(labels).map(([type,label]) => { const record=latest.get(type); return <article className="rounded-2xl border border-border bg-white p-5" key={type}><p className="font-bold text-foreground">{label}</p><p className="mt-2 text-sm text-text-secondary">상태: {record ? record.agreed && !record.withdrawn_at ? "동의" : "미동의/철회" : "기록 없음"}</p><p className="text-sm text-text-secondary">Version: {record?.document_version ?? "없음"}</p><p className="text-sm text-text-secondary">동의일: {record?.agreed_at ? new Intl.DateTimeFormat("ko-KR").format(new Date(record.agreed_at)) : "없음"}</p><p className="mt-3 text-xs text-text-muted">{record?.required_or_optional === "optional" ? "향후 MY 설정에서 변경 가능" : "필수약관은 단순 Toggle로 철회하지 않음"}</p></article>; })}</div></MemberPageShell>;
}
