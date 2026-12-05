"use client";

import { useState } from "react";
import Link from "next/link";

import { formatKrw, storeMeta } from "@/config/store";

type OrderView = {
  orderNo: string;
  status: string;
  amountKrw: number;
  buyerName: string;
  buyerEmail: string;
  paidAt: string | null;
  createdAt: string;
  items: { sku: string; title: string; quantity: number; amountKrw: number }[];
};

const statusLabel: Record<string, string> = {
  PENDING: "결제 대기",
  PAID: "결제 완료",
  FAILED: "결제 실패",
  CANCELLED: "취소",
  REFUNDED: "환불 완료",
};

export function LookupForm() {
  const [orderNo, setOrderNo] = useState("");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderView | null>(null);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [issuing, setIssuing] = useState(false);

  async function handleLookup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setOrder(null);
    setDownloadUrl("");
    try {
      const params = new URLSearchParams({ orderNo: orderNo.trim(), email: email.trim() });
      const response = await fetch(`/api/store/orders/lookup?${params.toString()}`);
      const payload = (await response.json()) as { ok?: boolean; order?: OrderView; message?: string };
      if (!response.ok || !payload.ok || !payload.order) {
        setError(payload.message ?? "주문을 찾지 못했습니다.");
        return;
      }
      setOrder(payload.order);
    } catch {
      setError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }

  async function reissue() {
    if (!order) return;
    setIssuing(true);
    setError("");
    try {
      const response = await fetch("/api/store/downloads/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNo: order.orderNo, email: order.buyerEmail }),
      });
      const payload = (await response.json()) as { ok?: boolean; download?: { url: string }; message?: string };
      if (!response.ok || !payload.ok || !payload.download) {
        setError(payload.message ?? "다운로드 링크를 발급하지 못했습니다.");
        return;
      }
      setDownloadUrl(payload.download.url);
    } catch {
      setError("다운로드 링크를 발급하지 못했습니다.");
    } finally {
      setIssuing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[#c2410c]">ORDER LOOKUP</p>
      <h1 className="mt-2 text-2xl font-black tracking-tight text-[#18243a] sm:text-3xl">주문조회</h1>
      <p className="mt-2 text-[13px] leading-6 text-[#697386]">
        주문번호와 결제할 때 입력한 이메일로 확인합니다. 다운로드 링크를 잃어버렸다면 여기서 다시
        발급받으세요.
      </p>

      <form className="mt-6 grid gap-3 rounded-[18px] border border-[#e6eaf0] bg-white p-5" onSubmit={handleLookup}>
        <label className="grid gap-1.5">
          <span className="text-[12px] font-bold text-[#697386]">주문번호</span>
          <input
            className="rounded-xl border border-[#d5dce7] px-4 py-3 text-[14px] uppercase text-[#18243a] focus:border-[#FF6F0F] focus:outline-none focus:ring-2 focus:ring-[#FF6F0F]/25"
            onChange={(event) => setOrderNo(event.target.value)}
            placeholder="A-20261205-XXXXXXXX"
            required
            value={orderNo}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[12px] font-bold text-[#697386]">결제 이메일</span>
          <input
            className="rounded-xl border border-[#d5dce7] px-4 py-3 text-[14px] text-[#18243a] focus:border-[#FF6F0F] focus:outline-none focus:ring-2 focus:ring-[#FF6F0F]/25"
            inputMode="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </label>
        <button
          className="mt-1 w-full rounded-xl bg-[#FF6F0F] py-3.5 text-[15px] font-black text-white hover:brightness-95 disabled:opacity-50"
          disabled={pending}
          type="submit"
        >
          {pending ? "조회 중…" : "주문 확인"}
        </button>
      </form>

      {error ? (
        <p className="mt-4 rounded-xl bg-[#fef2f2] px-4 py-3 text-[12px] leading-5 text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}

      {order ? (
        <section className="mt-5 rounded-[18px] border border-[#e6eaf0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-bold text-[#18243a]">{order.orderNo}</p>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-black ${
                order.status === "PAID"
                  ? "bg-[#eaf8ee] text-[#15803d]"
                  : order.status === "PENDING"
                    ? "bg-[#fff7ef] text-[#b45309]"
                    : "bg-[#fef2f2] text-[#b91c1c]"
              }`}
            >
              {statusLabel[order.status] ?? order.status}
            </span>
          </div>
          <dl className="mt-3 grid gap-1 text-[12px] text-[#697386]">
            <div className="flex justify-between">
              <dt>주문자</dt>
              <dd>{order.buyerName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>결제 이메일</dt>
              <dd className="min-w-0 truncate">{order.buyerEmail}</dd>
            </div>
            <div className="flex justify-between">
              <dt>주문일</dt>
              <dd>{new Date(order.createdAt).toLocaleString("ko-KR")}</dd>
            </div>
            <div className="flex justify-between">
              <dt>결제금액</dt>
              <dd className="font-bold text-[#18243a]">{formatKrw(order.amountKrw)}</dd>
            </div>
          </dl>
          <ul className="mt-3 grid gap-1.5 border-t border-[#eef1f5] pt-3 text-[12px]">
            {order.items.map((item) => (
              <li className="flex justify-between gap-2" key={item.sku}>
                <span className="min-w-0 truncate text-[#697386]">
                  {item.title} × {item.quantity}
                </span>
                <span className="shrink-0 font-semibold text-[#18243a]">{formatKrw(item.amountKrw)}</span>
              </li>
            ))}
          </ul>

          {order.status === "PAID" ? (
            <div className="mt-4">
              {downloadUrl ? (
                <a
                  className="flex w-full items-center justify-center rounded-xl bg-[#FF6F0F] py-3.5 text-[14px] font-black text-white"
                  href={downloadUrl}
                >
                  새 다운로드 링크 열기
                </a>
              ) : (
                <button
                  className="w-full rounded-xl bg-[#FF6F0F] py-3.5 text-[14px] font-black text-white hover:brightness-95 disabled:opacity-50"
                  disabled={issuing}
                  onClick={reissue}
                  type="button"
                >
                  {issuing ? "발급 중…" : "다운로드 링크 재발급"}
                </button>
              )}
              <p className="mt-2 text-center text-[11px] leading-5 text-[#8290a8]">
                링크는 발급 후 {storeMeta.downloadHours}시간 동안 {storeMeta.downloadMaxUses}회까지 열립니다.
              </p>
            </div>
          ) : null}

          {order.status === "PENDING" ? (
            <p className="mt-3 rounded-lg bg-[#fff7ef] px-3 py-2 text-[12px] leading-5 text-[#8a5a2b]">
              아직 결제가 확인되지 않았습니다. 결제를 마쳤다면 잠시 후 다시 조회해 주세요.
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="mt-6 rounded-xl border border-[#e6eaf0] bg-white px-4 py-3 text-[12px] leading-6 text-[#697386]">
        주문번호를 잊었다면 결제 이메일로 문의해 주세요.{" "}
        <a className="font-semibold text-[#c2410c] underline underline-offset-2" href={`mailto:${storeMeta.supportEmail}`}>
          {storeMeta.supportEmail}
        </a>{" "}
        <br />
        <Link className="font-semibold text-[#697386] underline underline-offset-2" href="/store">
          스토어로 돌아가기
        </Link>
      </div>
    </div>
  );
}
