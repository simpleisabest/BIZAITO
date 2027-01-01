"use client";

/**
 * 머리말 [언어] 단추 — BIZAITO 공통 언어 선택기(30개 언어)를 그대로 쓴다.
 * 이 화면은 아직 한국어만 제공하므로, 다른 언어를 고르면 욕심내어 번역본처럼 보여 주지 않고
 * “번역은 준비 중”이라고 솔직하게 알린 뒤 지금 화면에 머문다. (고른 언어는 기억해 둔다.)
 */
import { useEffect, useRef, useState } from "react";

import { UniversalLanguagePicker } from "global-i18n-70/picker";

import { storeLanguage } from "@/lib/i18n/language-targets";

const pickerLabels = {
  trigger: "언어 선택",
  title: "언어를 선택하세요",
  search: "언어 검색",
  popular: "인기 언어",
  all: "전체 언어",
  empty: "검색 결과가 없습니다",
  suggested: "추천 언어",
  current: "현재 언어",
  close: "닫기",
} as const;

function GlobeIcon() {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

export function ChongmunimLanguageButton() {
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function choose(code: string) {
    try {
      storeLanguage(window.localStorage, code);
    } catch {
      /* 저장이 막힌 브라우저에서도 화면은 그대로 쓴다. */
    }
    if (timer.current) clearTimeout(timer.current);
    if (code === "ko") {
      setNotice(null);
      return;
    }
    setNotice("선택하신 언어의 번역은 준비 중입니다. 지금은 한국어 화면으로 이어서 보실 수 있어요.");
    timer.current = setTimeout(() => setNotice(null), 3600);
  }

  return (
    <>
      <UniversalLanguagePicker
        className="cm-icon-btn"
        currentLocale="ko"
        labels={pickerLabels}
        onSelect={choose}
        persistKey="bizaito.language"
        trigger={
          <>
            <GlobeIcon />
            <span>언어</span>
          </>
        }
        triggerLabel="언어 선택"
      />
      {notice ? (
        <p className="cm-toast" role="status">
          {notice}
        </p>
      ) : null}
    </>
  );
}
