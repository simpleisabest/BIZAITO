"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as PortOne from "@portone/browser-sdk/v2";

import { formatKrw, storeMeta } from "@/config/store";
import type { StoreOrder, StorePaymentMode } from "@/lib/store/domain";

type Props = {
  order: Pick<StoreOrder, "orderNo" | "amountKrw" | "buyerName" | "buyerEmail" | "buyerPhone" | "items">;
  orderName: string;
  mode: StorePaymentMode;
  storeId: string;
  channelKey: string;
  /** 주문서에서 넘어오면 결제창을 한 번 자동으로 연다. */
  autoStart?: boolean;
  /** 테스트 환경 채널로 연결되어 있으면 화면에 알린다. */
  testChannel?: boolean;
};

export function PaymentPanel({
  order,
  orderName,
  mode,
  storeId,
  channelKey,
  autoStart = false,
  testChannel = false,
}: Props) {
  const startedRef = useRef(false);
  const router = useRouter();
  const [payMethod, setPayMethod] = useState<"CARD" | "EASY_PAY" | "TRANSFER" | "VIRTUAL_ACCOUNT">("CARD");
  // 5만 원 이상 카드 결제는 할부(일시불~12개월)를 막지 않는다. 개월·무이자 여부는 카드사 기준으로 결제창에서 고른다.
  const installmentAllowed = payMethod === "CARD" && order.amountKrw >= 50_000;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function startTestPayment() {
    const prepareResponse = await fetch("/api/store/payments/prepare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNo: order.orderNo }),
    });
    const prepared = (await prepareResponse.json()) as { ok?: boolean; paymentId?: string; message?: string };
    if (!prepareResponse.ok || !prepared.ok || !prepared.paymentId) {
      throw new Error(prepared.message ?? "결제를 준비하지 못했습니다.");
    }
    const verifyResponse = await fetch("/api/store/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNo: order.orderNo, paymentId: prepared.paymentId }),
    });
    const verified = (await verifyResponse.json()) as { ok?: boolean; message?: string };
    if (!verifyResponse.ok || !verified.ok) {
      throw new Error(verified.message ?? "테스트 결제를 완료하지 못했습니다.");
    }
    router.push(`/store/complete/${order.orderNo}?paymentId=${encodeURIComponent(prepared.paymentId)}`);
  }

  async function startLivePayment() {
    const prepareResponse = await fetch("/api/store/payments/prepare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNo: order.orderNo }),
    });
    const prepared = (await prepareResponse.json()) as { ok?: boolean; paymentId?: string; message?: string };
    if (!prepareResponse.ok || !prepared.ok || !prepared.paymentId) {
      throw new Error(prepared.message ?? "결제를 준비하지 못했습니다.");
    }

    const response = await PortOne.requestPayment({
      storeId,
      channelKey,
      paymentId: prepared.paymentId,
      orderName,
      totalAmount: order.amountKrw,
      currency: "KRW",
      payMethod,
      customer: {
        fullName: order.buyerName,
        email: order.buyerEmail,
        ...(order.buyerPhone ? { phoneNumber: order.buyerPhone } : {}),
      },
      ...(installmentAllowed ? { card: { useInstallment: true } } : {}),
      redirectUrl: `${window.location.origin}/store/complete/${order.orderNo}`,
      windowType: { pc: "IFRAME", mobile: "REDIRECTION" },
      noticeUrls: [`${window.location.origin}/api/store/webhook`],
    });

    if (response?.code) {
      throw new Error(response.message ?? "결제가 취소되었거나 실패했습니다.");
    }
    const paymentId = response?.paymentId ?? prepared.paymentId;
    router.push(`/store/complete/${order.orderNo}?paymentId=${encodeURIComponent(paymentId)}`);
  }

  async function handlePay() {
    setPending(true);
    setError("");
    try {
      if (mode === "test") await startTestPayment();
      else await startLivePayment();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "결제 중 오류가 발생했습니다.");
    } finally {
      setPending(false);
    }
  }

  // 주문서에서 넘어온 경우 결제창을 한 번 자동으로 연다(브라우저가 막으면 버튼으로 진행).
  // 효과 본문에서는 상태를 바꾸지 않도록 다음 틱으로 미룬다.
  useEffect(() => {
    if (!autoStart || mode === "unavailable") return;
    const timer = window.setTimeout(() => {
      if (startedRef.current) return;
      startedRef.current = true;
      void handlePay();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 최초 1회만 자동 실행한다.
  }, [autoStart, mode]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[#c2410c]">PAYMENT</p>
      <h1 className="mt-2 text-2xl font-black tracking-tight text-[#18243a] sm:text-3xl">주문 확인 · 결제</h1>
      <p className="mt-2 text-[13px] text-[#697386]">
        주문번호 <strong className="font-bold text-[#18243a]">{order.orderNo}</strong>
      </p>

      {testChannel ? (
        <p className="mt-4 rounded-xl border border-[#f0c9a8] bg-[#fff7ef] px-4 py-3 text-[12px] leading-5 text-[#8a5a2b]">
          <strong className="text-[#b64b00]">테스트 결제 채널</strong>입니다. 카드사 결제창은 실제로 열리지만
          청구되지 않는 사전검수용 테스트 결제입니다.
        </p>
      ) : null}
      {mode === "test" ? (
        <p className="mt-4 rounded-xl border border-[#f0c9a8] bg-[#fff7ef] px-4 py-3 text-[12px] leading-5 text-[#8a5a2b]">
          <strong className="text-[#b64b00]">테스트 모드</strong>입니다. 실제 결제가 발생하지 않으며, 흐름
          검수를 위해 결제 완료로 처리됩니다.
        </p>
      ) : null}
      {mode === "unavailable" ? (
        <p className="mt-4 rounded-xl border border-[#f3c7c7] bg-[#fef2f2] px-4 py-3 text-[12px] leading-5 text-[#b91c1c]">
          결제 연동 준비 중입니다.{" "}
          <a className="font-bold underline underline-offset-2" href={`mailto:${storeMeta.supportEmail}`}>
            {storeMeta.supportEmail}
          </a>
          로 문의해 주세요.
        </p>
      ) : null}

      <section className="mt-5 rounded-[18px] border border-[#e6eaf0] bg-white p-5">
        <h2 className="text-[15px] font-black text-[#18243a]">주문 상품</h2>
        <ul className="mt-3 grid gap-2">
          {order.items.map((item) => (
            <li className="flex items-start justify-between gap-3 text-[13px]" key={item.sku}>
              <span className="min-w-0">
                <span className="block font-semibold text-[#18243a]">{item.title}</span>
                <span className="text-[11px] text-[#8290a8]">
                  {item.sku} · {item.quantity}개
                </span>
              </span>
              <span className="shrink-0 font-bold text-[#18243a]">{formatKrw(item.amountKrw)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-[#eef1f5] pt-3">
          <span className="text-[13px] font-bold text-[#18243a]">총 결제금액</span>
          <span className="text-[22px] font-black text-[#18243a]">{formatKrw(order.amountKrw)}</span>
        </div>
      </section>

      <section className="mt-4 rounded-[18px] border border-[#e6eaf0] bg-white p-5">
        <h2 className="text-[15px] font-black text-[#18243a]">주문자</h2>
        <dl className="mt-3 grid gap-1 text-[13px] text-[#697386] sm:grid-cols-2">
          <div className="flex gap-2">
            <dt className="font-semibold text-[#8290a8]">이름</dt>
            <dd className="text-[#18243a]">{order.buyerName}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-semibold text-[#8290a8]">이메일</dt>
            <dd className="min-w-0 truncate text-[#18243a]">{order.buyerEmail}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-4 rounded-[18px] border border-[#e6eaf0] bg-white p-5">
        <h2 className="text-[15px] font-black text-[#18243a]">결제 수단</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(
            [
              { value: "CARD", label: "신용·체크카드" },
              { value: "EASY_PAY", label: "간편결제" },
              { value: "TRANSFER", label: "실시간 계좌이체" },
              { value: "VIRTUAL_ACCOUNT", label: "가상계좌(무통장)" },
            ] as const
          ).map((option) => (
            <button
              aria-pressed={payMethod === option.value}
              className={`rounded-xl border px-4 py-3 text-[13px] font-bold transition ${
                payMethod === option.value
                  ? "border-[#FF6F0F] bg-[#fff7ef] text-[#c2410c]"
                  : "border-[#e6eaf0] bg-white text-[#697386] hover:border-[#d5dce7]"
              }`}
              key={option.value}
              onClick={() => setPayMethod(option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-5 text-[#8290a8]">
          간편결제는 계약된 PG 채널에서 지원하는 수단(카카오페이·토스페이 등)만 표시됩니다.
          실시간 계좌이체·가상계좌는 결제대행사(KG이니시스) 계약에서 활성화된 경우에 열리며, 입금 확인 후 현금영수증을 발급합니다.
        </p>
        {installmentAllowed ? (
          <p className="mt-2 rounded-xl bg-[#fbfcfe] px-4 py-3 text-[11px] leading-5 text-[#697386]">
            <strong className="font-bold text-[#18243a]">할부 안내</strong> · 5만 원 이상 카드 결제는 일시불부터 12개월까지 할부를 고를 수 있습니다.
            카드사별 무이자 할부가 적용될 수 있고, 개월 수와 무이자 여부는 결제창에서 확인하실 수 있습니다.
          </p>
        ) : null}
      </section>

      {error ? (
        <p className="mt-4 rounded-xl bg-[#fef2f2] px-4 py-3 text-[12px] leading-5 text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}

      <button
        className="mt-5 w-full rounded-xl bg-[#FF6F0F] py-4 text-[16px] font-black text-white shadow-[0_8px_20px_rgba(255,111,15,0.28)] hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={pending || mode === "unavailable"}
        onClick={handlePay}
        type="button"
      >
        {pending ? "결제 진행 중…" : mode === "test" ? "테스트 결제 완료 처리" : `${formatKrw(order.amountKrw)} 결제하기`}
      </button>

      <ul className="mt-4 grid gap-1.5 rounded-xl bg-[#fbfcfe] px-4 py-3 text-[11px] leading-5 text-[#697386]">
        <li>· 결제 확인 후 다운로드 링크가 열립니다(24시간 · {storeMeta.downloadMaxUses}회).</li>
        <li>· 파일을 내려받기 전에는 7일 이내 전액 환불됩니다.</li>
        <li>
          · 결제 문의:{" "}
          <Link className="font-semibold text-[#c2410c] underline underline-offset-2" href="/store/orders/lookup">
            주문조회
          </Link>{" "}
          또는 {storeMeta.supportEmail}
        </li>
      </ul>
    </div>
  );
}
