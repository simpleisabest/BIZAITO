"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { MarketCopy } from "@/config/market-copy";
import { buildPartnerLink, isValidPartnerCode, normalizePartnerCode } from "@/lib/partner/hoplink";
import { makeQrMatrix } from "@/lib/qr/qr-encode";

/** 내 파트너 코드를 기억하는 열쇠(브라우저에만 저장). */
const MY_CODE_KEY = "bizaito.partner.mine";

type PromoteStrings = MarketCopy["promote"];

function readMyCode() {
  if (typeof window === "undefined") return "";
  try {
    return normalizePartnerCode(window.localStorage.getItem(MY_CODE_KEY) ?? "");
  } catch {
    return "";
  }
}

function saveMyCode(code: string) {
  if (typeof window === "undefined") return;
  try {
    if (code) window.localStorage.setItem(MY_CODE_KEY, code);
    else window.localStorage.removeItem(MY_CODE_KEY);
  } catch {
    // 저장 공간이 없으면 이번 화면에서만 쓴다.
  }
}

/** 클립보드 — 권한이 없거나 http 환경이면 임시 입력창으로 복사한다. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 아래 fallback
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    return true;
  } catch {
    window.prompt("Copy this text:", text);
    return false;
  }
}

function QrPreview({ value, size = 168 }: { value: string; size?: number }) {
  const matrix = useMemo(() => makeQrMatrix(value, { border: 3 }), [value]);
  const path = useMemo(() => {
    const commands: string[] = [];
    matrix.modules.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) commands.push(`M${x} ${y}h1v1h-1z`);
      });
    });
    return commands.join("");
  }, [matrix]);

  return (
    <svg
      aria-label={`QR · ${value}`}
      className="rounded-xl bg-white"
      height={size}
      role="img"
      shapeRendering="crispEdges"
      viewBox={`0 0 ${matrix.size} ${matrix.size}`}
      width={size}
    >
      <rect fill="#ffffff" height={matrix.size} width={matrix.size} x={0} y={0} />
      <path d={path} fill="#0F172A" />
    </svg>
  );
}

/** QR을 PNG 파일로 저장한다(화면에 보이는 것과 같은 행렬). */
function downloadQrPng(value: string, fileName: string) {
  const matrix = makeQrMatrix(value, { border: 4 });
  const scale = 8;
  const canvas = document.createElement("canvas");
  canvas.width = matrix.size * scale;
  canvas.height = matrix.size * scale;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#0F172A";
  matrix.modules.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) context.fillRect(x * scale, y * scale, scale, scale);
    });
  });
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, "image/png");
}

export type PromoteProduct = {
  slug: string;
  name: string;
  summary: string;
  /** "수수료 40%" — 파트너 프로그램에 없으면 undefined */
  rateLabel?: string;
  /** "13,320원" — 1건 판매 시 마케터 실수령 */
  rewardLabel?: string;
  /** 판매 유형("1회 구매" 등) */
  salesType?: string;
};

/**
 * `🔗 홍보 링크 받기` — 클릭뱅크의 Promote(hoplink) 대응.
 *
 * 한 화면에서 끝난다: 내 파트너 코드가 박힌 주소 → QR → 카톡·블로그에 그대로 붙는
 * 순수 텍스트 문구. 마크다운 기호(`#`, `**`)는 넣지 않는다.
 */
export function PromoteButton({
  product,
  strings,
  label,
  className,
}: {
  product: PromoteProduct;
  strings: PromoteStrings;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className={
          className ||
          "interactive-button inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#d5dce7] bg-white px-3 py-2 text-[12.5px] font-black text-[#0F172A] hover:border-[#FF6F0F] hover:text-[#c2410c]"
        }
        onClick={() => setOpen(true)}
        type="button"
      >
        <span aria-hidden="true">🔗</span>
        {label}
      </button>
      <PromoteDialog onClose={() => setOpen(false)} open={open} product={product} strings={strings} />
    </>
  );
}

export function PromoteDialog({
  open,
  onClose,
  product,
  strings,
}: {
  open: boolean;
  onClose: () => void;
  product: PromoteProduct;
  strings: PromoteStrings;
}) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"" | "link" | "text" | "qr">("");
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    setStatus("");
    const stored = readMyCode();
    const params = new URLSearchParams(window.location.search);
    setCode(stored || normalizePartnerCode(params.get("ref") ?? ""));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const normalized = normalizePartnerCode(code);
  const codeOk = isValidPartnerCode(normalized);
  const link = useMemo(() => {
    if (codeOk) {
      const withCode = buildPartnerLink(product.slug, normalized);
      if (withCode) return withCode;
    }
    return `https://www.bizaito.com/store/${product.slug}`;
  }, [codeOk, normalized, product.slug]);

  const promoText = useMemo(
    () => `${product.name}\n${product.summary}\n\n${link}`,
    [product.name, product.summary, link],
  );

  const flash = useCallback((kind: "link" | "text" | "qr") => {
    setStatus(kind);
    window.setTimeout(() => setStatus(""), 2200);
  }, []);

  const onCopyLink = useCallback(async () => {
    if (await copyText(link)) {
      if (codeOk) saveMyCode(normalized);
      flash("link");
    }
  }, [codeOk, flash, link, normalized]);

  const onCopyText = useCallback(async () => {
    if (await copyText(promoText)) {
      if (codeOk) saveMyCode(normalized);
      flash("text");
    }
  }, [codeOk, flash, normalized, promoText]);

  if (!open) return null;

  const dialog = (
    <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center">
      <button
        aria-label={strings.close}
        className="absolute inset-0 cursor-default bg-black/55"
        onClick={onClose}
        type="button"
      />
      <div
        aria-labelledby="promote-title"
        aria-modal="true"
        className="market-promote relative max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-white px-5 pb-6 pt-5 shadow-2xl sm:rounded-[24px]"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-black tracking-[0.16em] text-[#2b4bd0]">{strings.eyebrow}</p>
            <h2 className="mt-1 break-keep text-[17px] font-black leading-6 tracking-tight text-[#0F172A]" id="promote-title">
              {product.name}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] font-bold">
              {product.rateLabel ? (
                <span className="rounded-full bg-[#fff1e6] px-2 py-0.5 text-[#c2410c]">{product.rateLabel}</span>
              ) : null}
              {product.rewardLabel && product.rewardLabel !== "—" ? (
                <span className="rounded-full bg-[#eef3ff] px-2 py-0.5 text-[#1d4ed8]">{product.rewardLabel}</span>
              ) : null}
              {product.salesType ? (
                <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[#475569]">{product.salesType}</span>
              ) : null}
            </p>
          </div>
          <button
            aria-label={strings.close}
            className="grid size-9 shrink-0 place-items-center rounded-full text-[#697386] hover:bg-[#f1f5f9]"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ✕
            </span>
          </button>
        </div>

        <label className="mt-4 block">
          <span className="text-[12px] font-bold text-[#5b6779]">{strings.codeLabel}</span>
          <input
            autoComplete="off"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-[14px] font-bold uppercase tracking-[0.06em] text-[#0F172A] outline-none focus:border-[#2b4bd0]"
            inputMode="text"
            maxLength={12}
            onChange={(event) => setCode(normalizePartnerCode(event.target.value))}
            placeholder={strings.codePlaceholder}
            value={code}
          />
          <span className="mt-1 block text-[11.5px] leading-5 text-[#98a2b3]">
            {codeOk ? strings.codeHintSet : strings.codeHintEmpty}
          </span>
        </label>

        <div className="mt-3 flex items-start gap-3 rounded-2xl border border-[#e6eaf0] bg-[#fbfcfe] p-3">
          <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-sm">
            <QrPreview value={link} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#98a2b3]">{strings.linkLabel}</p>
            <p className="mt-1 break-all text-[12px] font-bold leading-5 text-[#123a8c]">{link}</p>
            <button
              className="mt-2 inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11.5px] font-bold text-[#334155] hover:border-[#2b4bd0] hover:text-[#1d4ed8]"
              onClick={() => {
                downloadQrPng(link, `bizaito-qr-${product.slug}.png`);
                flash("qr");
              }}
              type="button"
            >
              <span aria-hidden="true">▦</span>
              {status === "qr" ? strings.qrSaved : strings.qrSave}
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            className={`flex min-h-12 items-center justify-center rounded-xl px-4 text-[14.5px] font-black text-white transition ${
              status === "text" ? "bg-[#15803d]" : "bg-[#FF6F0F] hover:brightness-95"
            }`}
            onClick={onCopyText}
            type="button"
          >
            {status === "text" ? strings.copyAllDone : strings.copyAll}
          </button>
          <button
            className={`flex min-h-12 items-center justify-center rounded-xl border px-4 text-[14.5px] font-black transition ${
              status === "link"
                ? "border-[#15803d] bg-[#e8f7ee] text-[#15803d]"
                : "border-[#cbd5e1] bg-white text-[#0F172A] hover:bg-[#f8fafc]"
            }`}
            onClick={onCopyLink}
            type="button"
          >
            {status === "link" ? strings.copyLinkDone : strings.copyLink}
          </button>
        </div>

        <div className="mt-3 rounded-xl bg-[#f8fafc] px-3.5 py-3">
          <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#98a2b3]">{strings.textLabel}</p>
          <p className="mt-1 whitespace-pre-line break-keep text-[12px] leading-6 text-[#475569]">{promoText}</p>
        </div>

        <p className="mt-3 text-[11.5px] leading-5 text-[#98a2b3]">
          {strings.footerBefore}
          <Link className="font-bold text-[#1d4ed8] underline underline-offset-2" href="/store/partner#partner-join" onClick={onClose}>
            {strings.footerLink}
          </Link>
          {strings.footerAfter}
        </p>
      </div>
    </div>
  );

  return mounted ? createPortal(dialog, document.body) : dialog;
}
