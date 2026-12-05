"use client";

import { useEffect, useRef, useState } from "react";

import { ChatShell } from "@/components/chat/chat-shell";
import {
  LivingAiCharacter,
  type AiCharacterExpression,
} from "@/components/chat/living-ai-character";
import { MemberOnlyChatModal } from "@/components/chat/member-only-chat-modal";
import { dispatchProductEvent } from "@/lib/analytics/client-events";

type ChatbotLauncherProps = {
  isMember: boolean;
};

export function ChatbotLauncher({ isMember }: ChatbotLauncherProps) {
  const [open, setOpen] = useState(false);
  const [expression, setExpression] = useState<AiCharacterExpression>("idle");
  const trackedView = useRef(false);
  const reactionTimer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    if (!trackedView.current) {
      trackedView.current = true;
      dispatchProductEvent("chatbot_view", { member: isMember });
    }
  }, [isMember]);

  useEffect(() => () => {
    if (reactionTimer.current) {
      clearTimeout(reactionTimer.current);
    }
  }, []);

  useEffect(() => {
    function handleExternalOpen() {
      handleOpen();
    }

    window.addEventListener("bizaito:open-chatbot", handleExternalOpen);
    return () => window.removeEventListener("bizaito:open-chatbot", handleExternalOpen);
  });

  function handleOpen() {
    dispatchProductEvent("chatbot_click", { member: isMember });
    if (isMember) {
      dispatchProductEvent("chatbot_first_use", { status: "shell_only" });
    }
    setExpression("celebrate");
    if (reactionTimer.current) {
      clearTimeout(reactionTimer.current);
    }
    const reactionDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 240;
    reactionTimer.current = setTimeout(() => {
      setExpression(isMember ? "smile" : "idle");
      setOpen(true);
    }, reactionDelay);
  }

  return (
    <>
      <button
        aria-label="BIZAITO AI 챗봇 열기"
        className="chatbot-launcher interactive-button group fixed z-30 flex size-15 items-center justify-center rounded-2xl border border-white/60 bg-brand-gradient text-white shadow-[0_12px_30px_rgba(37,99,235,0.28)] sm:size-16"
        onClick={handleOpen}
        type="button"
      >
        <LivingAiCharacter expression={expression} />
      </button>

      {isMember ? (
        <ChatShell onClose={() => setOpen(false)} open={open} />
      ) : (
        <MemberOnlyChatModal onClose={() => setOpen(false)} open={open} />
      )}
    </>
  );
}
