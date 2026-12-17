import Link from "next/link";

import { curatedSectionCopy, type CuratedTool } from "@/config/store-curated";

/**
 * `/store` 해외 도구 큐레이션 카드 (2026-12-17).
 *
 * 카드를 누르면 바로 외부로 보내지 않고 **한국어 상세 페이지**(`/store/[slug]`)로 이동한다.
 * 결제·가입은 상세 페이지 맨 아래 공식 링크에서만 일어난다(무엇을 사는지 읽고 나서).
 */
export function CuratedToolCard({ tool }: { tool: CuratedTool }) {
  return (
    <Link
      className="curated-card group flex h-full min-w-0 flex-col rounded-[18px] border border-[#e3e9f2] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#c7d3e6] hover:shadow-[0_10px_24px_rgba(15,23,42,0.07)]"
      href={`/store/${tool.slug}`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`grid size-[46px] shrink-0 place-items-center rounded-[13px] bg-gradient-to-br ${tool.accent} text-[13px] font-black tracking-tight text-white`}
        >
          {tool.monogram}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[10.5px] font-black tracking-[0.04em] text-[#2b4bd0]">{tool.tag}</p>
          <h3 className="mt-0.5 line-clamp-2 break-keep text-[15.5px] font-black leading-[1.3] tracking-tight text-[#0F172A]">
            {tool.cardName ?? tool.name}
          </h3>
        </div>
        <span className="ml-auto shrink-0 rounded-md bg-[#eef2f8] px-1.5 py-0.5 text-[10px] font-black text-[#4b5a72]">
          제휴
        </span>
      </div>

      <p className="mt-2.5 line-clamp-3 break-keep text-[13px] leading-6 text-[#5b6779]">{tool.cardSummary}</p>

      <ul className="mt-2.5 flex flex-wrap gap-1.5">
        {tool.highlights.slice(0, 3).map((highlight) => (
          <li
            className="rounded-full bg-[#fbfcfe] px-2 py-1 text-[10.5px] font-bold text-[#4b5a72] ring-1 ring-inset ring-[#e8edf5]"
            key={highlight}
          >
            {highlight}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        <span className="min-w-0 break-keep text-[12.5px] font-black leading-5 text-[#0F172A]">{tool.priceLabel}</span>
      </div>

      <span className="mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-xl bg-[#0F172A] px-3 text-[12.5px] font-black text-white transition group-hover:bg-[#1b2740]">
        {curatedSectionCopy.cardCta}
        <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

export function CuratedToolGrid({ tools }: { tools: readonly CuratedTool[] }) {
  return (
    <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {tools.map((tool) => (
        <li className="w-[268px] shrink-0 snap-start sm:w-auto sm:min-w-0" key={tool.slug}>
          <CuratedToolCard tool={tool} />
        </li>
      ))}
    </ul>
  );
}
