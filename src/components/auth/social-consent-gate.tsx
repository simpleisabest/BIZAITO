"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import type { SocialSignupProvider } from "@/lib/auth/consent-flow";
import { Button } from "@/components/ui";

type SocialConsentGateProps = {
  provider?: SocialSignupProvider;
};

const providerLabels: Record<SocialSignupProvider, string> = {
  google: "Google",
  kakao: "Kakao",
  naver: "Naver",
  apple: "Apple",
};

export function SocialConsentGate({ provider }: SocialConsentGateProps) {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const canContinue = acceptedTerms && acceptedPrivacy;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canContinue) {
      return;
    }

    setStatusMessage(
      "필수동의가 확인되었습니다. 실제 가입 완료는 OAuth 인증 세션과 문서 Version을 서버에서 검증한 뒤 처리됩니다.",
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {provider ? (
        <p className="rounded-lg bg-primary-soft px-4 py-3 text-sm text-primary">
          선택한 Provider는 {providerLabels[provider]}입니다. 실제 OAuth 인증 세션은 가입 완료 전에 서버에서 검증합니다.
        </p>
      ) : (
        <p className="rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning">
          OAuth 인증 세션이 없습니다. 이 화면에서는 가입이 완료되지 않습니다.
        </p>
      )}

      <fieldset className="space-y-4">
        <legend className="text-sm font-bold text-foreground">필수 약관 동의</legend>
        <RequiredConsent
          checked={acceptedTerms}
          href="/legal#terms"
          label="[필수] BIZAITO(비자이토) 이용약관 동의"
          name="requiredTerms"
          onChange={setAcceptedTerms}
        />
        <RequiredConsent
          checked={acceptedPrivacy}
          href="/legal#privacy-consent"
          label="[필수] 개인정보 관련 필수 고지/동의 확인"
          name="requiredPrivacy"
          onChange={setAcceptedPrivacy}
        />
      </fieldset>

      <Button className="w-full" disabled={!canContinue || !provider} size="lg" type="submit">
        동의하고 시작하기
      </Button>

      <p aria-live="polite" className="text-sm leading-6 text-text-secondary">
        {statusMessage}
      </p>
    </form>
  );
}

type RequiredConsentProps = {
  checked: boolean;
  href: string;
  label: string;
  name: string;
  onChange: (checked: boolean) => void;
};

function RequiredConsent({ checked, href, label, name, onChange }: RequiredConsentProps) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm leading-6">
      <label className="flex cursor-pointer items-start gap-3 text-text-secondary">
        <input
          checked={checked}
          className="mt-1 size-4 shrink-0 accent-primary"
          name={name}
          onChange={(event) => onChange(event.target.checked)}
          required
          type="checkbox"
        />
        <span>{label}</span>
      </label>
      <Link className="shrink-0 font-semibold text-primary hover:text-primary-hover" href={href}>
        보기
      </Link>
    </div>
  );
}
