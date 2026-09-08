import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";

export const metadata: Metadata = { title: "PARTNER MARKET", description: "상품·교육·서비스·콘텐츠와 판매 파트너를 연결하는 BIZAITO MARKET Foundation" };
const roles = [
  { label: "SELLER", title: "내 상품을 판매하고 싶어요", description: "상품의 품질 근거와 판매 정책을 준비하는 경로를 확인합니다.", href: "/customer-maker", action: "고객 문제부터 확인" },
  { label: "PARTNER", title: "좋은 상품을 소개하고 싶어요", description: "검증된 상품이 연결되기 전에는 판매량·전환·수익을 표시하지 않습니다.", href: "/opportunity-maker", action: "기회 유형 확인" },
] as const;
const help = ["제작자 요율이란?", "판매자 보상이란?", "추천보상이란?", "정산기준금액이란?", "환불 시 어떻게 되나요?"];

export default function MarketPage() {
  return <main className="market-page min-w-0 bg-white py-9 text-neutral-950 sm:py-16"><Container><div className="mx-auto max-w-5xl">
    <header className="max-w-3xl"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">PARTNER MARKET · PREVIEW</p><h1 className="mt-3 break-keep text-3xl font-semibold tracking-tight sm:text-4xl">어떤 방식으로 시장에 참여하고 싶으세요?</h1><p className="mt-4 text-sm leading-7 text-neutral-600 sm:text-base">가격과 요율보다 고객 문제, 품질 근거와 신뢰를 먼저 확인합니다. 실제 상품·거래·성과는 연결 전입니다.</p></header>
    <section aria-labelledby="market-path-title" className="mt-9"><h2 id="market-path-title" className="text-xl font-semibold">참여 경로 선택</h2><div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">{roles.map((role,index)=><article key={role.label} className="grid gap-3 py-6 md:grid-cols-[3rem_minmax(0,1fr)_auto] md:items-center"><span className="text-xs font-semibold text-neutral-400">0{index+1}</span><div><p className="text-xs font-semibold text-neutral-500">{role.label}</p><h3 className="mt-1 text-lg font-semibold">{role.title}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{role.description}</p></div><Link href={role.href} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white">{role.action}</Link></article>)}</div></section>
    <section aria-labelledby="market-products-title" className="mt-9 border-l-2 border-neutral-300 px-5 py-2"><p className="text-xs font-semibold text-amber-700">데이터 부족 · NO VERIFIED PRODUCT DATA</p><h2 id="market-products-title" className="mt-2 text-xl font-semibold">아직 비교할 상품이 없습니다.</h2><p className="mt-2 text-sm leading-6 text-neutral-600">승인된 상품과 판매 근거가 연결되면 품질·권리·정책을 함께 표시합니다. 인기·랭킹·예상수익을 만들지 않습니다.</p><button type="button" disabled className="mt-4 min-h-12 rounded-xl border border-neutral-300 px-4 text-sm font-semibold text-neutral-500 disabled:cursor-not-allowed">상품 비교 · 준비 중</button></section>
    <section aria-labelledby="market-strategy-title" className="mt-9 border-t border-neutral-200 pt-7"><h2 id="market-strategy-title" className="text-xl font-semibold">판매전략은 상품별로 설정합니다.</h2><p className="mt-2 text-sm leading-6 text-neutral-600">Creator Profile은 소개와 신뢰를 위한 영역이며 상품별 판매정책과 분리합니다. 상품이 없는 제작자에게 Creator Rate나 Partner Commission 선택 UI를 표시하지 않습니다.</p></section>
    <section aria-labelledby="market-help-title" className="mt-9"><h2 id="market-help-title" className="text-xl font-semibold">요율과 정산 이해하기</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{help.map(label=><Link key={label} href={`/help?query=${encodeURIComponent(label)}`} className="flex min-h-12 items-center justify-between border-b border-neutral-200 px-1 text-sm font-semibold">{label}<span aria-hidden="true">→</span></Link>)}</div><div className="mt-5 flex flex-wrap gap-3"><Link href="/help" className="inline-flex min-h-12 items-center rounded-xl border border-neutral-300 px-5 text-sm font-semibold">HELP</Link><Link href="/ko/qna" className="inline-flex min-h-12 items-center px-3 text-sm font-semibold underline underline-offset-4">Q&amp;A에서 질문하기</Link></div></section>
    <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold leading-5 text-amber-900">PREVIEW · 상품 저장, Tracking Link, QR, 결제, 정산, 환불은 실행하지 않습니다.</p>
  </div></Container></main>;
}
