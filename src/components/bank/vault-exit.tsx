"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** 자료실 나가기 — 입장 쿠키만 지우고 랜딩으로 돌아간다. */
export function VaultExitButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function exit() {
    setBusy(true);
    try {
      await fetch("/api/bank/exit", { method: "POST" });
    } finally {
      router.push("/bank");
      router.refresh();
    }
  }

  return (
    <button
      className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#d5dce7] bg-white px-3 text-sm font-bold text-[#697386] hover:bg-[#f1f5f9] disabled:opacity-60"
      disabled={busy}
      onClick={exit}
      type="button"
    >
      {busy ? "나가는 중..." : "나가기"}
    </button>
  );
}
