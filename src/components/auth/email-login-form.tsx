"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui";
import { prepareAuthenticatedMember } from "@/lib/auth/consent-store";
import { getConsentGatePath } from "@/lib/auth/post-auth-redirect";
import { getSafeNextPath } from "@/lib/auth/safe-redirect";
import { createClient } from "@/lib/supabase/client";

const inputClassName =
  "mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-surface px-4 py-3 text-base text-foreground shadow-sm outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-soft";

export function EmailLoginForm({ nextPath = "/" }: { nextPath?: string }) {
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
      const { data: loginData, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (error) {
        setErrorMessage(getSafeLoginError(error));
        return;
      }

      const session = loginData.session ?? (await supabase.auth.getSession()).data.session;
      if (!session) {
        setErrorMessage("로그인하지 못했습니다. 세션을 확인한 뒤 다시 시도해 주세요.");
        return;
      }

      const decision = await prepareAuthenticatedMember(supabase, "email");
      if (decision.status === "configuration_error") {
        await supabase.auth.signOut({ scope: "local" });
        setErrorMessage("필수동의 상태를 확인할 수 없어 로그인하지 않았습니다.");
        return;
      }
      if (decision.status === "restricted") {
        await supabase.auth.signOut({ scope: "local" });
        setErrorMessage("현재 계정 상태에서는 로그인할 수 없습니다.");
        return;
      }

      const safeNextPath = getSafeNextPath(nextPath);
      window.location.assign(
        decision.status === "active"
          ? safeNextPath
          : getConsentGatePath("email", safeNextPath),
      );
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
        <label htmlFor="login-password" className="text-sm font-semibold text-foreground">
          비밀번호
        </label>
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

      <nav
        aria-label="계정 찾기"
        className="flex min-h-10 items-center justify-center gap-3 border-t border-border pt-4 text-sm"
      >
        <Link className="inline-flex min-h-11 items-center font-semibold text-text-secondary hover:text-primary" href="/auth/find-id">
          아이디 찾기
        </Link>
        <span aria-hidden="true" className="text-border-strong">|</span>
        <Link
          className="inline-flex min-h-11 items-center font-semibold text-text-secondary hover:text-primary"
          href="/auth/forgot-password"
        >
          비밀번호 찾기
        </Link>
      </nav>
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
