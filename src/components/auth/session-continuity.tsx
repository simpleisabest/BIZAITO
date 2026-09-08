"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

export function SessionContinuity({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [refreshFailed, setRefreshFailed] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let hadAuthenticatedSession = initialAuthenticated;
    let active = true;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (session) hadAuthenticatedSession = true;

      // createBrowserClient persists refreshed sessions in its SSR cookie
      // storage. Re-posting the same tokens to /auth/session here would issue a
      // second set of auth cookies on every refresh and can amplify stale
      // localhost cookie chunks. The request-boundary client reads the fresh
      // cookie on the next navigation.
      if (event === "TOKEN_REFRESHED" && session) setRefreshFailed(false);

      if (event === "SIGNED_OUT" && hadAuthenticatedSession) {
        setRefreshFailed(true);
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [initialAuthenticated]);

  if (!refreshFailed) return null;

  const next = typeof window === "undefined"
    ? "/my"
    : `${window.location.pathname}${window.location.search}`;

  return <div role="alert" className="fixed inset-x-3 top-3 z-[100] mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950 shadow-xl sm:inset-x-6">
    <span>로그인 세션을 안전하게 갱신하지 못했습니다. 다시 로그인해 주세요.</span>
    <Link className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-slate-950 px-4 font-black text-white" href={`/login?reason=session_expired&next=${encodeURIComponent(next)}`}>재로그인</Link>
  </div>;
}
