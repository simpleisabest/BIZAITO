"use client";
import Link from "next/link";
import { useState } from "react";
import { normalizeLocale, supportedLocales, type Locale } from "@/lib/i18n/config";
import { flagFor } from "global-i18n-70";
import { GlobalLanguagePicker } from "./global-language-picker";

const languageNames: Readonly<Record<string, string>> = { ko: "한국어", en: "English", ja: "日本語", "zh-CN": "简体中文", es: "Español", de: "Deutsch", fr: "Français", vi: "Tiếng Việt", pt: "Português", hi: "हिन्दी", ar: "العربية" };

/** 국가·언어 접두사가 붙은 같은 페이지 주소. */
function localizedPath(pathname: string, locale: Locale) {
  const parts = pathname.split("/");
  if (normalizeLocale(parts[1])) {
    parts[1] = locale;
    return parts.join("/") || `/${locale}`;
  }
  return `/${locale}${pathname === "/" ? "" : pathname}`;
}

/**
 * 헤더 언어 선택기.
 *
 * 대표님 확정 지시: 화면을 다 덮는 긴 목록이 아니라, 모바일·데스크톱 모두 화면 안에
 * 들어오는 **컴팩트 2열 그리드 팝오버**로. 국기는 이미지 대신 표준 유니코드 국기 이모지를
 * 그대로 쓰고, 언어와 국기는 `flagFor()` 한 곳에서만 매칭한다.
 * 70개 언어 전체 목록은 공통 엔진의 선택기(같은 2열·국기 규칙)로 연다.
 */
export function LanguageSelector({ pathname = "/" }: { pathname?: string }) {
  const [open, setOpen] = useState(false);
  const currentLocale = normalizeLocale(pathname.split("/")[1]) ?? "ko";
  const close = () => setOpen(false);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="국가와 언어 선택"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <span aria-hidden="true" className="text-sm leading-none">{flagFor(currentLocale)}</span>
        <span className="hidden sm:inline">{languageNames[currentLocale] ?? currentLocale}</span>
        <span className="sm:hidden">{currentLocale.toUpperCase()}</span>
        <span aria-hidden="true" className="text-[10px] text-slate-400">⌄</span>
      </button>

      {open ? (
        <>
          <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-40 cursor-default bg-transparent" onClick={close} />
          <div
            role="dialog"
            aria-label="국가 및 언어"
            className="absolute right-0 top-12 z-50 w-[min(92vw,20rem)] max-sm:fixed max-sm:inset-x-3 max-sm:top-16 max-sm:w-auto max-sm:max-h-[75vh] max-sm:overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-slate-100">국가 및 언어</p>
                <p className="text-[10px] font-medium text-slate-400">Country &amp; Language</p>
              </div>
              <span className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-bold text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">GLOBAL</span>
            </div>

            <ul className="mt-2.5 grid grid-cols-2 gap-1">
              {supportedLocales.map((locale) => (
                <li key={locale}>
                  <Link
                    href={localizedPath(pathname, locale)}
                    onClick={close}
                    aria-current={locale === currentLocale ? "true" : undefined}
                    className={`flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-[12.5px] font-semibold transition hover:bg-violet-50 dark:hover:bg-slate-800 ${
                      locale === currentLocale
                        ? "bg-violet-50 text-violet-700 dark:bg-slate-800 dark:text-violet-300"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <span aria-hidden="true" className="text-[15px] leading-none">{flagFor(locale)}</span>
                    <span className="truncate">{languageNames[locale] ?? locale}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-2.5 border-t border-slate-100 pt-2 dark:border-slate-800">
              <GlobalLanguagePicker onChoose={close} variant="menu" />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
