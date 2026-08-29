"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  updateRecoveredPassword,
  type ResetPasswordState,
} from "@/app/auth/reset-password/actions";
import { Button } from "@/components/ui";

const initialState: ResetPasswordState = { message: "", success: false };

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(updateRecoveredPassword, initialState);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const passwordsMatch = confirmation.length > 0 && password === confirmation;

  if (state.success) {
    return (
      <div className="space-y-5 text-center">
        <p className="rounded-xl bg-success-soft p-4 text-sm font-semibold text-success">
          {state.message}
        </p>
        <Link
          className="interactive-button inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
          href="/login"
        >
          새 비밀번호로 로그인
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <PasswordField
        autoComplete="new-password"
        id="new-password"
        label="새 비밀번호"
        name="password"
        onChange={setPassword}
        value={password}
      />
      <PasswordField
        autoComplete="new-password"
        id="new-password-confirmation"
        label="새 비밀번호 확인"
        name="passwordConfirmation"
        onChange={setConfirmation}
        value={confirmation}
      />
      <p className={`text-xs ${confirmation && !passwordsMatch ? "text-error" : "text-text-muted"}`}>
        {confirmation && !passwordsMatch ? "비밀번호가 일치하지 않습니다." : "8자 이상 입력해 주세요."}
      </p>
      <Button
        className="w-full"
        disabled={isPending || password.length < 8 || !passwordsMatch}
        size="lg"
        type="submit"
      >
        {isPending ? "비밀번호 변경 중..." : "새 비밀번호 저장"}
      </Button>
      <p aria-live="polite" className="min-h-6 text-sm leading-6 text-error">{state.message}</p>
    </form>
  );
}

function PasswordField({
  autoComplete,
  id,
  label,
  name,
  onChange,
  value,
}: {
  autoComplete: string;
  id: string;
  label: string;
  name: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label className="block text-sm font-semibold text-foreground" htmlFor={id}>
      {label}
      <input
        autoComplete={autoComplete}
        className="mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-surface px-4 py-3 text-base text-foreground shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
        id={id}
        minLength={8}
        name={name}
        onChange={(event) => onChange(event.target.value)}
        required
        type="password"
        value={value}
      />
    </label>
  );
}
