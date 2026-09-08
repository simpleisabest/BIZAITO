"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type SignupConsentValues = Readonly<{
  requiredAccepted: boolean;
  emailAdvertisingAccepted: boolean;
  smsAdvertisingAccepted: boolean;
}>;

type ConsentSectionProps = { onChange: (values: SignupConsentValues) => void };

export function ConsentSection({ onChange }: ConsentSectionProps) {
  const [terms, setTerms] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [emailAdvertising, setEmailAdvertising] = useState(false);
  const [smsAdvertising, setSmsAdvertising] = useState(false);
  const requiredAccepted = terms && privacyConsent;
  const allAccepted = requiredAccepted && emailAdvertising && smsAdvertising;

  useEffect(() => {
    onChange({ requiredAccepted, emailAdvertisingAccepted: emailAdvertising, smsAdvertisingAccepted: smsAdvertising });
  }, [emailAdvertising, onChange, privacyConsent, requiredAccepted, smsAdvertising, terms]);

  function setAll(checked: boolean) {
    setTerms(checked);
    setPrivacyConsent(checked);
    setEmailAdvertising(checked);
    setSmsAdvertising(checked);
  }

  return (
    <fieldset className="space-y-2 rounded-[var(--radius-card)] border border-border bg-surface-subtle px-3 py-3">
      <legend className="sr-only">회원가입 약관 동의</legend>
      <ConsentRow checked={allAccepted} label="전체 동의" onChange={setAll} emphasized />
      <div className="border-t border-border pt-2" />
      <ConsentRow checked={terms} label="[필수] BIZAITO 이용약관 동의" href="/legal#terms" onChange={setTerms} />
      <ConsentRow checked={privacyConsent} label="[필수] 개인정보 수집 및 이용 동의" href="/legal#privacy-consent" onChange={setPrivacyConsent} />
      <p className="flex min-h-10 items-center justify-between gap-2 text-sm text-text-secondary">
        <span>개인정보 처리방침은 별도 동의 항목이 아닌 공개 정책 문서입니다.</span>
        <Link className="min-h-10 shrink-0 px-1 text-xs font-semibold text-primary" href="/legal#privacy-policy" target="_blank">보기</Link>
      </p>
      <div className="border-t border-border pt-2" />
      <ConsentRow checked={emailAdvertising} label="[선택] 마케팅 정보 수신 동의" href="/legal#marketing-email" onChange={setEmailAdvertising} />
      <ConsentRow checked={smsAdvertising} label="[선택] SMS/문자 마케팅 정보 수신 동의" href="/legal#marketing-sms" onChange={setSmsAdvertising} />
      {!requiredAccepted ? <p className="pt-1 text-xs text-text-muted">필수 항목에 동의해 주세요.</p> : null}
    </fieldset>
  );
}

function ConsentRow({ checked, emphasized = false, href, label, onChange }: { checked: boolean; emphasized?: boolean; href?: string; label: string; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2 text-sm">
      <label className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-1 focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 ${emphasized ? "font-semibold text-foreground" : "text-text-secondary"}`}>
        <input checked={checked} className="size-5 shrink-0 accent-primary outline-none" onChange={(event) => onChange(event.target.checked)} type="checkbox" />
        <span className="min-w-0 break-keep">{label}</span>
      </label>
      {href ? <Link className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center px-3 text-xs font-semibold text-primary" href={href} target="_blank">보기</Link> : null}
    </div>
  );
}
