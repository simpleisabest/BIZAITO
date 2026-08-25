"use client";

import { useEffect, useRef } from "react";

type ChatShellProps = {
  onClose: () => void;
  open: boolean;
};

export function ChatShell({ onClose, open }: ChatShellProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      aria-labelledby="chat-shell-title"
      className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border border-primary/15 bg-surface p-0 text-foreground shadow-lg backdrop:bg-slate-950/45"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      ref={dialogRef}
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-primary">AI BUSINESS COPILOT</p>
            <h2 id="chat-shell-title" className="mt-2 text-xl font-bold">BIZAITO AI</h2>
          </div>
          <button aria-label="AI 챗봇 닫기" autoFocus className="interactive-button flex size-10 items-center justify-center rounded-full border border-border" onClick={onClose} type="button">×</button>
        </div>
        <p className="mt-5 rounded-xl bg-primary-soft p-4 text-sm leading-6 text-text-secondary">
          AI Business Copilot 연결을 준비하고 있습니다. 현재는 실제 대화나 AI 답변을 제공하지 않습니다.
        </p>
      </div>
    </dialog>
  );
}
