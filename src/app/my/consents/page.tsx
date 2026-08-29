import { setOptionalConsentAction } from "@/app/my/consents/actions";
import { MemberPageShell } from "@/components/my/member-page-shell";
import { requireMemberSession } from "@/lib/member/member-center";

const labels: Record<string, string> = {
  terms: "BIZAITO 이용약관",
  privacy_required: "개인정보 필수동의",
  email_advertising: "이메일 광고성 정보 수신",
  sms_advertising: "SMS/문자 광고성 정보 수신",
};

export default async function MyConsentsPage() {
  const { supabase, user } = await requireMemberSession("/my/consents");
  const [{ data: records }, { data: optionalDocuments }] = await Promise.all([
    supabase
      .from("consent_records")
      .select("consent_type,document_version,required_or_optional,agreed,agreed_at,withdrawn_at,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("legal_documents")
      .select("document_type")
      .in("document_type", ["email_advertising", "sms_advertising"])
      .eq("status", "published")
      .lte("effective_date", new Date().toISOString()),
  ]);

  const latest = new Map<string, NonNullable<typeof records>[number]>();
  for (const record of records ?? []) {
    if (!latest.has(record.consent_type)) latest.set(record.consent_type, record);
  }
  const configurableTypes = new Set(optionalDocuments?.map((document) => document.document_type));

  return (
    <MemberPageShell title="약관 및 동의" description="문서 Version별로 저장된 본인의 최신 동의 상태입니다.">
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(labels).map(([type, label]) => {
          const record = latest.get(type);
          const active = Boolean(record?.agreed && !record.withdrawn_at);
          const optional = type === "email_advertising" || type === "sms_advertising";
          const configurable = optional && configurableTypes.has(type);
          return (
            <article className="rounded-2xl border border-border bg-white p-5" key={type}>
              <p className="font-bold text-foreground">{label}</p>
              <p className="mt-2 text-sm text-text-secondary">상태: {record ? (active ? "동의" : "미동의/철회") : "기록 없음"}</p>
              <p className="text-sm text-text-secondary">Version: {record?.document_version ?? "없음"}</p>
              <p className="text-sm text-text-secondary">
                동의일: {record?.agreed_at ? new Intl.DateTimeFormat("ko-KR").format(new Date(record.agreed_at)) : "없음"}
              </p>
              {configurable ? (
                <form action={setOptionalConsentAction} className="mt-4">
                  <input name="consentType" type="hidden" value={type} />
                  <input name="agreed" type="hidden" value={String(!active)} />
                  <button className="min-h-11 rounded-xl border border-primary px-4 text-sm font-bold text-primary" type="submit">
                    {active ? "동의 철회" : "동의"}
                  </button>
                </form>
              ) : (
                <p className="mt-3 text-xs text-text-muted">
                  {optional ? "게시된 선택동의 문서가 준비되면 변경할 수 있습니다." : "필수약관은 단순 Toggle로 철회하지 않습니다."}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </MemberPageShell>
  );
}
