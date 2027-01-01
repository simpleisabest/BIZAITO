"use client";

/**
 * 머리말 [공유] 단추 — 지금 보고 있는 화면 주소를 그대로 나눈다.
 *  · 스마트폰(navigator.share): 시스템 공유창이 바로 뜬다.
 *  · PC: 주소를 복사하고 “복사됨”으로 알려 준다.
 */
import { useEffect, useRef, useState } from "react";

import { copyText } from "./clipboard";

function ShareIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 24 24"
    >
      <path d="M8.1 10.9l7.8-4.2" />
      <path d="M8.1 13.1l7.8 4.2" />
      <circle cx="5.4" cy="12" fill="currentColor" r="2.7" stroke="none" />
      <circle cx="18.2" cy="5.6" fill="currentColor" r="2.7" stroke="none" />
      <circle cx="18.2" cy="18.4" fill="currentColor" r="2.7" stroke="none" />
    </svg>
  );
}

export function ChongmunimShareButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleShare() {
    const url = window.location.href;
    const title = document.title || "최고예요 총무님";
    const text = "최고예요 총무님 — 영수증 찍기만 하면 장부·정산이 끝납니다";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // 그 밖의 실패는 아래 복사로 이어 간다.
      }
    }

    const ok = await copyText(url);
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  }

  return (
    <button
      aria-label="이 화면 주소 공유"
      className="cm-icon-btn"
      onClick={() => void handleShare()}
      type="button"
    >
      <ShareIcon />
      <span aria-live="polite">{copied ? "복사됨" : "공유"}</span>
    </button>
  );
}
