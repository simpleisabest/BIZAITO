"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** 가진 코드로 자료실에 바로 들어간다. 코드는 서버가 httpOnly 쿠키로 기억한다. */
export function VaultEntryButton({ code, label = "이 코드로 입장" }: { code: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enter() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/bank/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (response.ok) {
        router.push("/bank/vault");
        router.refresh();
        return;
      }
      const data = (await response.json().catch(() => ({}))) as { message?: string };
      setError(data.message || "입장하지 못했습니다.");
    } catch {
      setError("인터넷 연결을 확인해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#123a8c]/25 bg-white px-4 text-sm font-bold text-[#123a8c] hover:bg-[#edf2ff] disabled:opacity-60"
        disabled={busy}
        onClick={enter}
        type="button"
      >
        {busy ? "확인 중..." : label}
      </button>
      {error ? <span className="text-xs font-semibold text-[#b91c1c]">{error}</span> : null}
    </span>
  );
}

/** 로그아웃 — 세션을 지우고 같은 화면을 새로 읽는다. */
export function BankLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/bank/logout", { method: "POST" });
    } finally {
      router.push("/bank");
      router.refresh();
    }
  }

  return (
    <button
      className="inline-flex min-h-10 items-center justify-center rounded-full px-3 text-sm font-bold text-[#697386] hover:bg-[#f1f5f9] hover:text-[#123a8c] disabled:opacity-60"
      disabled={busy}
      onClick={logout}
      type="button"
    >
      로그아웃
    </button>
  );
}
