"use client";

/**
 * 돌피니 단체방으로 1탭 공유 — 이 화면 주소를 공유 창으로 넘기거나(스마트폰) 복사한다.
 * 돌피니 단체방 대화창에 붙여 넣으면 모임원 모두가 링크 하나로 확인한다.
 */
import { useEffect, useRef, useState } from "react";

import { copyText } from "./clipboard";

type Props = {
  readonly label?: string;
};

export function ShareLinkButton({ label = "정산 현황 1탭 공유" }: Props) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function share() {
    const url = window.location.href;
    const title = "최고예요 총무님";
    const text = "우리 모임 회비 납부 현황과 영수증 정산 결과는 여기서 확인하세요.";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    const ok = await copyText(`${text}\n${url}`);
    setState(ok ? "done" : "fail");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2600);
  }

  return (
    <>
      <button className="cm-btn cm-btn--ghost" onClick={() => void share()} type="button">
        {state === "done" ? "링크를 복사했습니다" : state === "fail" ? "복사에 실패했습니다" : label}
      </button>
      <span aria-live="polite" className="cm-sr">
        {state === "done"
          ? "이 화면 링크를 복사했습니다. 돌피니 단체방 대화창에 붙여 넣어 공유하세요."
          : state === "fail"
            ? "링크를 복사하지 못했습니다. 주소창의 주소를 직접 복사해 주세요."
            : ""}
      </span>
    </>
  );
}
