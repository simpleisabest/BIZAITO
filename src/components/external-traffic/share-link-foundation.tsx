"use client";

import { useState } from "react";
import Link from "next/link";
import { trackMeasurement } from "@/lib/analytics/tracking-manager";
import { buildAttributedDeepLink, type ExternalChannel } from "@/lib/external-traffic/attribution";
import { ConversionLink } from "@/components/conversion/conversion-link";

const channels: readonly [ExternalChannel, string][] = [["naver_blog","Naver Blog"],["youtube","YouTube"],["instagram","Instagram"],["kakao","Kakao"],["center","Center"],["organization","Organization"]];

export function ShareLinkFoundation({ destination, contentId, campaign, locale }: { destination: string; contentId: string; campaign: string; locale: string }) {
  const [channel, setChannel] = useState<ExternalChannel>("naver_blog");
  const [message, setMessage] = useState("");
  async function share() {
    const url = buildAttributedDeepLink(location.origin, destination, { source: channel, medium: channel === "youtube" ? "video" : channel === "center" ? "qr" : channel === "organization" ? "invite" : "organic_content", campaign, content: contentId });
    trackMeasurement("share_created", { source: channel, medium: "organic_content", campaign, content: contentId, landing_page: destination });
    try { if (navigator.share) await navigator.share({ title: document.title, url }); else await navigator.clipboard.writeText(url); setMessage("Deep Link가 준비되었습니다."); } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; setMessage("공유하지 못했습니다. 다시 시도해 주세요."); }
  }
  return <section className="mt-8 rounded-2xl border border-violet-200 bg-violet-50 p-5" aria-labelledby={`share-${contentId}`}><p className="text-xs font-black tracking-[.14em] text-violet-700">EXTERNAL TRAFFIC</p><h2 id={`share-${contentId}`} className="mt-2 text-lg font-black">이 해결 콘텐츠 공유하기</h2><p className="mt-2 text-sm leading-6 text-slate-600">외부 콘텐츠와 가장 가까운 이 페이지로 연결하며, 직접 추천 보상과 Traffic attribution은 분리됩니다.</p><div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap"><ConversionLink href="/signup" ctaId="external_problem_signup" position="external_landing" articleId={contentId} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-orange-500 px-5 font-black text-white">내 문제 해결하기</ConversionLink><label className="sr-only" htmlFor={`channel-${contentId}`}>공유 채널</label><select id={`channel-${contentId}`} value={channel} onChange={event=>setChannel(event.target.value as ExternalChannel)} className="min-h-12 rounded-xl border border-violet-200 bg-white px-3 font-bold">{channels.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button type="button" onClick={share} className="min-h-12 rounded-xl bg-violet-700 px-5 font-black text-white">공유 링크 만들기</button><Link href={`/${locale}/help/getting-started`} onClick={()=>trackMeasurement("related_help_click",{content:contentId})} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-violet-200 bg-white px-5 font-black text-violet-700">BIZAITO가 처음이신가요?</Link></div><p role="status" className="mt-3 min-h-5 text-xs font-bold text-violet-700">{message}</p></section>;
}
