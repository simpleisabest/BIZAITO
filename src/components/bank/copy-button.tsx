"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * 순수 텍스트 복사 버튼.
 *
 * - 클립보드 API가 막힌 브라우저(구형 사파리·http)에서는 textarea 선택 복사로 대체한다.
 * - 복사되는 값은 화면에 보이는 글자 그대로다. 마크다운 기호를 붙이지 않는다.
 */
function legacyCopy(text: string): boolean {
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  text,
  label = "복사",
  copiedLabel = "복사됨",
  className = "",
  ariaLabel,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = useCallback(async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = legacyCopy(text);
    setState(ok ? "done" : "failed");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  }, [text]);

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={ariaLabel ?? label}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315dff] focus-visible:ring-offset-2 ${
        state === "done"
          ? "bg-[#15803d] text-white"
          : state === "failed"
            ? "bg-[#b45309] text-white"
            : "bg-[#123a8c] text-white hover:bg-[#0e2f73]"
      } ${className}`}
    >
      {state === "done" ? copiedLabel : state === "failed" ? "직접 선택해 주세요" : label}
    </button>
  );
}
