"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { formatKrw, storeMeta } from "@/config/store";
import type { StoreOrderStatus, StorePaymentMode } from "@/lib/store/domain";

import { AffiliateCopyButton } from "./seller-product-actions";

type DownloadInfo = { url: string; expiresAt: string; maxUses: number };

type Props = {
  orderNo: string;
  status: StoreOrderStatus;
  amountKrw: number;
  items: { sku: string; title: string; quantity: number; amountKrw: number }[];
  buyerEmail: string;
  hasDownload: boolean;
  mode: StorePaymentMode;
  paymentId?: string;
  redirectError?: string;
  initialDownload?: DownloadInfo | null;
  /** 테스트 결제(테스트 채널 포함) — 실제 청구·실상품 발송 없음. */
  isTest?: boolean;
  /** 결제 완료 화면에서 '추천 링크 복사'를 띄울 상품·요율. */
  affiliate?: { slug: string; rate: number } | null;
};

export function PaymentResult({
  orderNo,
  status,
  amountKrw,
  items,
  buyerEmail,
  hasDownload,
  mode,
  paymentId,
  redirectError,
  initialDownload = null,
  isTest = false,
  affiliate = null,
}: Props) {
  const verified = useRef(false);
  const [phase, setPhase] = useState<"checking" | "paid" | "waiting" | "failed">(
    status === "PAID" ? "paid" : redirectError ? "failed" : mode === "unavailable" ? "waiting" : "checking",
  );
  const [message, setMessage] = useState(
    redirectError ??
      (mode === "unavailable" ? "결제 확인이 지연되고 있습니다. 주문조회에서 상태를 확인해 주세요." : ""),
  );
  const [download, setDownload] = useState<DownloadInfo | null>(initialDownload);
  const [issuing, setIssuing] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    if (status === "PAID" || mode === "unavailable" || redirectError || verified.current) return;
    verified.current = true;

    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/store/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNo, paymentId }),
        });
        const payload = (await response.json()) as {
          ok?: boolean;
          message?: string;
          download?: DownloadInfo | null;
          emailSent?: boolean;
        };
        if (cancelled) return;
        if (!response.ok || !payload.ok) {
          setPhase("waiting");
          setMessage(payload.message ?? "아직 결제가 확인되지 않았습니다.");
          return;
        }
        setPhase("paid");
        setDownload(payload.download ?? null);
        setEmailSent(Boolean(payload.emailSent));      } catch {
        if (!cancelled) {
          setPhase("waiting");
          setMessage("결제 확인 중 오류가 발생했습니다. 잠시 후 주문조회에서 확인해 주세요.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mode, orderNo, paymentId, redirectError, status]);

  async function issueDownload() {
    setIssuing(true);
    setMessage("");
    try {
      const response = await fetch("/api/store/downloads/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNo }),
      });
      const payload = (await response.json()) as { ok?: boolean; download?: DownloadInfo; message?: string };
      if (!response.ok || !payload.ok || !payload.download) {
        setMessage(payload.message ?? "다운로드 링크를 발급하지 못했습니다.");
        return;
      }
      setDownload(payload.download);
      window.location.assign(payload.download.url);
    } catch {
      setMessage("다운로드 링크를 발급하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIssuing(false);
    }
  }

  if (phase === "checking") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#ffe1cc] border-t-[#FF6F0F]" />
        <h1 className="mt-5 text-xl font-black text-[#18243a]">결제를 확인하고 있습니다</h1>
        <p className="mt-2 text-[13px] text-[#697386]">잠시만 기다려 주세요. 창을 닫지 마세요.</p>
      </div>
    );
  }

  if (phase === "paid") {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-[22px] border border-[#e6eaf0] bg-white p-6 sm:p-8">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-[11px] font-black ${
              isTest ? "bg-[#fff7e6] text-[#b45309]" : "bg-[#eaf8ee] text-[#15803d]"
            }`}
          >
            {isTest ? "테스트 결제" : "결제 완료"}
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-[#18243a]">
            {isTest
              ? "테스트 결제가 완료되었습니다"
              : hasDownload
                ? "결제가 완료되었습니다"
                : "신청이 접수되었습니다"}
          </h1>
          <p className="mt-2 text-[13px] leading-6 text-[#697386]">
            주문번호 <strong className="font-bold text-[#18243a]">{orderNo}</strong> · {buyerEmail}
            <br />
            {isTest
              ? "사전검수용 테스트 결제입니다. 실제 카드 청구와 상품 발송은 이루어지지 않습니다."
              : hasDownload
                ? "아래 버튼으로 전자책을 바로 받으세요. 링크는 24시간 동안 3회까지 열립니다."
                : "1영업일 안에 일정 안내를 보내 드립니다. 문의는 주문조회 또는 이메일로 접수해 주세요."}
          </p>

          {isTest ? (
            <p className="mt-4 rounded-xl border border-[#f0c9a8] bg-[#fff7ef] px-4 py-3 text-[12px] leading-5 text-[#8a5a2b]">
              <strong className="text-[#b64b00]">테스트 결제 완료 — 실제 청구·실상품 발송 없음</strong>
              <br />
              실매출 집계와 자동 다운로드·메일 발송에서 제외됩니다. 실채널 전환 전까지는 이 화면만 확인하세요.
            </p>
          ) : null}

          <dl className="mt-5 grid gap-1.5 rounded-xl bg-[#fbfcfe] px-4 py-3 text-[13px]">
            {items.map((item) => (
              <div className="flex justify-between gap-2" key={item.sku}>
                <dt className="min-w-0 truncate text-[#697386]">
                  {item.title} × {item.quantity}
                </dt>
                <dd className="shrink-0 font-semibold text-[#18243a]">{formatKrw(item.amountKrw)}</dd>
              </div>
            ))}
            <div className="mt-1 flex justify-between border-t border-[#eef1f5] pt-2">
              <dt className="font-bold text-[#18243a]">결제금액</dt>
              <dd className="text-[17px] font-black text-[#18243a]">{formatKrw(amountKrw)}</dd>
            </div>
          </dl>

          {hasDownload && !isTest ? (
            <div className="mt-5">
              {download ? (
                <a
                  className="flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-4 text-[16px] font-black text-white shadow-[0_8px_20px_rgba(255,111,15,0.26)] hover:brightness-95"
                  href={download.url}
                >
                  전자책 PDF 다운로드
                </a>
              ) : (
                <button
                  className="w-full rounded-xl bg-[#FF6F0F] py-4 text-[16px] font-black text-white shadow-[0_8px_20px_rgba(255,111,15,0.26)] hover:brightness-95 disabled:opacity-50"
                  disabled={issuing}
                  onClick={issueDownload}
                  type="button"
                >
                  {issuing ? "링크 발급 중…" : "전자책 PDF 다운로드"}
                </button>
              )}
              <p className="mt-2 text-center text-[11px] leading-5 text-[#8290a8]">
                {download
                  ? `24시간 · ${download.maxUses}회 · 만료 후 주문조회에서 재발급`
                  : `24시간 · ${storeMeta.downloadMaxUses}회 이용 가능`}
                {emailSent ? " · 결제 이메일로도 보냈습니다" : ""}
              </p>
            </div>
          ) : null}

          {message ? (
            <p className="mt-3 rounded-lg bg-[#fef2f2] px-3 py-2 text-[12px] leading-5 text-[#b91c1c]" role="alert">
              {message}
            </p>
          ) : null}

          {!isTest && affiliate && affiliate.rate > 0 ? (
            <div className="mt-4">
              <AffiliateCopyButton rate={affiliate.rate} slug={affiliate.slug} />
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              className="interactive-button inline-flex flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
              href="/store/orders/lookup"
            >
              주문조회
            </Link>
            <a
              className="interactive-button inline-flex flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
              href={`mailto:${storeMeta.supportEmail}`}
            >
              이메일 문의
            </a>
            <Link
              className="interactive-button inline-flex flex-1 items-center justify-center rounded-xl border border-[#d5dce7] bg-white px-4 py-3 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fc]"
              href="/store"
            >
              스토어로
            </Link>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] leading-5 text-[#8290a8]">
          파일을 내려받은 뒤에는 청약철회가 제한됩니다. 파일 오류·미수신은 {storeMeta.supportEmail}로 알려
          주시면 재발송하거나 환불해 드립니다.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 text-center sm:py-20">
      <h1 className="text-xl font-black text-[#18243a]">
        {phase === "failed" ? "결제를 완료하지 못했습니다" : "결제 확인을 기다리고 있습니다"}
      </h1>
      <p className="mt-2 text-[13px] leading-6 text-[#697386]">
        {message || "잠시 후 주문조회에서 상태를 확인해 주세요."}
      </p>
      <p className="mt-1 text-[12px] text-[#8290a8]">주문번호 {orderNo}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {phase === "failed" ? (
          <Link className="rounded-xl bg-[#FF6F0F] px-5 py-3 text-[13px] font-black text-white" href={`/store/checkout/${orderNo}`}>
            다시 결제
          </Link>
        ) : null}
        <Link className="rounded-xl bg-[#FF6F0F] px-5 py-3 text-[13px] font-black text-white" href="/store/orders/lookup">
          주문조회
        </Link>
        <a
          className="rounded-xl border border-[#d5dce7] bg-white px-5 py-3 text-[13px] font-bold text-[#18243a]"
          href={`mailto:${storeMeta.supportEmail}`}
        >
          이메일 문의
        </a>
      </div>
    </div>
  );
}
