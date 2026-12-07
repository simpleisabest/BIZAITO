"use client";

/**
 * BIZAITO 30개 언어 언어 선택기.
 *
 * 공통 엔진(`packages/global-i18n-70`)의 `UniversalLanguagePicker`를 그대로 쓰고,
 * BIZAITO 라우트 규칙만 얹는다.
 * - 번역 페이지가 있는 8개 언어(ko·en·ja·zh-CN·es·de·fr·vi)는 실제 페이지로 이동한다.
 * - 나머지 언어는 선택을 기억하고 "번역 준비 중" 안내와 English 대체 경로를 보여 준다.
 *   (없는 주소로 보내 404를 만들거나, 번역되지 않은 화면을 번역본처럼 보여 주지 않는다.)
 */

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createPortal } from "react-dom";

import { UniversalLanguagePicker } from "global-i18n-70/picker";

import {
  isPublishedLanguage,
  languageTarget,
  localeFromPath,
  storeLanguage,
} from "@/lib/i18n/language-targets";
import { directionOf, getLocale } from "@/lib/i18n/universal";

const pickerLabels = {
  trigger: "언어 선택",
  title: "언어를 선택하세요",
  search: "30개 언어 검색",
  popular: "인기 언어",
  all: "전체 언어",
  empty: "검색 결과가 없습니다",
  suggested: "추천 언어",
  current: "현재 언어",
  close: "닫기",
} as const;

function GlobeIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={`${className} shrink-0`}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

type GlobalLanguagePickerProps = Readonly<{
  /** menu: 헤더 드롭다운·모바일 메뉴 안의 한 줄. footer: 푸터의 독립 버튼. */
  variant?: "menu" | "footer";
  /** 현재 주소. 넘기지 않으면 usePathname()을 쓴다. */
  pathname?: string;
  /** 언어를 고른 직후 호출된다. 헤더 드롭다운·모바일 메뉴를 닫는 데 쓴다. */
  onChoose?: () => void;
}>;

export function GlobalLanguagePicker({ variant = "menu", pathname, onChoose }: GlobalLanguagePickerProps) {
  const router = useRouter();
  const hookPathname = usePathname();
  const currentPath = pathname ?? hookPathname ?? "/";
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const currentLocale = localeFromPath(currentPath);
  const current = getLocale(currentLocale);
  const pending = pendingCode ? getLocale(pendingCode) : undefined;

  function choose(code: string) {
    storeLanguage(window.localStorage, code);
    onChoose?.();
    if (isPublishedLanguage(code)) {
      setPendingCode(null);
      router.push(languageTarget(currentPath, code));
      return;
    }
    setPendingCode(code);
  }

  const trigger =
    variant === "footer" ? (
      <span className="inline-flex min-w-0 items-center gap-2">
        <GlobeIcon />
        <bdi lang={current?.code ?? currentLocale} dir={directionOf(currentLocale)} className="truncate text-sm font-semibold">
          {current?.nativeName ?? "한국어"}
        </bdi>
        <span className="shrink-0 rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-bold text-text-muted">
          30개 언어
        </span>
      </span>
    ) : (
      <span className="inline-flex min-w-0 flex-1 items-center gap-2 text-start">
        <GlobeIcon className="size-3.5" />
        <span className="min-w-0 flex-1 truncate">30개 언어 전체 보기</span>
        <bdi lang={current?.code ?? currentLocale} className="shrink-0 text-[10px] font-medium text-text-muted">
          {current?.nativeName ?? "한국어"}
        </bdi>
      </span>
    );

  const triggerClassName =
    variant === "footer"
      ? "inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-border-strong bg-surface px-4 py-2 text-foreground shadow-[var(--shadow-sm)] transition hover:border-primary/40 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      : "flex min-h-11 w-full items-center rounded-xl border border-violet-200 bg-white px-3 text-xs font-bold text-violet-700 transition hover:border-violet-400 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300";

  return (
    <>
      <UniversalLanguagePicker
        currentLocale={currentLocale}
        onSelect={choose}
        labels={pickerLabels}
        trigger={trigger}
        triggerLabel={`언어 선택: ${current?.nativeName ?? currentLocale} (30개 언어)`}
        persistKey="bizaito.language"
        className={triggerClassName}
      />

      {/* 안내는 헤더 드롭다운·모바일 메뉴 바깥(body)에 그린다. 메뉴가 닫혀도 보이도록. */}
      {pending && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-live="polite"
              className="fixed inset-x-4 bottom-4 z-[60] mx-auto w-auto max-w-md rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-lg)]"
              role="status"
            >
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <GlobeIcon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">
                    <bdi lang={pending.code} dir={pending.dir}>
                      {pending.nativeName}
                    </bdi>{" "}
                    번역은 준비 중입니다
                  </p>
                  <p className="mt-1 text-xs leading-5 text-text-secondary">
                    선택하신 언어는 기억해 두고, 번역이 준비되면 이 화면에서 안내해 드립니다. 지금 보시는 화면으로
                    계속하실 수 있습니다.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      className="inline-flex min-h-9 items-center rounded-full border border-primary bg-primary px-3 text-xs font-bold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                      onClick={() => setPendingCode(null)}
                      type="button"
                    >
                      확인
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
