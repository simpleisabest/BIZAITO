"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { buildShareText } from "@/lib/i18n/share-copy";

/**
 * 공유 + QR — 2026-12-10 대표님 지시.
 *
 * - 상단 공유 버튼을 누르면 링크 복사와 함께 QR 코드를 바로 보여 주고 저장할 수 있다.
 * - 공유 주소는 메인 페이지(`/`) 기준. `/salesman365` 안에서만 그 주소를 쓴다.
 * - QR 이미지는 빌드 시 미리 만들어 둔 정적 PNG(외부 API 호출 0회).
 * - 복사 문구는 마크다운 기호 없는 순수 텍스트(한 문장 + 주소).
 */
export function resolveShareTarget(): { url: string; qrSrc: string; path: string } {
  const origin = typeof window === "undefined" ? "https://www.bizaito.com" : window.location.origin;
  const pathname = typeof window === "undefined" ? "/" : window.location.pathname;
  // 2026-12-10 대표님 확정: seo.bizaito.com 은 무료 진단 도구의 독립 주소다.
  // 그 주소에서는 화면이 몇 층에 있든 항상 https://seo.bizaito.com (루트)을 공유한다.
  const host = typeof window === "undefined" ? "" : window.location.hostname.toLowerCase();
  if (host === "seo.bizaito.com") {
    return { path: "/", url: "https://seo.bizaito.com", qrSrc: "/brand/share/qr-seo-bizaito.png" };
  }
  const isSalesman = pathname === "/salesman365" || pathname.startsWith("/salesman365/");
  // 무료 진단(/seo-audit)은 그 도구 자체를 공유해야 의미가 있다.
  const isSeoAudit = pathname === "/seo-audit" || pathname.startsWith("/seo-audit/");
  // 비밀 프롬프트 뱅크(/bank)는 그 페이지 자체를 공유한다.
  const isBank = pathname === "/bank" || pathname.startsWith("/bank/");
  // 기업·프랜차이즈 상담(/enterprise)은 그 제안 페이지 자체를 공유해야 의미가 있다.
  const isEnterprise = pathname === "/enterprise" || pathname.startsWith("/enterprise/");
  // 12/18 사전 약정 접수(/apply-1218)는 그 접수 화면 자체를 공유해야 의미가 있다.
  // 2026-12-12: 모임 현장에서 링크를 돌려야 하므로 QR도 이 주소 전용 PNG를 쓴다.
  const isApply1218 = pathname === "/apply-1218" || pathname.startsWith("/apply-1218/");
  if (isApply1218) {
    return {
      path: "/apply-1218",
      url: "https://www.bizaito.com/apply-1218",
      qrSrc: "/brand/share/qr-apply-1218.png",
    };
  }
  if (isEnterprise) {
    return {
      path: "/enterprise",
      url: `${origin}/enterprise`,
      qrSrc: "/brand/share/qr-enterprise.png",
    };
  }
  if (isBank) {
    return { path: "/bank", url: `${origin}/bank`, qrSrc: "/brand/share/qr-bank.png" };
  }
  if (isSeoAudit) {
    return { path: "/seo-audit", url: `${origin}/seo-audit`, qrSrc: "/brand/share/qr-seo-audit.png" };
  }
  // 2026-12-14: 100% 자동수익 랜딩(/autorevenue)은 그 신청 페이지 자체를 공유해야 의미가 있다.
  // 블로그 글 하단 배너로도 쓰므로, 받은 사람이 바로 신청 화면으로 오게 한다.
  const isAutorevenue = pathname === "/autorevenue" || pathname.startsWith("/autorevenue/");
  if (isAutorevenue) {
    return {
      path: "/autorevenue",
      url: `${origin}/autorevenue`,
      qrSrc: "/brand/share/qr-autorevenue.png",
    };
  }
  return {
    path: isSalesman ? "/salesman365" : "/",
    url: `${origin}${isSalesman ? "/salesman365" : "/"}`,
    qrSrc: isSalesman ? "/brand/share/qr-salesman365.png" : "/brand/share/qr-bizaito.png",
  };
}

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

export function ShareQrDialog({
  open,
  onClose,
  locale = "ko",
}: {
  open: boolean;
  onClose: () => void;
  locale?: string;
}) {
  const [copied, setCopied] = useState(false);
  // 상단바처럼 backdrop-filter 가 있는 요소 안에서 그리면 position:fixed 가 그 요소 기준이 되어
  // 창이 화면 밖으로 밀린다(2026-12-14 /autorevenue 에서 확인). body 로 옮겨 화면 기준으로 띄운다.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // 창이 열릴 때마다(렌더 시점) 현재 주소 기준으로 계산한다.
  // SSR에서는 닫혀 있어 아예 그려지지 않으므로 값이 어긋나지 않는다.
  const target = resolveShareTarget();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const copy = useCallback(async () => {
    const lang = (typeof document !== "undefined" ? document.documentElement.lang : "") || locale;
    const currentPath = typeof window === "undefined" ? target.path : window.location.pathname;
    // 진단 도구는 "이런 걸 무료로 봐준다"는 한 문장과 함께 보낸다(마크다운 기호 없음).
    const text =
      currentPath.startsWith("/store")
        ? `1인 사업자에게 필요한 전자책·세팅·AI 도구를 모았습니다. 무료는 바로 써 보고, 유료는 결제하면 바로 받습니다.\n${target.url}`
        : target.path === "/seo-audit"
        ? `우리 홈페이지가 구글·네이버·AI 검색에 왜 안 뜨는지, 주소만 넣으면 무료로 5초 만에 점수와 진단표를 보여 줍니다.\n${target.url}`
        : target.path === "/enterprise"
          ? `본사 1곳과 지점 100곳을 검색에 세우는 B2B AI 영업 패키지입니다. 지점 전용 페이지·자동 블로그·30개 언어·상담 DB까지 한 번에.\n${target.url}`
          : target.path === "/apply-1218"
            ? `업종에 맞는 홈페이지를 3개월 동안 0원으로 써 보실 수 있습니다. 제작비·서버비 0원, 3개월 뒤 원치 않으시면 위약금 없이 종료됩니다. 12월 18일 모임 참석자 중 업종별 선착순 10명.\n${target.url}`
            : target.path === "/autorevenue"
              ? `직원 없이 24시간 365일 돌아가는 수익형 블로그입니다. 블로그가 내 자산이 되어 매일 손님을 데려옵니다. 시중 일반 대행사의 1/10 비용입니다.\n${target.url}`
              : buildShareText(lang || "ko", target.url);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      legacyCopy(text);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [locale, target.path, target.url]);

  if (!open) return null;

  const dialog = (
    <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center">
      <button
        aria-label="공유 창 닫기"
        className="absolute inset-0 cursor-default bg-black/50"
        onClick={onClose}
        type="button"
      />
      <div
        aria-labelledby="share-qr-title"
        aria-modal="true"
        className="relative w-full max-w-[420px] rounded-t-[24px] bg-white px-5 pb-6 pt-5 shadow-2xl sm:rounded-[24px]"
        role="dialog"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-black tracking-tight text-[#18243a]" id="share-qr-title">
            공유하기
          </h2>
          <button
            aria-label="닫기"
            className="grid size-9 place-items-center rounded-full text-[#697386] hover:bg-[#f1f5f9]"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ✕
            </span>
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-[#e6eaf0] bg-[#fbfcfe] px-4 py-3">
          <p className="text-[11.5px] font-bold tracking-[0.08em] text-[#8290a8]">공유 주소</p>
          <p className="mt-1 break-all text-[13.5px] font-bold text-[#123a8c]">{target.url}</p>
        </div>

        <div className="mt-3 flex items-center justify-center rounded-2xl border border-[#e6eaf0] bg-white p-3">
          {/* 정적 QR — 외부 API 호출 없이 바로 뜬다. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={`${target.url} QR 코드`}
            className="size-[200px]"
            height={200}
            src={target.qrSrc}
            width={200}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            className={`flex min-h-[56px] items-center justify-center rounded-2xl px-4 py-3 text-[15.5px] font-black text-white transition ${
              copied ? "bg-[#15803d]" : "bg-[#18243a] hover:bg-black"
            }`}
            onClick={copy}
            type="button"
          >
            {copied ? "복사했습니다 ✓" : "링크 복사"}
          </button>
          <a
            className="flex min-h-[56px] items-center justify-center rounded-2xl border border-[#d5dce7] bg-white px-4 py-3 text-[15.5px] font-black text-[#18243a] hover:bg-[#f7f9fc]"
            download={`bizaito-qr-${target.path === "/" ? "main" : target.path.replaceAll("/", "")}.png`}
            href={target.qrSrc}
          >
            QR 저장
          </a>
        </div>
        <p className="mt-2 text-center text-[11.5px] leading-5 text-[#8290a8]">
          QR을 휴대폰 카메라로 비추면 바로 열립니다. 복사되는 문구는 순수 텍스트입니다.
        </p>
      </div>
    </div>
  );

  return mounted ? createPortal(dialog, document.body) : dialog;
}

/** 퍼널 결과·신청 완료 화면에서 쓰는 ‘QR로 열기’ 버튼. */
export function ShareQrTrigger({
  className = "",
  label = "QR 코드로 휴대폰에서 열기",
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className={
          className ||
          "flex min-h-[60px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#d5dce7] bg-white px-5 py-3.5 text-[15.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
        }
        onClick={() => setOpen(true)}
        type="button"
      >
        <span aria-hidden="true">▦</span>
        {label}
      </button>
      <ShareQrDialog onClose={() => setOpen(false)} open={open} />
    </>
  );
}
