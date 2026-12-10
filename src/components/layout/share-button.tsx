"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildShareText } from "@/lib/i18n/share-copy";

const LABELS: Record<string, { share: string; copied: string }> = {
  ko: { share: "공유", copied: "링크가 복사되었습니다" },
  en: { share: "Share", copied: "Link copied" },
  ja: { share: "共有", copied: "リンクをコピーしました" },
  zh: { share: "分享", copied: "链接已复制" },
  es: { share: "Compartir", copied: "Enlace copiado" },
  fr: { share: "Partager", copied: "Lien copié" },
  de: { share: "Teilen", copied: "Link kopiert" },
  ar: { share: "مشاركة", copied: "تم نسخ الرابط" },
};

function legacyCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(area);
  }
}

/**
 * PWA로 실행하면 주소창이 없어 URL을 복사할 수 없다. 헤더 우측 상단에서 항상 보이는 공유 버튼.
 * OS 공유 시트 → 클립보드 복사 순으로 동작하고, 복사되면 짧은 토스트를 띄운다.
 */
export function ShareButton({ locale = "ko", title }: { locale?: string; title?: string }) {
  const labels = LABELS[locale] ?? LABELS.en;
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const share = useCallback(async () => {
    /**
     * 2026-12-10 대표님 지시 — 공통 헤더 공유는 하위 경로가 아니라 메인 페이지 기준으로 공유한다.
     * 예외는 온라인 세일즈맨 365 페이지: 그 페이지 안에서는 /salesman365 주소를 공유한다.
     */
    const pathname = window.location.pathname;
    const sharePath =
      pathname === "/salesman365" || pathname.startsWith("/salesman365/") ? "/salesman365" : "/";
    const url = `${window.location.origin}${sharePath}`;
    const shareTitle = title ?? document.title;
    const lang = (typeof document !== "undefined" ? document.documentElement.lang : "") || locale;
    const text = buildShareText(lang, url);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text, url });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      legacyCopy(text);
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2400);
  }, [locale, title]);

  return (
    <>
      <button
        type="button"
        className="share-btn"
        onClick={share}
        aria-label={labels.share}
        title={labels.share}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* 동그라미 3개가 선으로 연결된 공유 기호 — /neora 헤더 버튼과 같은 톤 */}
          <path d="M8.1 10.9l7.8-4.2" />
          <path d="M8.1 13.1l7.8 4.2" />
          <circle cx="5.4" cy="12" r="2.7" fill="currentColor" stroke="none" />
          <circle cx="18.4" cy="5.6" r="2.7" fill="currentColor" stroke="none" />
          <circle cx="18.4" cy="18.4" r="2.7" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <div className={`share-toast${copied ? " is-visible" : ""}`} role="status" aria-live="polite">
        {copied ? labels.copied : ""}
      </div>
    </>
  );
}
