"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

const resultMessage =
  "입력하신 이메일이 가입되어 있다면 비밀번호 재설정 안내 메일을 보내드렸습니다.";

export function ForgotPasswordForm() {
  const requestLock = useRef(false);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestLock.current) return;

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setIsError(true);
      setMessage("올바른 이메일 주소를 입력해 주세요.");
      return;
    }

    requestLock.current = true;
    setIsSubmitting(true);
    setIsError(false);
    setMessage("");

    try {
      const callbackUrl = new URL("/auth/reset-password/callback", window.location.origin);
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: callbackUrl.toString(),
      });

      if (error?.status === 429) {
        setIsError(true);
        setMessage("요청이 많습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }

      setMessage(resultMessage);
    } catch {
      setIsError(true);
      setMessage("네트워크 상태를 확인하고 잠시 후 다시 시도해 주세요.");
    } finally {
      requestLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <label className="text-sm font-semibold text-foreground" htmlFor="recovery-email">
          이메일
        </label>
        <input
          autoComplete="email"
          className="mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-surface px-4 py-3 text-base text-foreground shadow-sm outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-soft"
          id="recovery-email"
          inputMode="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          required
          type="email"
          value={email}
        />
      </div>
      <Button className="w-full" disabled={isSubmitting} size="lg" type="submit">
        {isSubmitting ? "안내 메일 요청 중..." : "비밀번호 재설정 메일 받기"}
      </Button>
      <p
        aria-live="polite"
        className={`min-h-12 rounded-xl px-3 py-2 text-sm leading-6 ${
          isError ? "bg-error-soft text-error" : message ? "bg-success-soft text-success" : ""
        }`}
      >
        {message}
      </p>
      <Link
        className="inline-flex min-h-10 w-full items-center justify-center text-sm font-semibold text-primary"
        href="/login"
      >
        로그인으로 돌아가기
      </Link>
    </form>
  );
}
