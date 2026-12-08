"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

/** 상품 바로 결제 링크. 주문서에서 해당 상품 1건만 결제한다. */
export function storePayHref(slug: string) {
  return `/store/checkout?product=${encodeURIComponent(slug)}`;
}

/** 복사용 절대 주소. 브라우저에서는 현재 도메인을 쓴다. */
export function storePayUrl(slug: string, origin?: string) {
  const base = (origin ?? "https://www.bizaito.com").replace(/\/+$/, "");
  return `${base}${storePayHref(slug)}`;
}

/**
 * "바로 결제하기" — 장바구니를 거치지 않고 그 상품만 주문서로 넘긴다.
 * (상담·문의로 보낼 결제 링크와 같은 주소다)
 */
export function StorePayLink({
  slug,
  className = "",
  children = "바로 결제하기",
}: {
  slug: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link className={className} href={storePayHref(slug)}>
      {children}
    </Link>
  );
}

/**
 * 결제 링크 복사 — 카카오톡·문자로 바로 붙여넣을 수 있게 순수 텍스트만 복사한다.
 * (마크다운 기호 없이 URL 한 줄)
 */
export function StoreCopyPayLink({
  slug,
  className = "",
  label = "결제 링크 복사",
}: {
  slug: string;
  className?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = useCallback(async () => {
    const text = storePayUrl(slug, window.location.origin);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      return;
    } catch {
      // 클립보드 권한이 없거나 http 환경이면 임시 입력창으로 복사한다.
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "true");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopied(true);
    } catch {
      window.prompt("아래 링크를 복사해 주세요.", text);
    }
  }, [slug]);

  return (
    <button
      aria-label={`${label} (${storePayUrl(slug)})`}
      className={
        className ||
        "interactive-button inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-[#e6eaf0] bg-white px-3 py-2 text-[12px] font-bold text-[#4b5563] hover:border-[#FF6F0F] hover:text-[#c2410c]"
      }
      onClick={copy}
      type="button"
    >
      <span aria-hidden="true">{copied ? "✓" : "🔗"}</span>
      {copied ? "복사됨" : label}
    </button>
  );
}
