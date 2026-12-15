"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** 입금 확인 — 누르면 서버가 주문의 팩으로 전용 키를 발급한다. */
export function ConfirmOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/bank/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm", orderId }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error === "order_not_found" ? "주문을 찾지 못했습니다." : "발급에 실패했습니다.");
        return;
      }
      router.refresh();
    } catch {
      setError("연결을 확인해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#123a8c] px-4 text-sm font-bold text-white hover:bg-[#0e2f73] disabled:opacity-60"
        disabled={busy}
        onClick={confirm}
        type="button"
      >
        {busy ? "발급 중..." : "입금 확인 · 키 발급"}
      </button>
      {error ? <span className="text-xs font-semibold text-[#b91c1c]">{error}</span> : null}
    </span>
  );
}

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function cancel() {
    if (!window.confirm("이 주문을 취소 처리할까요? 발급된 키는 그대로 남습니다.")) return;
    setBusy(true);
    try {
      await fetch("/api/bank/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", orderId }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#d5dce7] px-3 text-sm font-semibold text-[#697386] hover:bg-[#f1f5f9] disabled:opacity-60"
      disabled={busy}
      onClick={cancel}
      type="button"
    >
      취소
    </button>
  );
}

/** 주문 없이 입금된 건(전화·현장 판매)을 직접 발급한다. */
export function ManualIssueForm({ offers }: { offers: { id: string; name: string; priceKrw: number }[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [packId, setPackId] = useState(offers[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function issue(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult("");
    try {
      const response = await fetch("/api/bank/admin/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "issue", email: email.trim(), packId }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; key?: { code: string }; error?: string };
      if (!response.ok || !data.ok || !data.key) {
        setError("발급에 실패했습니다.");
        return;
      }
      setResult(data.key.code);
      router.refresh();
    } catch {
      setError("연결을 확인해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={issue}>
      <label className="text-sm font-semibold text-[#334155]">
        이메일
        <input
          className="mt-1 block min-h-11 w-56 rounded-lg border border-[#d5dce7] px-3 text-sm"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="buyer@example.com"
          required
          type="email"
          value={email}
        />
      </label>
      <label className="text-sm font-semibold text-[#334155]">
        팩
        <select
          className="mt-1 block min-h-11 rounded-lg border border-[#d5dce7] px-3 text-sm"
          onChange={(event) => setPackId(event.target.value)}
          value={packId}
        >
          {offers.map((offer) => (
            <option key={offer.id} value={offer.id}>
              {offer.name}
            </option>
          ))}
        </select>
      </label>
      <button
        className="min-h-11 rounded-lg bg-[#123a8c] px-4 text-sm font-bold text-white disabled:opacity-60"
        disabled={busy}
        type="submit"
      >
        {busy ? "발급 중..." : "키 직접 발급"}
      </button>
      {result ? <code className="rounded-lg bg-[#f1f5f9] px-3 py-2 text-sm font-bold text-[#123a8c]">{result}</code> : null}
      {error ? <span className="text-sm font-semibold text-[#b91c1c]">{error}</span> : null}
    </form>
  );
}
