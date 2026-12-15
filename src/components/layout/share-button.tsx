"use client";

import { useState } from "react";

import { ShareQrDialog, resolveShareTarget, shareMessage } from "@/components/share/qr-panel";

const LABELS: Record<string, { share: string }> = {
  ko: { share: "공유" },
  en: { share: "Share" },
  ja: { share: "共有" },
  zh: { share: "分享" },
  es: { share: "Compartir" },
  fr: { share: "Partager" },
  de: { share: "Teilen" },
  ar: { share: "مشاركة" },
};

/**
 * 헤더 우측 상단 공유 버튼 — 2026-12-15 대표님 지시(#90870).
 *
 * - 스마트폰(`navigator.share` 지원): 누르는 즉시 **시스템 공유창**이 뜬다.
 *   안드로이드·iOS 기본 공유창에서 링크 복사·카카오톡·메시지·텔레그램으로 한 번에 나간다.
 *   취소(AbortError)는 아무 일도 일어나지 않은 것처럼 조용히 끝낸다.
 * - PC·미지원 브라우저: 주소·링크 복사·소셜 바로 공유가 있는 창을 연다(QR은 접힌 토글).
 * - 공유 주소는 서비스 루트 기준(대표님 확정) — 하위 경로가 아니라 메인 주소로 보낸다.
 */
export function ShareButton({ locale = "ko" }: { locale?: string; title?: string }) {
  const labels = LABELS[locale] ?? LABELS.en;
  const [open, setOpen] = useState(false);

  async function handleShare() {
    const target = resolveShareTarget();
    const lang =
      (typeof document !== "undefined" ? document.documentElement.lang : "") || locale || "ko";
    const text = shareMessage(target, lang);

    // 스마트폰: 커스텀 창을 거치지 않고 시스템 공유창을 바로 띄운다.
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          text,
          title: typeof document !== "undefined" ? document.title : "비자이토",
          url: target.url,
        });
        return;
      } catch (error) {
        // 사용자가 공유창을 닫은 경우 — 아무 것도 하지 않는다.
        if (error instanceof DOMException && error.name === "AbortError") return;
        // 그 밖의 실패는 아래 창으로 이어서 공유할 수 있게 한다.
      }
    }

    setOpen(true);
  }

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={labels.share}
        className="share-btn"
        onClick={() => void handleShare()}
        title={labels.share}
        type="button"
      >
        <svg
          aria-hidden="true"
          fill="none"
          height="18"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.9"
          viewBox="0 0 24 24"
          width="18"
        >
          {/* 동그라미 3개가 선으로 연결된 공유 기호 — /neora 헤더 버튼과 같은 톤 */}
          <path d="M8.1 10.9l7.8-4.2" />
          <path d="M8.1 13.1l7.8 4.2" />
          <circle cx="5.4" cy="12" fill="currentColor" r="2.7" stroke="none" />
          <circle cx="18.4" cy="5.6" fill="currentColor" r="2.7" stroke="none" />
          <circle cx="18.4" cy="18.4" fill="currentColor" r="2.7" stroke="none" />
        </svg>
      </button>
      <ShareQrDialog locale={locale} onClose={() => setOpen(false)} open={open} />
    </>
  );
}
