import { resolveAdEligibility, type AdSlot, type AdStatus } from "@/lib/ads/contracts";

export function ArticleAdSlot({ slot, contentStatus, contentType = "NEWS", policyStatus = "ELIGIBLE", isPreview = true }: { slot: AdSlot; contentStatus: string; contentType?: string; policyStatus?: AdStatus; isPreview?: boolean }) {
  const eligibility = resolveAdEligibility({ contentStatus, contentType, policyStatus, isPreview });
  if (!eligibility.eligible) return null;
  return <aside aria-label="광고" data-ad-slot={slot} className="my-8 flex min-h-[90px] w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-5 text-[10px] font-bold tracking-[.12em] text-slate-400">광고 · Advertisement</aside>;
}
