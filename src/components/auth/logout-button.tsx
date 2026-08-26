"use client";

import { useState } from "react";

export function LogoutButton() {
  const [isPending, setIsPending] = useState(false);

  return (
    <form action="/auth/logout" method="post" onSubmit={() => setIsPending(true)}>
      <button
        className="interactive-button inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border-strong bg-white px-4 text-sm font-bold text-foreground hover:border-primary hover:text-primary disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "로그아웃 중..." : "로그아웃"}
      </button>
    </form>
  );
}
