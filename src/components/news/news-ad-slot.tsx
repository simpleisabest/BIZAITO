import type { AdSlot } from "@/lib/ads/contracts";
export type AdProviderAdapter = "DEMO" | "DISABLED";
export function NewsAdSlot({ slot, provider = "DEMO" }: { slot: Extract<AdSlot, "NEWS_TOP" | "NEWS_FEED_MIDDLE" | "ARTICLE_30" | "ARTICLE_70" | "ARTICLE_END">; provider?: AdProviderAdapter }) {
  if (provider === "DISABLED") return null;
  return <aside aria-label="광고" data-ad-slot={slot} data-ad-provider={provider} className="my-6 flex min-h-[88px] w-full max-w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-[10px] font-bold tracking-[.12em] text-slate-400">ADVERTISEMENT · DEMO SLOT</aside>;
}
