import Link from "next/link";

import { newsNetworkSites } from "@/config/news-network";

/**
 * 매거진 글 하단 — 대표가 직접 운영하는 12개 사이트 목록.
 *
 * - 12곳을 고정 순서로 모두 보여 준다. (2026-12-09 대표님 지시)
 * - 이 글과 관련 있는 사이트(`relatedIds`)만 이름 옆에 '관련' 표시를 붙인다.
 * - BIZAITO는 사이트 안 이동, 나머지는 새 창으로 연다.
 */
export function SiteNetworkList({ relatedIds = [] }: { relatedIds?: readonly string[] }) {
  const related = new Set(relatedIds);

  return (
    <section
      aria-labelledby="magazine-network"
      className="mt-12 overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <p className="text-[10px] font-black tracking-[0.22em] text-orange-600">BIZAITO NETWORK</p>
      <h2 className="mt-2 text-lg font-black tracking-tight text-slate-950" id="magazine-network">
        직접 만들고 운영하는 사이트 12곳
      </h2>
      <p className="mt-1.5 text-[13px] leading-6 text-slate-500">
        이 글을 쓴 운영사가 기획·개발·운영하는 서비스입니다. 필요한 곳은 바로 열어 보세요.
      </p>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {newsNetworkSites.map((site) => {
          const isRelated = related.has(site.id);
          const body = (
            <>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-black text-white"
                style={{ backgroundColor: site.accent }}
              >
                {site.monogram}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[13px] font-black leading-5 text-slate-900">{site.name}</span>
                  {isRelated ? (
                    <span className="rounded-full bg-orange-50 px-1.5 py-0.5 text-[9px] font-black text-orange-600 ring-1 ring-orange-100">
                      이 글 관련
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[11px] font-semibold text-slate-400">{site.domain}</span>
                <span className="mt-1 block text-[11px] leading-4 text-slate-500">{site.summary}</span>
              </span>
            </>
          );
          const className =
            "flex h-full items-start gap-2.5 rounded-2xl border p-3 transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)]";

          return (
            <li className="min-w-0" key={site.id}>
              {site.id === "bizaito" ? (
                <Link aria-current="true" className={`${className} border-slate-200 bg-slate-50`} href="/">
                  {body}
                </Link>
              ) : (
                <a
                  className={`${className} border-slate-200 bg-white hover:border-slate-300`}
                  href={site.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {body}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
        <span className="text-[11px] leading-5 text-slate-400">
          표시된 12곳은 모두 같은 운영사가 직접 기획·개발·운영합니다.
        </span>
        <a
          className="inline-flex items-center gap-1.5 rounded-full bg-[#fff2e8] px-3 py-1.5 text-[11.5px] font-black text-[#b64b00] ring-1 ring-[#ffd9bd] hover:bg-[#ffe8d6]"
          href="https://www.daangn.com/kr/group/791226/"
          rel="noopener noreferrer"
          target="_blank"
        >
          당근 모임 ‘AIㆍChatGPTㆍCodexㆍClaude’ 함께 보기
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
