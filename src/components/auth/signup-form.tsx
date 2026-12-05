"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui";
import { ConsentSection, type SignupConsentValues } from "@/components/auth/consent-section";
import { prepareAuthenticatedMember } from "@/lib/auth/consent-store";
import { getConsentGatePath } from "@/lib/auth/post-auth-redirect";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { setPixelConsent, trackPixel } from "@/lib/pixel/client";
import { createClient } from "@/lib/supabase/client";

const inputClassName =
  "mt-2 min-h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-4 py-2.5 text-sm font-normal text-foreground shadow-sm outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-soft";

type SignupFormProps = {
  nextPath?: string;
};

export function SignupForm({ nextPath = "/" }: SignupFormProps) {
  const router = useRouter();
  const submitLock = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [signupErrorCode, setSignupErrorCode] = useState<string | undefined>();
  const [consent, setConsent] = useState<SignupConsentValues>({
    requiredAccepted: false,
    emailAdvertisingAccepted: false,
    smsAdvertisingAccepted: false,
  });

  const normalizedEmail = email.trim();
  const hasEmail = normalizedEmail.length > 0;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const isLongEnough = password.length >= 8;
  const hasConfirmation = passwordConfirmation.length > 0;
  const passwordsMatch = hasConfirmation && password === passwordConfirmation;
  const canContinue =
    isEmailValid && isLongEnough && passwordsMatch && consent.requiredAccepted && !isSubmitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canContinue || submitLock.current) {
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    setIsError(false);
    setStatusMessage("");
    setSignupErrorCode(undefined);

    try {
      // 선택 마케팅 동의는 재방문 알림·자사 리타게팅의 법적 근거다.
      // 동의가 없으면 픽셀은 익명 집계만 남기고 재방문 대상에서 제외한다(Fail-Closed).
      const marketingAccepted = consent.emailAdvertisingAccepted || consent.smsAdvertisingAccepted;
      await setPixelConsent(
        marketingAccepted ? { analytics: true, advertising: true, marketing: true } : {},
      );

      const supabase = createClient();
      const safeNextPath = getSafeNextPath(nextPath);
      const confirmUrl = new URL("/auth/confirm", window.location.origin);
      confirmUrl.searchParams.set("next", safeNextPath);
      if (consent.requiredAccepted) confirmUrl.searchParams.set("requiredAccepted", "1");
      if (consent.emailAdvertisingAccepted) confirmUrl.searchParams.set("emailAdvertising", "1");
      if (consent.smsAdvertisingAccepted) confirmUrl.searchParams.set("smsAdvertising", "1");
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: { emailRedirectTo: confirmUrl.toString() },
      });

      if (error) {
        setIsError(true);
        setSignupErrorCode(error.code);
        setStatusMessage(getSafeSignupError(error));
        setIsSubmitting(false);
        return;
      }

      // Supabase may mask an existing email as a successful signup response
      // with an empty identities array. Stop before login/consent in that case.
      const existingAccount = Boolean(data.user && data.user.identities?.length === 0);
      if (existingAccount) {
        setIsError(true);
        setSignupErrorCode("user_already_exists");
        setStatusMessage("이미 가입된 이메일입니다. 로그인해 주세요.");
        return;
      }

      let sessionCreated = Boolean(data.session);

      if (!sessionCreated && data.user) {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (!loginError && loginData.session) {
          sessionCreated = true;
        }
      }

      if (sessionCreated) {
        const decision = await prepareAuthenticatedMember(supabase, "email");
        if (decision.status === "configuration_error") {
          await supabase.auth.signOut({ scope: "local" });
          setIsError(true);
          setStatusMessage("필수동의 상태를 확인할 수 없어 회원가입을 완료하지 않았습니다.");
          return;
        }
        if (decision.status === "restricted") {
          await supabase.auth.signOut({ scope: "local" });
          setIsError(true);
          setStatusMessage("현재 계정 상태에서는 회원가입을 완료할 수 없습니다.");
          return;
        }

        void trackPixel("signup_complete", { provider: "email", step: decision.status });

        router.push(
          decision.status === "active"
            ? safeNextPath
            : getConsentGatePath("email", safeNextPath, consent),
        );
        return;
      }

      void trackPixel("lead", { provider: "email", step: "email_verification_sent" });
      setStatusMessage(
        "입력한 이메일로 확인 링크를 보냈습니다. 이메일 확인 후 필수동의를 완료해 주세요.",
      );
    } catch {
      setIsError(true);
      setSignupErrorCode(undefined);
      setStatusMessage("회원가입을 시작하지 못했습니다. 네트워크 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form className="signup-form space-y-4" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="signup-email" className="text-sm font-semibold text-foreground">
          이메일
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby="signup-email-help"
          aria-invalid={hasEmail && !isEmailValid}
          className={inputClassName}
        />
        <p
          aria-live="polite"
          className={`mt-1.5 text-xs leading-5 ${hasEmail && !isEmailValid ? "text-error" : "text-text-muted"}`}
          id="signup-email-help"
        >
          {hasEmail && !isEmailValid
            ? "올바른 이메일 주소를 입력해 주세요."
            : "가입과 이메일 확인에 사용할 주소를 입력해 주세요."}
        </p>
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
            className="min-h-10 rounded-[var(--radius-button)] px-2 text-sm font-semibold text-primary hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
          className={`mt-1.5 text-xs leading-5 ${password.length > 0 && !isLongEnough ? "text-error" : "text-text-muted"}`}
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
          className={`mt-1.5 text-xs leading-5 ${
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

      <p className="hidden">
        이메일 확인 후 BIZAITO 필수약관 동의 단계로 이동합니다.
      </p>

      <ConsentSection onChange={setConsent} />

      <Button type="submit" size="lg" className="w-full" disabled={!canContinue}>
        {isSubmitting ? "회원가입 처리 중..." : "회원가입"}
      </Button>

      <p
        aria-live="polite"
          className={`min-h-5 text-center text-xs leading-5 ${isError ? "text-error" : "text-success"}`}
      >
        {statusMessage && <span className="block whitespace-pre-line">{statusMessage}</span>}
        {signupErrorCode === "user_already_exists" ? (
          <Link
            className="mt-2 inline-flex min-h-10 items-center rounded-[var(--radius-button)] px-3 font-semibold text-primary hover:bg-primary-soft"
            href="/login"
          >
            로그인
          </Link>
        ) : null}
      </p>
    </form>
  );
}

function getSafeSignupError(error: { code?: string; message: string; status?: number }) {
  if (error.code === "user_already_exists") {
    return "이미 가입된 이메일입니다. 로그인해 주세요.";
  }

  if (error.status === 429) {
    return "요청이 많아 처리하지 못했습니다.\n다시 시도해 주세요.";
  }

  if (error.code === "weak_password") {
    return "비밀번호가 보안 요구사항을 충족하지 않습니다. 더 안전한 비밀번호를 사용해 주세요.";
  }

  if (error.code === "email_address_invalid") {
    return "올바른 이메일 주소를 입력해 주세요.";
  }

  if (error.code === "signup_disabled") {
    return "현재 이메일 회원가입을 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.";
  }

  return "회원가입을 완료하지 못했습니다. 입력 내용을 확인하거나 잠시 후 다시 시도해 주세요.";
}
