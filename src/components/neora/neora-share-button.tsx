"use client";

import { useState } from "react";

/**
 * 공유 버튼 — 대표님 확정(2026-12-09): 헤더 우측 상단 **원형 3D 입체 버튼**.
 *   - 선명한 블루-스카이 그라데이션: 상단 밝은 스카이 하이라이트 → 하단 진한 로열 블루
 *   - 위쪽 유리 광택 + 아래쪽 두꺼운 3D 입체 그림자 + 눌림 애니메이션, 흰색 공유 아이콘
 *   - 좌측 브랜드 아이콘(size-9 = 36px)과 무게가 맞도록 원형 40px
 *     (원은 같은 크기의 사각형보다 작아 보이므로 한 단계 키워 시각적 균형을 맞춘다)
 *   - 아이콘(2026-12-09 대표님 지시): iOS 네모+화살표 대신 **동그라미 3개가 선으로 연결된 공유 아이콘**.
 *   - 동작은 이전과 동일: 휴대폰은 기본 공유창(Web Share API), PC는 주소 복사 + 안내 토스트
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
        className="group relative grid size-10 shrink-0 place-items-center rounded-full bg-[linear-gradient(180deg,#7FDBFF_0%,#3CB4FF_30%,#1B7BF2_65%,#0C4BD8_100%)] text-white shadow-[inset_0_2px_0_rgba(255,255,255,.85),inset_0_-3px_0_rgba(6,38,120,.32),0_4px_0_#093C9E,0_8px_14px_-3px_rgba(12,60,190,.5)] transition-[transform,box-shadow,filter] duration-150 ease-out hover:-translate-y-[1px] hover:brightness-105 hover:shadow-[inset_0_2px_0_rgba(255,255,255,.9),inset_0_-3px_0_rgba(6,38,120,.32),0_5px_0_#093C9E,0_10px_16px_-3px_rgba(12,60,190,.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7FDBFF]/60 active:translate-y-[3px] active:brightness-100 active:shadow-[inset_0_2px_0_rgba(255,255,255,.7),inset_0_-2px_0_rgba(6,38,120,.3),0_1px_0_#093C9E,0_2px_6px_-1px_rgba(12,60,190,.45)]"
      >
        {/* 위쪽 유리 광택 — 3D 입체감을 만드는 하이라이트 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-[4px] top-[3px] h-[42%] rounded-full bg-[linear-gradient(to_bottom,rgba(255,255,255,.55),rgba(255,255,255,0))]"
        />
        {copied ? (
          <svg
            viewBox="0 0 24 24"
            className="relative size-5 [filter:drop-shadow(0_1px_1px_rgba(5,30,90,.45))]"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="relative size-5 [filter:drop-shadow(0_1px_1px_rgba(5,30,90,.45))]"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            aria-hidden="true"
          >
            {/* 동그라미 3개가 선으로 연결된 공유 아이콘 */}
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
          className="absolute right-0 top-[50px] whitespace-nowrap rounded-full bg-[#0B2C6B] px-3 py-1 text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(11,44,107,.5)]"
        >
          주소를 복사했습니다
        </span>
      ) : null}
    </div>
  );
}
