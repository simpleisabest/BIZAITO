import type { Metadata } from "next";
import Link from "next/link";
import { MemberPageShell } from "@/components/my/member-page-shell";
import { requireMemberSession } from "@/lib/member/member-center";
import { distributionRegistry } from "@/lib/distribution/registry";

export const metadata: Metadata = { title: "MY BIZAITO · 채널 연결", robots: { index: false, follow: false } };

export default async function MyDistributionPage() {
  await requireMemberSession("/my/distribution");
  return <MemberPageShell title="내 채널 연결" description="콘텐츠를 어디에 보낼지 준비 상태부터 확인하세요. 실제 연결과 배포는 아직 활성화되지 않았습니다.">
    <section aria-labelledby="distribution-status" className="border-y border-neutral-200 py-6">
      <h2 id="distribution-status" className="text-lg font-semibold">현재 상태</h2>
      <p className="mt-2 text-sm leading-6 text-text-secondary">DEMO / FOUNDATION · OAuth 연결 전이며 실제 외부 배포는 실행되지 않습니다.</p>
      <div className="mt-5 flex flex-wrap gap-2"><Link href="/my/content" className="inline-flex min-h-12 items-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white">내 콘텐츠 확인</Link><Link href="/my/marketing" className="inline-flex min-h-12 items-center rounded-xl border border-neutral-300 px-5 text-sm font-semibold">마케팅 준비</Link><Link href="/help" className="inline-flex min-h-12 items-center px-3 text-sm font-semibold underline underline-offset-4">HELP</Link></div>
    </section>
    <section aria-labelledby="channel-list" className="py-7"><h2 id="channel-list" className="text-lg font-semibold">연결 가능한 채널</h2><div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">{distributionRegistry.slice(0, 19).map((channel) => <article className="flex min-h-16 items-center justify-between gap-4 py-4" key={channel.channel}><div><p className="text-sm font-semibold text-neutral-900">{channel.channel.replaceAll("_", " ")}</p><p className="mt-1 text-xs text-neutral-500">연결 안 됨 · OAuth 준비 필요</p></div><button type="button" disabled className="min-h-11 rounded-xl border border-neutral-200 px-3 text-xs font-semibold text-neutral-500">연결 준비</button></article>)}</div></section>
    <section aria-labelledby="distribution-flow" className="border-t border-neutral-200 py-7"><h2 id="distribution-flow" className="text-lg font-semibold">준비 중인 배포 흐름</h2><ol className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">{["내 콘텐츠 선택", "채널별 자동 재가공", "미리보기", "승인", "연결된 채널 배포", "조회·클릭·유입·전환 분석"].map((step, index) => <li className="grid gap-2 py-4 sm:grid-cols-[2rem_minmax(0,1fr)_auto]" key={step}><span className="text-xs font-semibold text-neutral-400">0{index + 1}</span><span className="text-sm font-semibold text-neutral-800">{step}</span><span className="text-xs text-neutral-500">FOUNDATION</span></li>)}</ol></section>
    <section aria-labelledby="distribution-empty" className="border-l-2 border-neutral-300 py-2 pl-5"><h2 id="distribution-empty" className="text-lg font-semibold">배포 DATA가 아직 없습니다.</h2><p className="mt-2 text-sm leading-6 text-text-secondary">채널 연결과 실제 배포가 활성화된 뒤 조회·클릭·유입·전환을 표시합니다. 가짜 성과는 표시하지 않습니다.</p></section>
  </MemberPageShell>;
}
