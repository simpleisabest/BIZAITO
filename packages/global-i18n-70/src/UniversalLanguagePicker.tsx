"use client";

/**
 * UniversalLanguagePicker — FIX-WORLD의 `More languages` 패턴을 계승한 70개 언어 선택기.
 *
 * - 자국명·영어명·코드 실시간 검색 (NFKD 정규화로 발음기호 무시)
 * - 인기 언어 → 전체 언어, RTL 로케일은 행 단위로 방향 처리
 * - 네이티브 <dialog>로 포커스 트랩·ESC 닫기·배경 클릭 없이 접근성 확보
 * - Next.js 의존 없음: `hrefFor`를 주면 <a>, 없으면 `onSelect` 콜백
 * - Tailwind CSS 클래스만 사용하므로 어떤 Tailwind 앱에도 그대로 붙는다.
 */

import { useId, useRef, useState, type ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  LOCALES,
  directionOf,
  getLocale,
  matchLocale,
  searchLocales,
  type LocaleDefinition,
} from "./locales";

export interface PickerLabels {
  trigger: string;
  title: string;
  search: string;
  popular: string;
  all: string;
  empty: string;
  suggested: string;
  current: string;
  close: string;
}

export const defaultPickerLabels: PickerLabels = {
  trigger: "Language",
  title: "Choose your language",
  search: "Search languages",
  popular: "Popular languages",
  all: "All languages",
  empty: "No languages found",
  suggested: "Suggested for you",
  current: "Current language",
  close: "Close",
};

export interface UniversalLanguagePickerProps {
  /** 기본: 70개 전체 */
  readonly locales?: readonly LocaleDefinition[];
  /** 현재 화면 로케일 (체크 표시·추천 제외 기준) */
  readonly currentLocale?: string;
  /** 언어 선택 콜백. hrefFor가 없을 때 사용 */
  readonly onSelect?: (code: string) => void;
  /** 언어별 URL. 주면 각 행이 링크가 된다(Next <Link> 대신 일반 <a>). */
  readonly hrefFor?: (code: string) => string;
  readonly labels?: Partial<PickerLabels>;
  /** 트리거 버튼 내용. 기본: 지구본 + 라벨 + 현재 언어명 */
  readonly trigger?: ReactNode;
  readonly triggerLabel?: string;
  /** 브라우저 언어 추천. undefined면 열 때 navigator.languages에서 감지, null이면 표시 안 함 */
  readonly suggestedLocale?: string | null;
  /** localStorage 저장 키. null이면 저장하지 않음 (기본: global-i18n-70.locale) */
  readonly persistKey?: string | null;
  readonly className?: string;
}

const DEFAULT_PERSIST_KEY = "global-i18n-70.locale";

function GlobeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4 shrink-0">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-4 w-4 shrink-0 text-blue-600">
      <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UniversalLanguagePicker({
  locales = LOCALES,
  currentLocale = DEFAULT_LOCALE,
  onSelect,
  hrefFor,
  labels: labelOverrides,
  trigger,
  triggerLabel,
  suggestedLocale,
  persistKey = DEFAULT_PERSIST_KEY,
  className,
}: UniversalLanguagePickerProps) {
  const labels: PickerLabels = { ...defaultPickerLabels, ...labelOverrides };
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const [query, setQuery] = useState("");
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const current = getLocale(currentLocale);
  const searching = query.trim().length > 0;
  const results = searchLocales(query, locales);
  const popular = results.filter((locale) => locale.tier === 1);
  const rest = results.filter((locale) => locale.tier !== 1);

  function remember(code: string) {
    if (!persistKey) return;
    try {
      window.localStorage.setItem(persistKey, code);
    } catch {
      /* 저장 실패는 무시 — 쿠키·URL이 항상 우선이다 */
    }
  }

  function open() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    setQuery("");
    let next: string | null = null;
    if (suggestedLocale === undefined) {
      try {
        next = matchLocale(window.navigator.languages ?? []);
      } catch {
        next = null;
      }
      if (next === currentLocale) next = null;
    } else {
      next = suggestedLocale;
    }
    setSuggestion(next);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    window.setTimeout(() => searchRef.current?.focus(), 0);
  }

  function close() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function choose(code: string) {
    remember(code);
    onSelect?.(code);
    close();
  }

  function renderRow(locale: LocaleDefinition) {
    const isCurrent = locale.code === currentLocale;
    const body = (
      <>
        <span className="flex min-w-0 flex-col gap-0.5 text-start">
          <bdi lang={locale.code} dir={locale.dir} className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            {locale.nativeName}
          </bdi>
          <span className="truncate text-xs text-slate-500 dark:text-slate-400" dir="ltr">
            {locale.englishName}
          </span>
        </span>
        <span className="ms-2 flex items-center gap-2">
          {isCurrent ? <CheckIcon /> : null}
          <bdi dir="ltr" className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {locale.code}
          </bdi>
        </span>
      </>
    );
    const rowClass =
      "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800/70 " +
      (isCurrent ? "bg-blue-50 dark:bg-blue-950/40" : "");

    return (
      <li key={locale.code}>
        {hrefFor ? (
          <a
            href={hrefFor(locale.code)}
            lang={locale.code}
            aria-current={isCurrent ? "true" : undefined}
            data-locale={locale.code}
            className={rowClass}
            onClick={() => remember(locale.code)}
          >
            {body}
          </a>
        ) : (
          <button
            type="button"
            lang={locale.code}
            aria-current={isCurrent ? "true" : undefined}
            data-locale={locale.code}
            className={rowClass}
            onClick={() => choose(locale.code)}
          >
            {body}
          </button>
        )}
      </li>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={triggerLabel ?? `${labels.trigger}: ${current?.nativeName ?? currentLocale}`}
        className={
          className ??
          "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        }
      >
        {trigger ?? (
          <>
            <GlobeIcon />
            <span>{labels.trigger}</span>
            {current ? (
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
            ) : null}
            {current ? (
              <bdi lang={current.code} dir={current.dir} className="font-normal text-slate-500 dark:text-slate-400">
                {current.nativeName}
              </bdi>
            ) : null}
          </>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        dir={directionOf(currentLocale)}
        className="m-auto w-[min(94vw,44rem)] max-w-none rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => setQuery("")}
      >
        <div className="relative flex max-h-[85vh] flex-col">
          <header className="border-b border-slate-200 px-5 py-4 pe-14 dark:border-slate-700">
            <div>
              <h2 id={headingId} className="text-base font-semibold">
                {labels.title}
              </h2>
              {current ? (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {labels.current}: <bdi lang={current.code}>{current.nativeName}</bdi>
                </p>
              ) : null}
            </div>
          </header>

          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-700">
            <label className="relative block">
              <span className="sr-only">{labels.search}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-slate-400">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.search}
                maxLength={80}
                dir="auto"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-600 dark:bg-slate-950"
              />
            </label>
            {suggestion && !query ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {labels.suggested}:{" "}
                <button type="button" onClick={() => choose(suggestion)} className="font-medium text-blue-600 hover:underline dark:text-blue-400">
                  <bdi lang={suggestion}>{getLocale(suggestion)?.nativeName ?? suggestion}</bdi>
                </button>
              </p>
            ) : null}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
            {results.length === 0 ? (
              <p className="px-3 py-10 text-center text-sm text-slate-500 dark:text-slate-400">{labels.empty}</p>
            ) : searching ? (
              <LanguageSection locales={results} renderRow={renderRow} />
            ) : (
              <>
                <LanguageSection title={labels.popular} locales={popular} renderRow={renderRow} />
                <LanguageSection title={labels.all} locales={rest} renderRow={renderRow} />
              </>
            )}
          </div>

          {/* 닫기 버튼은 DOM 마지막에 두어 showModal 시 검색창이 먼저 포커스를 받는다. */}
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className="absolute end-4 top-4 rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </dialog>
    </>
  );
}

function LanguageSection({
  title,
  locales,
  renderRow,
}: {
  title?: string;
  locales: readonly LocaleDefinition[];
  renderRow: (locale: LocaleDefinition) => ReactNode;
}) {
  if (locales.length === 0) return null;
  return (
    <section className="mb-2">
      {title ? (
        <h3 className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">{title}</h3>
      ) : null}
      <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">{locales.map(renderRow)}</ul>
    </section>
  );
}
