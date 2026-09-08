"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { capabilities, launcherInitialCapabilityIds, type Capability } from "@/config/capabilities";

const FAVORITES_KEY = "bizaito:smart-launcher:favorites:v1";

export function SmartLauncher() {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const initialApps = useMemo(() => launcherInitialCapabilityIds.map((id) => capabilities.find((item) => item.id === id)).filter((item): item is Capability => Boolean(item)), []);
  const favoriteApps = favorites.map((id) => capabilities.find((item) => item.id === id)).filter((item): item is Capability => Boolean(item));

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) ?? "[]");
      if (Array.isArray(stored)) queueMicrotask(() => setFavorites(stored.filter((id): id is string => typeof id === "string" && capabilities.some((item) => item.id === id))));
    } catch { /* Invalid local browser data is treated as an empty favorite list. */ }
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };
  const toggleFavorite = (id: string) => updateFavorites(favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id]);
  const moveFavorite = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= favorites.length) return;
    const next = [...favorites];
    [next[index], next[target]] = [next[target], next[index]];
    updateFavorites(next);
  };

  return <>
    <button ref={triggerRef} type="button" onClick={() => setOpen(true)} aria-label="내 BIZAITO Smart Launcher 열기" aria-expanded={open} aria-controls="smart-launcher-panel" className="grid size-10 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-800 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500">
      <LauncherGlyph />
    </button>
    {open ? <div className="fixed inset-0 z-[80]">
      <button type="button" className="absolute inset-0 bg-slate-950/30" aria-label="Smart Launcher 닫기" onClick={() => { setOpen(false); triggerRef.current?.focus(); }} />
      <section id="smart-launcher-panel" role="dialog" aria-modal="true" aria-labelledby="smart-launcher-title" className="absolute inset-x-0 bottom-0 top-16 overflow-y-auto rounded-t-3xl border border-neutral-200 bg-white p-5 shadow-lg sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-16 sm:max-h-[calc(100dvh-5rem)] sm:w-[430px] sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <div><p className="text-xs font-semibold tracking-[.14em] text-neutral-500">SMART LAUNCHER</p><h2 id="smart-launcher-title" className="mt-1 text-xl font-semibold">내 BIZAITO</h2></div>
          <button ref={closeRef} type="button" aria-label="Smart Launcher 닫기" onClick={() => { setOpen(false); triggerRef.current?.focus(); }} className="grid size-11 place-items-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">×</button>
        </div>

        <LauncherSection title="즐겨찾기" note="이 브라우저에 저장됩니다.">
          {favoriteApps.length ? <AppGrid apps={favoriteApps} favorites={favorites} onToggle={toggleFavorite} onMove={moveFavorite} /> : <EmptyState>별을 눌러 자주 쓰는 기능을 추가하세요.</EmptyState>}
        </LauncherSection>
        <LauncherSection title="자주 사용"><EmptyState>사용 기록 연결 전입니다. 임의 순위를 만들지 않습니다.</EmptyState></LauncherSection>
        <LauncherSection title="최근 작업"><EmptyState>저장된 최근 작업 연결 전입니다.</EmptyState></LauncherSection>
        <LauncherSection title="추천" note="RECOMMENDED · 기본 추천">
          <AppGrid apps={initialApps} favorites={favorites} onToggle={toggleFavorite} />
        </LauncherSection>
        <LauncherSection title="전체 기능" note="필요할 때만 펼칩니다.">
          <button type="button" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)} className="min-h-11 w-full rounded-xl border border-border px-4 text-sm font-extrabold hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{showAll ? "전체 기능 접기" : "전체 기능 보기"}</button>
          {showAll ? <div className="mt-3"><AppGrid apps={capabilities} favorites={favorites} onToggle={toggleFavorite} /></div> : null}
        </LauncherSection>
      </section>
    </div> : null}
  </>;
}

function LauncherSection({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <section className="mt-7" aria-labelledby={`launcher-${title}`}><div className="mb-3 flex items-baseline justify-between gap-3"><h3 id={`launcher-${title}`} className="text-sm font-extrabold">{title}</h3>{note ? <p className="text-[11px] text-muted-foreground">{note}</p> : null}</div>{children}</section>;
}

function AppGrid({ apps, favorites, onToggle, onMove }: { apps: readonly Capability[]; favorites: string[]; onToggle: (id: string) => void; onMove?: (index: number, direction: -1 | 1) => void }) {
  return <ul className="grid grid-cols-3 gap-2">{apps.map((app, index) => <li key={app.id} className="relative min-w-0 rounded-2xl border border-border bg-background p-2 text-center">
    <button type="button" onClick={() => onToggle(app.id)} aria-label={`${app.displayName} ${favorites.includes(app.id) ? "즐겨찾기 제거" : "즐겨찾기 추가"}`} aria-pressed={favorites.includes(app.id)} className="absolute right-1 top-1 grid size-8 place-items-center rounded-full text-sm text-muted-foreground hover:bg-primary-soft hover:text-primary">{favorites.includes(app.id) ? "★" : "☆"}</button>
    <Link href={app.route} className="flex min-h-24 flex-col items-center justify-center rounded-xl px-1 pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      <span className="grid size-10 place-items-center rounded-xl bg-neutral-100 text-xs font-bold uppercase text-neutral-700" aria-hidden="true">{app.icon.slice(0, 2)}</span>
      <span className="mt-2 line-clamp-2 text-xs font-bold">{app.displayName}</span>
      {app.availability !== "available" ? <span className="mt-1 text-[9px] font-bold text-muted-foreground">{app.availability === "coming_soon" ? "준비 중" : "PREVIEW"}</span> : null}
    </Link>
    {onMove ? <div className="mt-1 flex justify-center gap-1"><button type="button" disabled={index === 0} onClick={() => onMove(index, -1)} aria-label={`${app.displayName} 앞으로 이동`} className="size-8 disabled:opacity-25">←</button><button type="button" disabled={index === apps.length - 1} onClick={() => onMove(index, 1)} aria-label={`${app.displayName} 뒤로 이동`} className="size-8 disabled:opacity-25">→</button></div> : null}
  </li>)}</ul>;
}

function EmptyState({ children }: { children: React.ReactNode }) { return <p className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm leading-6 text-muted-foreground">{children}</p>; }
function LauncherGlyph() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">{[5,12,19].flatMap((x) => [5,12,19].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" />))}</svg>; }
