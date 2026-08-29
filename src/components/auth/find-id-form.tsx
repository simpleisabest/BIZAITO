"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  requestFindIdCode,
  type FindIdState,
  verifyFindIdCode,
} from "@/app/auth/find-id/actions";
import { Button } from "@/components/ui";

const initialState: FindIdState = { message: "", status: "idle" };

export function FindIdForm() {
  const [requestState, requestAction, requestPending] = useActionState(requestFindIdCode, initialState);
  const [verifyState, verifyAction, verifyPending] = useActionState(verifyFindIdCode, initialState);
  const challengeId = requestState.status === "sent" ? requestState.challengeId : undefined;

  if (verifyState.status === "verified") {
    return (
      <div className="space-y-4 text-center">
        {verifyState.maskedLoginEmail && (
          <div className="rounded-xl bg-primary-soft p-4">
            <p className="text-sm text-text-secondary">가입된 이메일</p>
            <p className="mt-2 break-all text-lg font-bold text-primary">{verifyState.maskedLoginEmail}</p>
          </div>
        )}
        <p className="text-sm leading-6 text-text-secondary">{verifyState.message}</p>
        <Link className="interactive-button inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover" href="/login">
          로그인으로 이동
        </Link>
      </div>
    );
  }

  if (challengeId) {
    return (
      <form action={verifyAction} className="space-y-4">
        <input name="challengeId" type="hidden" value={challengeId} />
        <label className="block text-sm font-semibold text-foreground" htmlFor="find-id-code">
          이메일 인증코드
          <input
            autoComplete="one-time-code"
            className="mt-2 min-h-12 w-full rounded-lg border border-border-strong px-4 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
            id="find-id-code"
            inputMode="numeric"
            maxLength={6}
            name="verificationCode"
            pattern="[0-9]{6}"
            required
          />
        </label>
        <Button className="w-full" disabled={verifyPending} type="submit">
          {verifyPending ? "소유 확인 중..." : "로그인 이메일 확인"}
        </Button>
        <p aria-live="polite" className={`min-h-12 text-sm leading-6 ${verifyState.status === "error" ? "text-error" : "text-text-secondary"}`}>
          {verifyState.message || requestState.message}
        </p>
      </form>
    );
  }

  return (
    <form action={requestAction} className="space-y-4">
      <label className="block text-sm font-semibold text-foreground" htmlFor="find-id-recovery-email">
        등록한 복구 이메일
        <input
          autoComplete="email"
          className="mt-2 min-h-12 w-full rounded-lg border border-border-strong px-4 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
          id="find-id-recovery-email"
          inputMode="email"
          name="recoveryEmail"
          placeholder="backup@example.com"
          required
          type="email"
        />
      </label>
      <Button className="w-full" disabled={requestPending} type="submit">
        {requestPending ? "인증 메일 발송 중..." : "복구 이메일 인증"}
      </Button>
      <p aria-live="polite" className={`min-h-12 text-sm leading-6 ${requestState.status === "error" ? "text-error" : "text-text-secondary"}`}>
        {requestState.message}
      </p>
    </form>
  );
}
