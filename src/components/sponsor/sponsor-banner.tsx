"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * 지면에 거는 스폰서 배너.
 *
 * - 페이지를 정적으로 유지하려고 화면이 뜬 뒤에 배너만 따로 읽는다(홈 캐시에 영향 없음).
 * - 광고면 "광고" 표시와 광고주 상호를 함께 보여 준다(대가성 표시).
 * - 광고가 없으면 대표님 자체 서비스 안내로 채운다.
 *
 * 2026-12-11 대표님 지시
 * - 폰(390px)에서 가운데 문장이 한 글자씩 세로로 쪼개졌다. 좁은 화면에서는
 *   라벨 · 문장 · 링크를 위에서 아래로 쌓고(flex-col), sm(640px)부터 한 줄로 편다.
 * - 클라우드템 제휴 문구("제휴 광고" · "제휴(추천) 링크")는 화면에서 완전히 뺐다.
 */

type Banner = {
  kind: "SPONSOR" | "HOUSE";
  label: string;
  title: string;
  body: string;
  href: string;
  affiliate: boolean;
  businessName: string | null;
  slotId: string;
};

export function SponsorBanner({ slotId }: { slotId: string }) {
  const [banner, setBanner] = useState<Banner | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/sponsor/banner?slot=${encodeURIComponent(slotId)}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { banner?: Banner } | null) => {
        if (alive && data?.banner) setBanner(data.banner);
      })
      .catch(() => {
        // 배너는 없어도 페이지가 정상 동작해야 한다.
      });
    return () => {
      alive = false;
    };
  }, [slotId]);

  if (!banner) return null;
  const external = banner.href.startsWith("http");

  return (
    <aside aria-label={`${banner.label} · ${banner.title}`} className="border-y border-border bg-surface-subtle">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-x-4 sm:px-6">
        <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-primary">
          {banner.kind === "SPONSOR" ? "광고" : banner.label}
        </span>
        <p className="w-full min-w-0 flex-1 break-words text-sm leading-6 text-text-secondary sm:w-auto">
          <span className="font-semibold text-foreground">{banner.title}</span>
          {banner.body ? <span className="ml-2">{banner.body}</span> : null}
        </p>
        <div className="flex shrink-0 items-center gap-3">
          {external ? (
            <a className="text-xs font-semibold text-primary hover:text-primary-hover" href={banner.href} rel="noopener noreferrer sponsored" target="_blank">
              자세히 보기
            </a>
          ) : (
            <Link className="text-xs font-semibold text-primary hover:text-primary-hover" href={banner.href}>
              자세히 보기
            </Link>
          )}
          <Link className="text-[11px] text-text-muted underline hover:text-primary" href={`/sponsor/${banner.slotId}`}>
            이 자리 입찰
          </Link>
        </div>
      </div>
    </aside>
  );
}
