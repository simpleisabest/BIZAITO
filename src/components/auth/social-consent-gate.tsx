"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useActionState, useState } from "react";

import {
  acceptRequiredSocialConsents,
  type ConsentActionState,
} from "@/app/signup/consent/actions";
import { Button } from "@/components/ui";
import type { SignupProvider } from "@/lib/auth/consent-flow";
import type { OptionalConsentDocuments } from "@/lib/auth/consent-store";
import { socialProviderConfig } from "@/lib/auth/social/providers";

type SocialConsentGateProps = {
  configurationReady: boolean;
  initialSelections?: Readonly<{
    requiredAccepted?: boolean;
    emailAdvertisingAccepted?: boolean;
    smsAdvertisingAccepted?: boolean;
  }>;
  nextPath: string;
  optionalDocuments: OptionalConsentDocuments;
  provider?: SignupProvider;
};

const initialState: ConsentActionState = { message: "" };

export function SocialConsentGate({
  configurationReady,
  initialSelections,
  nextPath,
  optionalDocuments,
  provider,
}: SocialConsentGateProps) {
  const [acceptedTerms, setAcceptedTerms] = useState(initialSelections?.requiredAccepted ?? false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(initialSelections?.requiredAccepted ?? false);
  const [acceptedEmailAdvertising, setAcceptedEmailAdvertising] = useState(
    initialSelections?.emailAdvertisingAccepted ?? false,
  );
  const [acceptedSmsAdvertising, setAcceptedSmsAdvertising] = useState(
    initialSelections?.smsAdvertisingAccepted ?? false,
  );
  const [validationMessage, setValidationMessage] = useState("");
  const [state, formAction, isPending] = useActionState(
    acceptRequiredSocialConsents,
    initialState,
  );
  const allRequiredAccepted = acceptedTerms && acceptedPrivacy;
  const allAccepted =
    allRequiredAccepted &&
    (!optionalDocuments.emailAdvertisingPath || acceptedEmailAdvertising) &&
    (!optionalDocuments.smsAdvertisingPath || acceptedSmsAdvertising);
  const canSubmit =
    Boolean(provider) && configurationReady && allRequiredAccepted && !isPending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!allRequiredAccepted) {
      event.preventDefault();
      setValidationMessage("두 필수 약관에 모두 동의해 주세요.");
    }
  }

  function setAllAccepted(checked: boolean) {
    setAcceptedTerms(checked);
    setAcceptedPrivacy(checked);
    setAcceptedEmailAdvertising(
      checked && Boolean(optionalDocuments.emailAdvertisingPath),
    );
    setAcceptedSmsAdvertising(
      checked && Boolean(optionalDocuments.smsAdvertisingPath),
    );
    setValidationMessage("");
  }

  return (
    <form action={formAction} className="space-y-5" onSubmit={handleSubmit}>
      <input name="provider" type="hidden" value={provider ?? ""} />
      <input name="next" type="hidden" value={nextPath} />

      {provider ? (
        <p className="rounded-lg bg-primary-soft px-4 py-3 text-sm text-primary">
          {getProviderLabel(provider)} 인증이 확인되었습니다. 필수동의 완료 전에는
          BIZAITO 회원 활성화가 진행되지 않습니다.
        </p>
      ) : (
        <p className="rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning">
          유효한 OAuth 인증 세션이 없습니다. 로그인 화면에서 다시 시작해 주세요.
        </p>
      )}

      {!configurationReady ? (
        <p className="rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning">
          공식 필수문서 Version이 아직 게시되지 않았습니다. LEGAL REVIEW REQUIRED
        </p>
      ) : null}

      <fieldset
        aria-describedby="required-consent-error"
        className="space-y-4"
      >
        <legend className="text-sm font-bold text-foreground">약관 및 수신 동의</legend>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border-strong bg-surface-subtle px-3 py-2.5 text-sm font-bold text-foreground focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2">
          <input
            checked={allAccepted}
            className="size-5 shrink-0 accent-primary focus-visible:outline-none"
            onChange={(event) => setAllAccepted(event.target.checked)}
            type="checkbox"
          />
          <span>전체 동의</span>
        </label>
        <ConsentOption
          checked={acceptedTerms}
          href="/legal#terms"
          label="[필수] BIZAITO 이용약관 동의"
          name="requiredTerms"
          onChange={(checked) => {
            setAcceptedTerms(checked);
            setValidationMessage("");
          }}
        />
        <ConsentOption
          checked={acceptedPrivacy}
          href="/legal#privacy-consent"
          label="[필수] 개인정보 관련 필수 동의/확인"
          name="requiredPrivacy"
          onChange={(checked) => {
            setAcceptedPrivacy(checked);
            setValidationMessage("");
          }}
        />

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-sm font-bold text-foreground">선택 마케팅 수신 동의</p>
          <div className="space-y-3">
            <ConsentOption
              checked={acceptedEmailAdvertising}
              disabled={!optionalDocuments.emailAdvertisingPath}
              href={optionalDocuments.emailAdvertisingPath ?? "/legal#marketing-email"}
              label="[선택] 이메일 광고성 정보 수신 동의"
              name="emailAdvertising"
              onChange={setAcceptedEmailAdvertising}
            />
            <ConsentOption
              checked={acceptedSmsAdvertising}
              disabled={!optionalDocuments.smsAdvertisingPath}
              href={optionalDocuments.smsAdvertisingPath ?? "/legal#marketing-sms"}
              label="[선택] SMS 광고성 정보 수신 동의"
              name="smsAdvertising"
              onChange={setAcceptedSmsAdvertising}
            />
          </div>
          {!optionalDocuments.emailAdvertisingPath || !optionalDocuments.smsAdvertisingPath ? (
            <p className="mt-3 rounded-lg border border-warning/25 bg-warning-soft px-3 py-2 text-xs leading-5 text-warning">
              LEGAL DOCUMENT MISSING · Published 선택동의 문서가 준비된 항목만 선택할 수 있습니다.
            </p>
          ) : null}
        </div>
      </fieldset>

      <Button className="w-full" disabled={!canSubmit} size="lg" type="submit">
        {isPending ? "동의 기록 중..." : "동의하고 시작하기"}
      </Button>

      <p
        aria-live="polite"
        className={`min-h-6 text-sm leading-6 ${validationMessage ? "text-error" : "text-text-secondary"}`}
        id="required-consent-error"
      >
        {validationMessage || state.message}
      </p>
    </form>
  );
}

function getProviderLabel(provider: SignupProvider) {
  return provider === "email" ? "이메일" : socialProviderConfig[provider].label;
}

type ConsentOptionProps = {
  checked: boolean;
  disabled?: boolean;
  href: string;
  label: string;
  name: string;
  onChange: (checked: boolean) => void;
};

function ConsentOption({
  checked,
  disabled = false,
  href,
  label,
  name,
  onChange,
}: ConsentOptionProps) {
  return (
    <div className="flex min-h-11 items-start justify-between gap-3 text-sm leading-6">
      <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-3 text-text-secondary has-disabled:cursor-not-allowed has-disabled:opacity-60">
        <input
          checked={checked}
          className="size-5 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          disabled={disabled}
          name={name}
          onChange={(event) => onChange(event.target.checked)}
          type="checkbox"
        />
        <span className="min-w-0 break-keep">{label}</span>
      </label>
      <Link className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2 font-semibold text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" href={href}>
        보기
      </Link>
    </div>
  );
}
