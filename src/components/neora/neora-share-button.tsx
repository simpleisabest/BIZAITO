"use client";

import { useState } from "react";

/**
 * 공유 버튼 — 대표님 공통 기준(우측 상단 원형 세 점, 글자 없음).
 * 휴대폰은 기본 공유창, PC는 주소 복사로 동작한다.
 */
export function NeoraShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window === "undefined" ? "" : window.location.href;
    const data = { title: "니오라 사업자 쇼핑몰 분양", text: "내 주소로 여는 니오라 쇼핑몰", url };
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
        className="grid size-11 place-items-center rounded-full border border-[#e2eef0] bg-white text-[#2b7280] shadow-[0_3px_10px_rgba(31,42,46,.06)] transition hover:border-[#4EA8B6] hover:text-[#3B93A1]"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="1.9" />
          <circle cx="12" cy="12" r="1.9" />
          <circle cx="19" cy="12" r="1.9" />
        </svg>
      </button>
      {copied ? (
        <span className="absolute right-0 top-12 whitespace-nowrap rounded-full bg-[#1F2A2E] px-3 py-1 text-[13px] font-semibold text-white">
          주소를 복사했습니다
        </span>
      ) : null}
    </div>
  );
}
