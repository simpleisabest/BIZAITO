"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { ConversionLink } from "@/components/conversion/conversion-link";
import { dispatchProductEvent } from "@/lib/analytics/client-events";
import { getConversionCta, inferConversionContext, type ConversionAudience } from "@/lib/conversion/cta-engine";
import { createClient } from "@/lib/supabase/client";

const values = ["정보", "데이터", "사람", "비즈니스"] as const;

export function GlobalConversionCTA({ audience, variant = "section" }: { audience: ConversionAudience; variant?: "section" | "sticky" }) {
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);
  const [hasValidSession, setHasValidSession] = useState(audience !== "ANONYMOUS");
  const context = inferConversionContext(pathname);
  const cta = useMemo(() => getConversionCta(audience, context), [audience, context]);
  const storageKey = "bizaito:global-cta-dismissed";
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (variant === "sticky" && sessionStorage.getItem(storageKey) === "1") queueMicrotask(() => setDismissed(true));
    dispatchProductEvent("cta_impression", { cta_id: `global_${variant}`, cta_position: variant, audience, context });
  }, [audience, context, variant]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setHasValidSession(Boolean(data.user)); });
    const { data } = supabase.auth.onAuthStateChange(() => {
      queueMicrotask(() => { void supabase.auth.getUser().then(({ data: userData }) => setHasValidSession(Boolean(userData.user))); });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [supabase]);

  if (hasValidSession) return null;

  if (variant === "sticky") {
    const isHome = pathname === "/" || /^\/[a-z]{2}(?:-[A-Z]{2})?$/.test(pathname);
    const isCommunity = /\/[a-z]{2}(?:-[A-Z]{2})?\/community(?:\/|$)/.test(pathname) || pathname === "/community";
    if (dismissed || isHome || isCommunity || pathname.startsWith("/login") || pathname.startsWith("/signup")) return null;
    return <aside aria-label="BIZAITO 시작 안내" className="global-conversion-sticky fixed bottom-3 left-3 z-30 hidden min-w-0 items-center gap-3 overflow-hidden rounded-2xl border border-blue-200 bg-white/95 p-3 shadow-[0_14px_40px_rgba(15,23,42,.18)] backdrop-blur sm:flex sm:w-auto md:bottom-6 md:left-6">
      <p className="hidden min-w-0 flex-1 text-sm font-black text-slate-900 min-[360px]:block">{audience === "ANONYMOUS" ? "BIZAITO 무료 시작" : cta.primaryLabel}</p>
      <ConversionLink href={cta.primaryHref} ctaId="global_sticky" position="global_sticky" className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-orange-500 px-4 text-sm font-black text-white hover:bg-orange-600">시작하기</ConversionLink>
      <button type="button" aria-label="시작 안내 닫기" className="grid size-11 shrink-0 place-items-center rounded-xl text-slate-500 hover:bg-slate-100" onClick={() => { sessionStorage.setItem(storageKey, "1"); setDismissed(true); }}>×</button>
    </aside>;
  }

  return <section aria-labelledby="global-conversion-title" className="mx-auto my-12 w-[calc(100%-2rem)] max-w-6xl overflow-hidden rounded-3xl border border-blue-200 bg-[linear-gradient(135deg,#071d49_0%,#173b9b_58%,#6d3bd1_100%)] px-5 py-8 text-white shadow-[0_24px_60px_rgba(30,64,175,.18)] sm:px-8 sm:py-10">
    <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
      <div><p className="text-xs font-black tracking-[.18em] text-blue-200">{cta.eyebrow}</p><h2 id="global-conversion-title" className="mt-3 max-w-3xl text-2xl font-black leading-tight sm:text-3xl">{cta.headline}</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">{cta.description}</p><ol aria-label="BIZAITO 가치 흐름" className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold text-white">{values.map((value, index) => <li key={value} className="flex items-center gap-2"><span className="rounded-full border border-white/25 bg-white/10 px-3 py-2">{value}</span>{index < values.length - 1 && <span aria-hidden="true" className="text-orange-300">→</span>}</li>)}</ol></div>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row lg:flex-col"><ConversionLink href={cta.primaryHref} ctaId="global_primary" position="page_end" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-orange-500 px-6 text-sm font-black text-white shadow-lg hover:bg-orange-600">{cta.primaryLabel}</ConversionLink><ConversionLink href={cta.secondaryHref} ctaId="global_secondary" position="page_end" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 bg-white/10 px-6 text-sm font-bold text-white hover:bg-white/20">{cta.secondaryLabel}</ConversionLink><p className="text-center text-[11px] font-semibold text-blue-100">무료 회원가입 · 필요한 기능부터 시작</p></div>
    </div>
  </section>;
}
