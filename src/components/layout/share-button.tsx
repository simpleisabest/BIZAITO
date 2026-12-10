"use client";

import { useState } from "react";

import { ShareQrDialog } from "@/components/share/qr-panel";

const LABELS: Record<string, { share: string }> = {
  ko: { share: "공유 · QR 코드" },
  en: { share: "Share · QR" },
  ja: { share: "共有・QR" },
  zh: { share: "分享 · QR" },
  es: { share: "Compartir · QR" },
  fr: { share: "Partager · QR" },
  de: { share: "Teilen · QR" },
  ar: { share: "مشاركة · QR" },
};

/**
 * 헤더 우측 상단 공유 버튼.
 *
 * 2026-12-10 대표님 지시로 바뀐 동작:
 * - 누르면 공유 창이 열리고, **링크 복사**와 **QR 코드 보기/저장**을 함께 제공한다.
 * - 공유 주소는 메인 페이지(`/`) 기준. `/salesman365` 안에서만 그 주소를 쓴다.
 * - PWA로 실행해 주소창이 없어도 QR·복사로 그대로 전달할 수 있다.
 */
export function ShareButton({ locale = "ko" }: { locale?: string; title?: string }) {
  const labels = LABELS[locale] ?? LABELS.en;
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="share-btn"
        onClick={() => setOpen(true)}
        aria-label={labels.share}
        aria-haspopup="dialog"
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
      <ShareQrDialog locale={locale} onClose={() => setOpen(false)} open={open} />
    </>
  );
}
