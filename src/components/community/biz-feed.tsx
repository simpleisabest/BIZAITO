"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { bizFeedFilters, bizFeedItems, canPromoteContent, type BizFeedFilter, type BizFeedItem } from "@/lib/content/biz-feed";
import { contentActionNames, createContentEvent, type ContentActionName } from "@/lib/content/contracts";
import { trackMeasurement } from "@/lib/analytics/tracking-manager";

const stateKey = "bizaito:biz-feed-state";
type SavedState = { filter: BizFeedFilter; tab: "feed"; scrollY: number };

export function BizFeed({ viewerUserId = null }: { viewerUserId?: string | null }) {
  const [filter, setFilter] = useState<BizFeedFilter>("전체");
  const [notice, setNotice] = useState("");
  const items = useMemo(() => filter === "전체" ? bizFeedItems : bizFeedItems.filter((item) => item.kind === filter), [filter]);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(stateKey) ?? "null") as SavedState | null;
      if (saved?.tab === "feed" && bizFeedFilters.includes(saved.filter)) {
        requestAnimationFrame(() => {
          setFilter(saved.filter);
          requestAnimationFrame(() => scrollTo({ top: saved.scrollY, behavior: "instant" }));
        });
      }
    } catch { /* invalid browser state is ignored */ }
  }, []);

  const persist = (nextFilter = filter) => sessionStorage.setItem(stateKey, JSON.stringify({ filter: nextFilter, tab: "feed", scrollY } satisfies SavedState));
  const action = (item: BizFeedItem, name: ContentActionName) => {
    createContentEvent(item.id, name === "promote" ? "ad_click" : name, { category: item.kind });
    trackMeasurement(name === "promote" ? "ad_click" : name, { content_id: item.id, category: item.kind });
    setNotice(name === "promote" ? "광고하기는 작성자 확인과 승인된 광고 정책 연결 전에는 실행되지 않습니다." : `${labelFor(name)} 기록은 저장소 승인 전 이 브라우저 화면에서만 안내합니다.`);
  };

  return <section aria-labelledby="biz-feed-title" className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6"><div className="flex items-end justify-between gap-3"><div><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">BIZ COMMUNITY</p><h2 id="biz-feed-title" className="mt-2 text-2xl font-semibold text-neutral-950">BIZ FEED</h2></div><span className="text-xs text-neutral-500">검증된 기존 경로 통합</span></div><div role="tablist" aria-label="BIZ FEED 필터" className="mt-5 flex gap-2 overflow-x-auto pb-2">{bizFeedFilters.map((item) => <button key={item} role="tab" aria-selected={filter === item} onClick={() => { setFilter(item); persist(item); }} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${filter === item ? "border-neutral-950 bg-neutral-950 text-white" : "border-neutral-200 bg-white text-neutral-700"}`}>{item}</button>)}</div><p role="status" aria-live="polite" className="min-h-6 text-xs text-neutral-500">{notice}</p><div className="divide-y divide-neutral-200 border-y border-neutral-200">{items.map((item) => <article key={item.id} className="grid gap-4 py-6 sm:grid-cols-[7rem_minmax(0,1fr)]"><div className="flex min-h-24 items-center justify-center rounded-xl bg-neutral-100 text-xs font-semibold text-neutral-500">{item.kind}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-neutral-500">{item.kind}</span>{item.status ? <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-semibold">{item.status}</span> : null}</div><Link href={item.href} onClick={() => persist()} className="group mt-2 block"><h3 className="text-lg font-semibold text-neutral-950 group-hover:underline">{item.title}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{item.summary}</p><p className="mt-3 text-xs text-neutral-500">{item.meta}</p></Link><div className="mt-4 flex flex-wrap gap-1" aria-label={`${item.title} 콘텐츠 행동`}>{contentActionNames.filter((name) => name !== "promote" || canPromoteContent(item, viewerUserId)).map((name) => <button key={name} type="button" onClick={() => action(item, name)} className={`min-h-11 rounded-lg px-3 text-xs font-semibold ${name === "need" ? "bg-neutral-950 text-white" : "text-neutral-600 hover:bg-neutral-100"}`}>{labelFor(name)}</button>)}</div></div></article>)}</div></section>;
}

function labelFor(name: ContentActionName) { return ({ like: "좋아요", comment: "댓글", save: "저장", share: "공유", need: "나도 필요해요", promote: "광고하기" } as const)[name]; }
