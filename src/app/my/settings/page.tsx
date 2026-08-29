import type { Metadata } from "next";
import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";
import { AccountDeletionPanel } from "@/components/my/account-deletion-panel";
import { MemberPageShell } from "@/components/my/member-page-shell";
import { RecoveryEmailPanel } from "@/components/my/recovery-email-panel";
import { SettingsPanel } from "@/components/my/settings-panel";
import { maskEmail } from "@/lib/auth/recovery-contact";
import { requireMemberSession } from "@/lib/member/member-center";

export const metadata: Metadata = {
  title: "계정 관리",
  description: "BIZAITO 계정 정보, 수신 설정과 보안 관리",
  robots: { index: false, follow: false },
};

export default async function AccountSettingsPage() {
  const { supabase, user } = await requireMemberSession("/my/settings");
  const [{ data: profile }, { data: consentRecords }, { data: recoveryContact }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, username")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("consent_records")
      .select("consent_type, agreed, withdrawn_at, created_at")
      .eq("user_id", user.id)
      .in("consent_type", ["email_advertising", "sms_advertising"])
      .order("created_at", { ascending: false }),
    supabase
      .from("account_recovery_contacts")
      .select("contact_value, is_verified")
      .eq("user_id", user.id)
      .eq("contact_type", "recovery_email")
      .maybeSingle(),
  ]);
  const emailMarketing = getLatestConsent(consentRecords, "email_advertising");
  const smsMarketing = getLatestConsent(consentRecords, "sms_advertising");

  return (
    <MemberPageShell
      description="계정 기본 정보와 수신 동의, 로그인 상태를 안전하게 관리합니다."
      title="계정 설정"
    >
      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold tracking-[0.14em] text-primary">BASIC INFO</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">기본 정보</h2>
          <dl className="mt-4 divide-y divide-border">
            <SettingValue label="표시 이름" value={profile?.display_name || "설정되지 않음"} />
            <SettingValue label="닉네임" value={profile?.username || "설정되지 않음"} />
            <SettingValue label="이메일" value={user.email || "확인할 수 없음"} />
          </dl>
          <Link
            className="interactive-button mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-primary px-4 text-sm font-bold text-primary hover:bg-primary-soft sm:w-auto"
            href="/my/profile"
          >
            프로필 정보 관리
          </Link>
        </section>

        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold tracking-[0.14em] text-primary">ACCOUNT RECOVERY</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">계정 복구</h2>
          {!recoveryContact?.is_verified && (
            <p className="mt-2 text-sm leading-6 text-text-secondary">복구 이메일이 등록되지 않았습니다.</p>
          )}
          <RecoveryEmailPanel
            maskedEmail={recoveryContact?.contact_value ? maskEmail(recoveryContact.contact_value) : null}
            verified={Boolean(recoveryContact?.is_verified)}
          />
        </section>

        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold tracking-[0.14em] text-primary">LOGIN & SECURITY</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">로그인 및 보안</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-surface-subtle p-4">
              <p className="font-bold text-foreground">비밀번호 변경</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                비밀번호 재설정 화면은 아직 연결되지 않았습니다.
              </p>
              <span className="mt-3 inline-flex min-h-10 items-center text-sm font-bold text-text-muted">
                준비 중
              </span>
            </div>
            <div className="rounded-xl bg-surface-subtle p-4">
              <p className="font-bold text-foreground">현재 기기 로그아웃</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                이 브라우저에 저장된 BIZAITO 세션을 종료합니다.
              </p>
              <div className="mt-3"><LogoutButton /></div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold tracking-[0.14em] text-primary">COMMUNICATION</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">마케팅 수신 설정</h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            저장된 최신 동의 상태를 표시합니다. 변경과 철회는 약관 및 동의 화면에서 처리합니다.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <ConsentStatus label="마케팅 이메일" state={emailMarketing} />
            <ConsentStatus label="SMS/문자" state={smsMarketing} />
          </div>
          <Link
            className="interactive-button mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-primary px-4 text-sm font-bold text-primary hover:bg-primary-soft sm:w-auto"
            href="/my/consents"
          >
            수신 동의 관리
          </Link>
        </section>

        <section aria-labelledby="display-settings-heading">
          <h2 className="sr-only" id="display-settings-heading">화면 설정</h2>
          <SettingsPanel />
        </section>

        <section className="rounded-2xl border border-error/25 bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold tracking-[0.14em] text-error">DANGER ZONE</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">회원탈퇴</h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            회원탈퇴 시 BIZAITO 계정 이용과 현재 Session이 종료됩니다.
          </p>
          <div className="mt-4 rounded-xl bg-surface-subtle p-4 text-sm leading-6 text-text-secondary">
            <p className="font-bold text-foreground">데이터 처리 안내</p>
            <p className="mt-1">
              현재 기능은 Local E2E 테스트용입니다. Production의 삭제·익명화·법적 증적
              보존기간과 재가입 정책은 LEGAL REVIEW REQUIRED 상태입니다.
            </p>
            <p className="mt-2">
              최근 로그인 후 15분 이내에만 탈퇴할 수 있습니다. 시간이 지났다면 로그아웃 후
              다시 로그인해 주세요.
            </p>
          </div>
          <AccountDeletionPanel />
        </section>
      </div>
    </MemberPageShell>
  );
}

type ConsentRow = {
  agreed: boolean;
  consent_type: string;
  created_at: string;
  withdrawn_at: string | null;
};

function getLatestConsent(rows: ConsentRow[] | null, type: string) {
  const record = rows?.find((row) => row.consent_type === type);
  if (!record) return "기록 없음";
  return record.agreed && !record.withdrawn_at ? "수신 동의" : "미동의/철회";
}

function SettingValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm font-bold text-foreground">{label}</dt>
      <dd className="break-words text-sm text-text-secondary">{value}</dd>
    </div>
  );
}

function ConsentStatus({ label, state }: { label: string; state: string }) {
  return (
    <div className="flex min-h-20 items-center justify-between gap-4 rounded-xl border border-border p-4">
      <p className="font-bold text-foreground">{label}</p>
      <span className="shrink-0 rounded-full bg-surface-subtle px-3 py-1 text-xs font-bold text-text-secondary">
        {state}
      </span>
    </div>
  );
}
