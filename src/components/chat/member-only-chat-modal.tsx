"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { dispatchProductEvent } from "@/lib/analytics/client-events";

type MemberOnlyChatModalProps = {
  onClose: () => void;
  open: boolean;
};

export function MemberOnlyChatModal({ onClose, open }: MemberOnlyChatModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
      dispatchProductEvent("signup_modal_view", { source: "chatbot" });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      aria-labelledby="member-chat-title"
      aria-describedby="member-chat-description"
      className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border border-primary/15 bg-surface p-0 text-foreground shadow-lg backdrop:bg-slate-950/45"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      ref={dialogRef}
    >
      <div className="relative overflow-hidden p-6 sm:p-7">
        <div aria-hidden="true" className="absolute -right-12 -top-12 size-32 rounded-full bg-secondary/10 blur-3xl" />
        <button
          aria-label="회원전용 안내 닫기"
          autoFocus
          className="interactive-button absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-border bg-white text-lg text-text-secondary hover:text-foreground"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
        <div className="relative pr-8">
          <p className="text-xs font-bold tracking-[0.16em] text-primary">BIZAITO AI</p>
          <h2 id="member-chat-title" className="mt-2 text-xl font-bold sm:text-2xl">
            BIZAITO AI는 회원전용 서비스입니다.
          </h2>
          <p id="member-chat-description" className="mt-4 text-sm leading-7 text-text-secondary sm:text-base">
            회원가입 후 BIZAITO AI와 대화하고 AI 도구, 전문가, 교육, 프로젝트,
            MARKET 정보를 더 편리하게 찾아보세요.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              className="interactive-button flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 font-bold text-white hover:bg-primary-hover"
              href="/signup"
              onClick={() => dispatchProductEvent("signup_click", { source: "chatbot" })}
            >
              3초 회원가입
            </Link>
            <Link
              className="interactive-button flex min-h-12 items-center justify-center rounded-lg border border-border-strong bg-white px-5 font-bold text-foreground hover:bg-primary-soft"
              href="/login"
            >
              로그인
            </Link>
          </div>
          <p className="mt-4 text-center text-xs text-text-muted">회원가입은 무료입니다.</p>
        </div>
      </div>
    </dialog>
  );
}
