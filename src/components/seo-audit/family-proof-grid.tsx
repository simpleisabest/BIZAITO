"use client";

import { useState } from "react";

import { perfectProofSites, SEO_PROOF_MEASURED_AT } from "@/config/seo-proof-sites";

/**
 * `비자이토 패밀리` — 3열 아이콘 그리드.
 *
 * 2026-12-11 대표님 지시(첨부 레이아웃):
 *  - 만들 사람이 직접 운영하는 사이트를 **3열 아이콘 그리드**로 한눈에.
 *  - **실제 라이브 100점 사이트만** 수록(99점 이하 절대 미노출).
 *  - 타일마다 그 사이트의 **실제 공식 로고/파비콘** + `100점` 배지 + `주소 복사` 버튼.
 *  - 타일을 누르면 그 사이트로 이동(유입).
 *
 * 이 컴포넌트는 `seo.bizaito.com` 증거 카드와 대표님 본진(비자이토) 랜딩에서 함께 쓴다.
 * 다른 개별 분양몰 화면에는 넣지 않는다.
 */

function trackOpen(siteId: string) {
  if (typeof window === "undefined") return;
  if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return;
  try {
    const body = JSON.stringify({ event: "gallery_open", step: "proof", path: window.location.pathname, meta: { site: siteId } });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/funnel", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/funnel", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
  } catch {
    // 분석은 화면을 방해하지 않는다.
  }
}

async function copyPlainText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // http 환경·권한 없음 → 임시 입력창으로 복사(마크다운 기호 없는 순수 텍스트).
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    return true;
  } catch {
    return false;
  }
}

export function FamilyProofGrid({
  className = "",
  heading = "비자이토 패밀리",
  subheading = "만든 사람이 직접 운영하는 100점 사이트입니다",
  note = true,
}: {
  className?: string;
  heading?: string;
  subheading?: React.ReactNode;
  note?: boolean;
}) {
  const sites = perfectProofSites;
  const [copied, setCopied] = useState("");

  return (
    <div className={`rounded-[26px] border border-[#e3e8f2] bg-white p-4 shadow-[0_10px_28px_rgba(15,27,62,0.05)] sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-black tracking-[0.16em] text-[#7a42e8]">BIZAITO FAMILY</p>
          <p className="mt-1 text-[19px] font-black leading-6 tracking-tight text-[#121a2e] sm:text-[22px]">{heading}</p>
          <p className="mt-1 break-keep text-[12.5px] leading-5 text-[#5b6779] sm:text-[13.5px]">{subheading}</p>
        </div>
        <span className="mt-0.5 shrink-0 rounded-full bg-[#ecfdf3] px-2.5 py-1 text-[11px] font-black text-[#067647] sm:text-[12px]">
          {sites.length}곳 전부 100점
        </span>
      </div>

      <div aria-hidden="true" className="my-4 h-px bg-[#eef1f7]" />

      <ul className="mx-auto grid w-full max-w-[760px] grid-cols-3 gap-x-1 gap-y-4 sm:gap-x-6 sm:gap-y-7">
        {sites.map((site) => (
          <li className="flex min-w-0 flex-col items-center" key={site.id}>
            <a
              className="group flex w-full flex-col items-center text-center"
              href={site.href}
              onClick={() => trackOpen(site.id)}
              rel="noopener noreferrer"
              target="_blank"
              title={`${site.name} — ${site.href}`}
            >
              <span
                className="grid size-[66px] place-items-center rounded-[19px] ring-1 ring-black/[0.03] transition group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_22px_rgba(15,27,62,0.10)] sm:size-[96px] sm:rounded-[26px]"
                style={{ backgroundColor: site.tint }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={`${site.name} 로고`}
                  className="size-[46px] rounded-[11px] object-contain sm:size-[66px] sm:rounded-[16px]"
                  height={58}
                  loading="lazy"
                  src={site.icon}
                  width={58}
                />
              </span>
              <span className="mt-2 block w-full truncate text-[11.5px] font-black leading-4 text-[#18243a] sm:mt-2.5 sm:text-[14.5px] sm:leading-5">
                {site.name}
              </span>
              <span className="mt-0.5 block w-full truncate text-[9.5px] font-semibold leading-4 text-[#8290a8] sm:text-[12px]">
                {site.tagline}
              </span>
            </a>
            <span className="mt-1.5 flex items-center justify-center gap-1 sm:mt-2.5 sm:gap-1.5">
              <span className="rounded-full bg-[#ecfdf3] px-1.5 py-[2px] text-[9.5px] font-black leading-3 text-[#067647] sm:px-2 sm:py-[3px] sm:text-[11px]">
                100점
              </span>
              <button
                aria-label={`${site.name} 주소 복사`}
                className="rounded-full px-1 py-[2px] text-[9.5px] font-bold leading-3 text-[#123a8c] underline underline-offset-2 hover:bg-[#f4f7ff] sm:px-1.5 sm:text-[11px]"
                onClick={async () => {
                  const ok = await copyPlainText(site.href);
                  if (!ok) return;
                  setCopied(site.id);
                  window.setTimeout(() => setCopied(""), 1600);
                }}
                type="button"
              >
                {copied === site.id ? "복사됨" : "주소 복사"}
              </button>
            </span>
          </li>
        ))}
      </ul>

      {note ? (
        <p className="mt-4 border-t border-[#eef1f7] pt-3 text-[11px] leading-5 text-[#8290a8] sm:text-[12px]">
          위 {sites.length}곳은 모두 이 진단 도구로 직접 잰 <strong className="font-black text-[#18243a]">100점</strong> 사이트입니다
          <span className="text-[#a6afbd]"> ({SEO_PROOF_MEASURED_AT} 확인)</span>. 타일을 누르면 그 사이트로 이동하고,
          주소 복사를 눌러 위 진단칸에 넣으면 같은 점수를 직접 확인할 수 있습니다.
        </p>
      ) : null}
    </div>
  );
}
