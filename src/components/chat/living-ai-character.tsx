"use client";

import { useEffect, useState } from "react";

export type AiCharacterExpression =
  | "idle"
  | "blink"
  | "smile"
  | "celebrate"
  | "thinking"
  | "notice";

type LivingAiCharacterProps = {
  expression?: AiCharacterExpression;
};

function randomDelay(minimum: number, maximum: number) {
  return Math.round(minimum + Math.random() * (maximum - minimum));
}

export function LivingAiCharacter({ expression = "idle" }: LivingAiCharacterProps) {
  const [idleExpression, setIdleExpression] = useState<AiCharacterExpression>("idle");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reducedMotion.matches) {
      return;
    }

    let blinkTimer: ReturnType<typeof setTimeout>;
    let smileTimer: ReturnType<typeof setTimeout>;
    let blinkResetTimer: ReturnType<typeof setTimeout>;
    let smileResetTimer: ReturnType<typeof setTimeout>;
    let active = true;

    const scheduleBlink = () => {
      blinkTimer = setTimeout(() => {
        if (!active || document.hidden) {
          scheduleBlink();
          return;
        }

        setIdleExpression("blink");
        blinkResetTimer = setTimeout(() => setIdleExpression("idle"), 180);
        scheduleBlink();
      }, randomDelay(8_000, 15_000));
    };

    const scheduleSmile = () => {
      smileTimer = setTimeout(() => {
        if (!active || document.hidden) {
          scheduleSmile();
          return;
        }

        setIdleExpression("smile");
        smileResetTimer = setTimeout(() => setIdleExpression("idle"), 1_100);
        scheduleSmile();
      }, randomDelay(20_000, 40_000));
    };

    scheduleBlink();
    scheduleSmile();

    return () => {
      active = false;
      clearTimeout(blinkTimer);
      clearTimeout(smileTimer);
      clearTimeout(blinkResetTimer);
      clearTimeout(smileResetTimer);
    };
  }, []);

  const currentExpression = expression === "idle" ? idleExpression : expression;

  return (
    <span
      aria-hidden="true"
      className="living-ai-character relative flex size-10 items-center justify-center rounded-xl bg-white/95 shadow-inner"
      data-expression={currentExpression}
    >
      <svg className="size-8 overflow-visible" viewBox="0 0 40 40" fill="none">
        <rect x="5" y="8" width="30" height="25" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
        <g className="living-ai-character__eyes">
          <circle cx="15" cy="20" r="2" fill="#6D4AFF" />
          <circle cx="25" cy="20" r="2" fill="#F97316" />
        </g>
        <path className="living-ai-character__mouth living-ai-character__mouth--calm" d="M15 26c3 2.5 7 2.5 10 0" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <path className="living-ai-character__mouth living-ai-character__mouth--smile" d="M14 25c2.8 5 9.2 5 12 0" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 8V4m-3 0h6" stroke="#6D4AFF" strokeWidth="2" strokeLinecap="round" />
        <circle className="living-ai-character__signal" cx="30.5" cy="11.5" r="2.5" fill="#F97316" />
      </svg>
    </span>
  );
}
