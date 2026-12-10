"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import {
  isPublishedLanguage,
  languageTarget,
  readStoredLanguage,
} from "@/lib/i18n/language-targets";

/**
 * 브라우저 언어 자동 반영.
 *
 * - 대표님 지시: "언어 선택은 그 사람의 브라우저 언어를 보고 즉시 반영되는 기술이지,
 *   선택하지 않아도 되는 거다."
 * - 사용자가 직접 고른 언어가 저장돼 있으면 그 선택을 절대 덮지 않는다.
 * - 저장된 선택이 없을 때만 `navigator.languages`(Accept-Language와 같은 순서)를 읽어
 *   번역 페이지가 있는 언어면 그 언어 홈으로 한 번 이동한다.
 * - 홈(`/`)에서만 동작해, 다른 경로로 들어온 방문자의 주소를 바꾸지 않는다.
 */

const ALIASES: Readonly<Record<string, string>> = {
  zh: "zh-CN",
  "zh-cn": "zh-CN",
  "zh-hans": "zh-CN",
  "zh-sg": "zh-CN",
  "zh-hant": "zh-CN",
  "zh-tw": "zh-CN",
  "zh-hk": "zh-CN",
  in: "id",
  iw: "he",
};

function matchedLanguage(): string | null {
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of list) {
    const tag = (raw || "").toLowerCase().replace("_", "-");
    if (!tag) continue;
    const candidates = [tag, tag.split("-")[0], ALIASES[tag], ALIASES[tag.split("-")[0]]];
    for (const candidate of candidates) {
      if (candidate && isPublishedLanguage(candidate)) return candidate;
    }
  }
  return null;
}

export function AutoLanguageRedirect() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname !== "/") return;
    // 2026-12-10 대표님 확정: seo.bizaito.com 의 루트는 무료 진단 화면이다.
    // 이 주소에서 브라우저 언어로 /en 등으로 보내면 진단 화면이 사라지므로 건너뛴다.
    if (window.location.hostname.toLowerCase() === "seo.bizaito.com") return;
    if (readStoredLanguage(window.localStorage)) return;
    const code = matchedLanguage();
    if (!code || code === "ko") return;
    router.replace(languageTarget("/", code));
  }, [pathname, router]);

  return null;
}
