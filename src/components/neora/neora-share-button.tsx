"use client";

import { useState } from "react";

/**
 * 공유 버튼 — 대표님 확정(2026-12-10): **흰색 동그라미 + 검정 기호**.
 *   - 2026-12-09의 파란 3D 입체 버튼은 "너무 튄다"는 지시로 걷어냈다.
 *   - 옆의 메뉴(≡) 원형 버튼과 같은 톤: 순백 배경 · 아주 얇은 연회색 테두리 · 선명한 검정 아이콘.
 *   - 아이콘: 동그라미 3개가 선으로 연결된 공유 기호(share-2), 색은 #111827.
 *   - 동작은 그대로: 휴대폰은 기본 공유창(Web Share API), PC는 주소 복사 + 안내 토스트.
 */
export function NeoraShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window === "undefined" ? "" : window.location.href;
    const data = { title: "니오라 사업자 전용몰 오픈", text: "내 주소로 여는 니오라 쇼핑몰", url };
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // 공유 취소·권한 거부는 조용히 넘긴다.
    }
  }

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        onClick={share}
        aria-label={copied ? "주소를 복사했습니다" : "이 페이지 공유하기"}
        className="grid size-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-[#111827] transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40 active:bg-slate-100"
      >
        {copied ? (
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            aria-hidden="true"
          >
            {/* 동그라미 3개가 선으로 연결된 공유 기호 */}
            <path d="M8.1 10.9l7.8-4.2" />
            <path d="M8.1 13.1l7.8 4.2" />
            <circle cx="5.4" cy="12" r="2.7" fill="currentColor" stroke="none" />
            <circle cx="18.4" cy="5.6" r="2.7" fill="currentColor" stroke="none" />
            <circle cx="18.4" cy="18.4" r="2.7" fill="currentColor" stroke="none" />
          </svg>
        )}
      </button>
      {copied ? (
        <span
          role="status"
          className="absolute right-0 top-[50px] whitespace-nowrap rounded-full bg-[#111827] px-3 py-1 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(17,24,39,.4)]"
        >
          주소를 복사했습니다
        </span>
      ) : null}
    </div>
  );
}
