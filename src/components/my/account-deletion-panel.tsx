"use client";

import { useActionState, useState } from "react";

import {
  deleteOwnAccount,
  type DeleteAccountState,
} from "@/app/my/settings/actions";
import { PaperDialog } from "@/components/ui";

const initialState: DeleteAccountState = { message: "" };

export function AccountDeletionPanel() {
  const [showFinalStep, setShowFinalStep] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [state, formAction, isPending] = useActionState(
    deleteOwnAccount,
    initialState,
  );

  return (
    <>
      <button
        className="interactive-button mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-error px-5 font-bold text-error hover:bg-error-soft sm:w-auto"
        onClick={() => setShowFinalStep(true)}
        type="button"
      >
        회원탈퇴 진행
      </button>
      <PaperDialog
        aria-describedby="delete-account-description"
        aria-labelledby="delete-account-title"
        mobileSheet
        motion="urgent"
        onRequestClose={() => !isPending && setShowFinalStep(false)}
        open={showFinalStep}
        size="small"
      >
      <form action={formAction} className="space-y-4 p-5 sm:p-6">
      <div className="rounded-xl border border-error/30 bg-error-soft p-4">
        <p className="font-bold text-error" id="delete-account-title">최종 확인</p>
        <p className="mt-2 text-sm leading-6 text-text-secondary" id="delete-account-description">
          Local E2E 환경에서는 Auth 계정과 현재 CASCADE 연결 데이터가 삭제됩니다.
          이 작업은 로그아웃과 다르며 되돌릴 수 없습니다.
        </p>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-foreground">
        <input
          checked={confirmed}
          className="size-5 shrink-0 accent-error"
          name="confirmation"
          onChange={(event) => setConfirmed(event.target.checked)}
          type="checkbox"
          value="DELETE_MY_ACCOUNT"
        />
        정말 탈퇴합니다
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          className="interactive-button inline-flex min-h-12 items-center justify-center rounded-xl bg-error px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!confirmed || isPending}
          type="submit"
        >
          {isPending ? "회원탈퇴 처리 중..." : "회원탈퇴 확정"}
        </button>
        <button
          className="interactive-button inline-flex min-h-12 items-center justify-center rounded-xl border border-border-strong bg-white px-5 font-bold text-foreground"
          disabled={isPending}
          onClick={() => {
            setConfirmed(false);
            setShowFinalStep(false);
          }}
          type="button"
        >
          취소
        </button>
      </div>
      <p aria-live="polite" className="min-h-6 text-sm leading-6 text-error">
        {state.message}
      </p>
    </form>
      </PaperDialog>
    </>
  );
}
