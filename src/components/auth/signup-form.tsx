"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui";

const inputClassName =
  "mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-surface px-4 py-3 text-base text-foreground shadow-sm outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-soft";

export function SignupForm() {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [emailMarketing, setEmailMarketing] = useState(false);
  const [smsMarketing, setSmsMarketing] = useState(false);

  const isLongEnough = password.length >= 8;
  const hasConfirmation = passwordConfirmation.length > 0;
  const passwordsMatch = hasConfirmation && password === passwordConfirmation;
  const allConsentsAccepted =
    acceptedTerms && acceptedPrivacy && emailMarketing && smsMarketing;
  const canContinue = isLongEnough && passwordsMatch && acceptedTerms && acceptedPrivacy;

  function setAllConsents(checked: boolean) {
    setAcceptedTerms(checked);
    setAcceptedPrivacy(checked);
    setEmailMarketing(checked);
    setSmsMarketing(checked);
  }

  return (
    <form className="space-y-5">
      <div>
        <label htmlFor="signup-email" className="text-sm font-semibold text-foreground">
          이메일
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
          className={inputClassName}
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="signup-password" className="text-sm font-semibold text-foreground">
            비밀번호
          </label>
          <button
            type="button"
            aria-controls="signup-password signup-password-confirmation"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((current) => !current)}
            className="text-sm font-semibold text-primary hover:text-primary-hover"
          >
            {showPassword ? "숨기기" : "표시"}
          </button>
        </div>
        <input
          id="signup-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          minLength={8}
          aria-describedby="signup-password-help"
          aria-invalid={password.length > 0 && !isLongEnough}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="비밀번호를 입력하세요"
          required
          className={inputClassName}
        />
        <p
          id="signup-password-help"
          aria-live="polite"
          className={`mt-2 text-sm ${password.length > 0 && !isLongEnough ? "text-error" : "text-text-muted"}`}
        >
          {password.length > 0 && !isLongEnough
            ? "비밀번호를 8자 이상 입력해 주세요."
            : "비밀번호는 8자 이상 입력해 주세요."}
        </p>
      </div>

      <div>
        <label
          htmlFor="signup-password-confirmation"
          className="text-sm font-semibold text-foreground"
        >
          비밀번호 확인
        </label>
        <input
          id="signup-password-confirmation"
          name="passwordConfirmation"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          minLength={8}
          aria-describedby="signup-password-confirmation-help"
          aria-invalid={hasConfirmation && !passwordsMatch}
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
          placeholder="비밀번호를 다시 입력하세요"
          required
          className={inputClassName}
        />
        <p
          id="signup-password-confirmation-help"
          aria-live="polite"
          className={`mt-2 text-sm ${
            hasConfirmation
              ? passwordsMatch
                ? "text-success"
                : "text-error"
              : "text-text-muted"
          }`}
        >
          {hasConfirmation
            ? passwordsMatch
              ? "비밀번호가 일치합니다."
              : "비밀번호가 일치하지 않습니다."
            : "입력한 비밀번호를 한 번 더 확인해 주세요."}
        </p>
      </div>

      <fieldset className="rounded-lg border border-border bg-surface-subtle p-4">
        <legend className="px-1 text-sm font-semibold text-foreground">약관 및 동의</legend>
        <label className="flex cursor-pointer items-center gap-3 border-b border-border pb-3 text-sm font-semibold text-foreground">
          <input
            type="checkbox"
            name="allConsents"
            checked={allConsentsAccepted}
            onChange={(event) => setAllConsents(event.target.checked)}
            className="size-4 shrink-0 accent-primary"
          />
          전체 동의
        </label>

        <div className="mt-3 space-y-3">
          <ConsentItem
            checked={acceptedTerms}
            href="/legal#terms"
            label="[필수] BIZAITO(비자이토) 이용약관 동의"
            name="requiredTerms"
            onChange={setAcceptedTerms}
            required
          />
          <ConsentItem
            checked={acceptedPrivacy}
            href="/legal#privacy-consent"
            label="[필수] 개인정보 수집·이용 관련 고지 확인"
            name="requiredPrivacy"
            onChange={setAcceptedPrivacy}
            required
          />
          <div className="border-t border-border pt-3">
            <p className="mb-3 text-xs font-bold tracking-wide text-text-muted">
              선택 광고성 정보 수신
            </p>
            <div className="space-y-3">
              <ConsentItem
                checked={emailMarketing}
                href="/legal#marketing-email"
                label="[선택] 이메일 광고성 정보 수신 동의"
                name="emailMarketing"
                onChange={setEmailMarketing}
              />
              <ConsentItem
                checked={smsMarketing}
                href="/legal#marketing-sms"
                label="[선택] SMS 광고성 정보 수신 동의"
                name="smsMarketing"
                onChange={setSmsMarketing}
              />
            </div>
          </div>
        </div>
      </fieldset>

      <Button type="button" size="lg" className="w-full" disabled={!canContinue}>
        회원가입
      </Button>
    </form>
  );
}

type ConsentItemProps = {
  checked: boolean;
  href: string;
  label: string;
  name: string;
  onChange: (checked: boolean) => void;
  required?: boolean;
};

function ConsentItem({
  checked,
  href,
  label,
  name,
  onChange,
  required = false,
}: ConsentItemProps) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm leading-6">
      <label className="flex cursor-pointer items-start gap-3 text-text-secondary">
        <input
          type="checkbox"
          name={name}
          required={required}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <span>{label}</span>
      </label>
      <Link href={href} className="shrink-0 font-semibold text-primary hover:text-primary-hover">
        보기
      </Link>
    </div>
  );
}
