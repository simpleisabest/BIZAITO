"use client";

import { useActionState, useState } from "react";

import {
  requestRecoveryEmail,
  type RecoveryEmailState,
  verifyRecoveryEmail,
} from "@/app/my/settings/recovery-actions";
import { Button } from "@/components/ui";

const initialState: RecoveryEmailState = { message: "", status: "idle" };

export function RecoveryEmailPanel({
  maskedEmail,
  verified,
}: {
  maskedEmail: string | null;
  verified: boolean;
}) {
  const [editing, setEditing] = useState(!verified);
  const [dismissed, setDismissed] = useState(false);
  const [requestState, requestAction, requestPending] = useActionState(
    requestRecoveryEmail,
    initialState,
  );
  const [verifyState, verifyAction, verifyPending] = useActionState(
    verifyRecoveryEmail,
    initialState,
  );
  const challengeId = requestState.status === "sent" ? requestState.challengeId : undefined;

  if (verifyState.status === "verified") {
    return <StatusMessage message={verifyState.message} tone="success" />;
  }

  if (!verified && dismissed) {
    return (
      <div className="mt-4 flex flex-col gap-3 rounded-xl bg-surface-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-text-secondary">가입 완료에는 영향이 없습니다. 언제든 다시 등록할 수 있습니다.</p>
        <Button onClick={() => setDismissed(false)} type="button" variant="secondary">
          복구 이메일 등록
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      {verified && !editing ? (
        <div className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-foreground">복구 이메일</p>
            <p className="mt-1 text-sm text-text-secondary">{maskedEmail}</p>
            <span className="mt-2 inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-success">
              인증 완료
            </span>
          </div>
          <Button onClick={() => setEditing(true)} type="button" variant="secondary">
            변경
          </Button>
        </div>
      ) : challengeId ? (
        <form action={verifyAction} className="space-y-3 rounded-xl border border-border p-4">
          <input name="challengeId" type="hidden" value={challengeId} />
          <label className="block text-sm font-bold text-foreground" htmlFor="recovery-code">
            이메일 인증코드
            <input
              autoComplete="one-time-code"
              className="mt-2 min-h-12 w-full rounded-lg border border-border-strong px-4 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
              id="recovery-code"
              inputMode="numeric"
              maxLength={6}
              name="verificationCode"
              pattern="[0-9]{6}"
              required
            />
          </label>
          <Button className="w-full sm:w-auto" disabled={verifyPending} type="submit">
            {verifyPending ? "인증 확인 중..." : "복구 이메일 인증"}
          </Button>
          <StatusMessage message={verifyState.message || requestState.message} tone={verifyState.status === "error" ? "error" : "neutral"} />
        </form>
      ) : (
        <form action={requestAction} className="space-y-3 rounded-xl border border-border p-4">
          <p className="text-sm leading-6 text-text-secondary">
            복구 이메일을 등록하면 로그인 이메일을 잊어버리거나 계정 복구가 필요할 때 안전하게 계정을 찾을 수 있습니다.
          </p>
          <label className="block text-sm font-bold text-foreground" htmlFor="settings-recovery-email">
            복구 이메일
            <input
              autoComplete="email"
              className="mt-2 min-h-12 w-full rounded-lg border border-border-strong px-4 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
              id="settings-recovery-email"
              inputMode="email"
              name="recoveryEmail"
              placeholder="backup@example.com"
              required
              type="email"
            />
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button disabled={requestPending} type="submit">
              {requestPending ? "인증 메일 발송 중..." : "복구 이메일 등록"}
            </Button>
            <Button onClick={() => setDismissed(true)} type="button" variant="secondary">
              나중에
            </Button>
          </div>
          <StatusMessage message={requestState.message} tone={requestState.status === "error" ? "error" : "neutral"} />
        </form>
      )}
    </div>
  );
}

function StatusMessage({ message, tone }: { message: string; tone: "error" | "neutral" | "success" }) {
  const color = tone === "error" ? "text-error" : tone === "success" ? "text-success" : "text-text-secondary";
  return <p aria-live="polite" className={`min-h-6 text-sm leading-6 ${color}`}>{message}</p>;
}
