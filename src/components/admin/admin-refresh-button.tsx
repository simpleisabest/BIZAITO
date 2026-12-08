"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/** 커맨드 센터의 실측 카드 새로고침. 서버 컴포넌트를 다시 렌더한다. */
export function AdminRefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [clicked, setClicked] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        setClicked(true);
        startTransition(() => router.refresh());
        window.setTimeout(() => setClicked(false), 1200);
      }}
      disabled={pending}
      className="inline-flex min-h-8 items-center rounded-full border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-60"
      aria-label="접속 통계 새로고침"
    >
      {pending || clicked ? "새로 읽는 중…" : "새로고침"}
    </button>
  );
}
