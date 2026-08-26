"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui";
import { beginSignup, getStoredConsentState } from "@/lib/auth/consent-store";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/client";

const inputClassName =
  "mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-surface px-4 py-3 text-base text-foreground shadow-sm outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-soft";

export function EmailLoginForm({ nextPath = "/" }: { nextPath?: string }) {
  const router = useRouter();
  const submitLock = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || submitLock.current) {
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (error) {
        setErrorMessage(getSafeLoginError(error));
        return;
      }

      const { error: beginError } = await beginSignup(supabase, "email");
      const consentState = await getStoredConsentState(supabase);

      if (beginError || consentState.error || !consentState.data?.configurationReady) {
        await supabase.auth.signOut({ scope: "local" });
        setErrorMessage("필수동의 상태를 확인할 수 없어 로그인하지 않았습니다.");
        return;
      }

      const safeNextPath = getSafeNextPath(nextPath);
      const state = consentState.data;

      if (
        state.accountStatus === "active" &&
        state.requiredConsentCurrent &&
        !state.reconsentRequired
      ) {
        router.push(safeNextPath);
      } else {
        router.push(
          `/signup/consent?provider=email&next=${encodeURIComponent(safeNextPath)}`,
        );
      }
    } catch {
      setErrorMessage("로그인하지 못했습니다. 네트워크 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="login-email" className="text-sm font-semibold text-foreground">
          이메일
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClassName}
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="login-password" className="text-sm font-semibold text-foreground">
            비밀번호
          </label>
          <span className="text-xs font-medium text-text-muted">비밀번호 재설정 준비 중</span>
        </div>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="비밀번호를 입력하세요"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClassName}
        />
      </div>

      <Button disabled={isSubmitting} type="submit" size="lg" className="w-full">
        {isSubmitting ? "로그인 처리 중..." : "로그인"}
      </Button>

      <p aria-live="polite" className="min-h-6 text-sm leading-6 text-error">
        {errorMessage}
      </p>
    </form>
  );
}

function getSafeLoginError(error: { code?: string; status?: number }) {
  if (error.status === 429) {
    return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
  }

  if (error.code === "email_not_confirmed") {
    return "이메일 확인이 필요합니다. 받은 편지함의 확인 링크를 확인해 주세요.";
  }

  return "이메일 또는 비밀번호를 확인해 주세요.";
}
