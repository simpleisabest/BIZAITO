import Link from "next/link";

import {
  magazineCtas,
  sponsoredDisclosure,
  type MagazineCtaId,
} from "@/lib/news/magazine";

type MagazineCtaBlockProps = {
  ctaId: MagazineCtaId;
  heading: string;
  /** 좁은 사이드바용이면 true */
  compact?: boolean;
  /** 클릭 추적 키(stats.bizaito.com). 예: `bizaito:side:{slug}:{ctaId}` */
  dataCta?: string;
};

export function MagazineCtaBlock({ ctaId, heading, compact = false, dataCta }: MagazineCtaBlockProps) {
  const cta = magazineCtas[ctaId];
  return (
    <aside
      aria-label={heading}
      className={`overflow-hidden rounded-3xl border border-slate-900/10 bg-gradient-to-br from-white via-[#fffaf3] to-orange-50 ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      <p className="text-[10px] font-black tracking-[0.22em] text-orange-600">NEXT STEP</p>
      <h2 className={`mt-2 font-black tracking-tight text-slate-950 ${compact ? "text-base" : "text-xl sm:text-2xl"}`}>
        {heading}
      </h2>
      <p className={`mt-2 text-slate-600 ${compact ? "text-xs leading-5" : "text-sm leading-6"}`}>
        {cta.description}
      </p>
      {cta.external ? (
        <a
          className="interactive-button mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-slate-950 px-5 py-2.5 text-center text-sm font-bold text-white hover:bg-[var(--brand-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          data-cta={dataCta}
          href={cta.href}
          rel="noopener noreferrer"
          target="_blank"
        >
          {cta.label}
          <span aria-hidden="true" className="ml-1.5">
            ↗
          </span>
        </a>
      ) : (
        <Link
          className="interactive-button mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-slate-950 px-5 py-2.5 text-center text-sm font-bold text-white hover:bg-[var(--brand-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          data-cta={dataCta}
          href={cta.href}
        >
          {cta.label}
          <span aria-hidden="true" className="ml-1.5">
            →
          </span>
        </Link>
      )}
      {cta.sponsored && (
        <p className="mt-3 text-[10px] leading-4 text-slate-500">{sponsoredDisclosure}</p>
      )}
    </aside>
  );
}

/** 목록·본문 끝에서 스토어와 클라우드템을 함께 보여 주는 띠. */
export function MagazineConversionBand() {
  return (
    <section
      aria-label="다음 단계"
      className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-8 text-white sm:px-10 sm:py-10"
    >
      <p className="text-[10px] font-black tracking-[0.24em] text-orange-300">BIZAITO STORE · CLOUDTEM</p>
      <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
        읽고 끝내지 말고, 오늘 하나만 바꾸세요.
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
        순서를 혼자 잡기 어렵다면 전자책과 30분 진단으로 시작하고, 상품 등록·홍보를 시스템에 맡기고
        싶다면 클라우드템을 0원으로 먼저 확인해 보세요.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          className="interactive-button flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3 text-left text-slate-950 hover:bg-orange-50"
          href="/store"
        >
          <span>
            <span className="block text-sm font-black">비자이토 스토어</span>
            <span className="mt-0.5 block text-[11px] text-slate-500">전자책 · 진단 · 세팅 · 4주 창업반</span>
          </span>
          <span aria-hidden="true" className="text-lg">
            →
          </span>
        </Link>
        <Link
          className="interactive-button flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-left text-white hover:bg-white/10"
          href="/cloudtem/trial"
        >
          <span>
            <span className="block text-sm font-black">클라우드템 AI 쇼핑몰</span>
            <span className="mt-0.5 block text-[11px] text-slate-400">무료(0원) 체험으로 먼저 확인</span>
          </span>
          <span aria-hidden="true" className="text-lg">
            →
          </span>
        </Link>
        <a
          className="interactive-button flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-[#ffd9bd] bg-[#fff2e8] px-5 py-3 text-left text-[#7c2d12] hover:bg-[#ffe8d6] sm:col-span-2"
          href="https://www.daangn.com/kr/group/791226/"
          rel="noopener noreferrer"
          target="_blank"
        >
          <span>
            <span className="block text-sm font-black">당근 모임 ‘AIㆍChatGPTㆍCodexㆍClaude’</span>
            <span className="mt-0.5 block text-[11px] text-[#a16207]">
              대표가 직접 운영하는 모임 · 매일 올라오는 실전 질문과 답변
            </span>
          </span>
          <span aria-hidden="true" className="text-lg">
            ↗
          </span>
        </a>
      </div>
      <p className="mt-4 text-[10px] leading-4 text-slate-400">{sponsoredDisclosure}</p>
    </section>
  );
}
