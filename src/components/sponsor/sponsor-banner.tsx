"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * 지면에 거는 스폰서 배너.
 *
 * - 페이지를 정적으로 유지하려고 화면이 뜬 뒤에 배너만 따로 읽는다(홈 캐시에 영향 없음).
 * - 광고면 "광고" 표시와 광고주 상호를 함께 보여 준다(대가성 표시). 제휴 링크면 그것도 밝힌다.
 * - 광고가 없으면 자체 서비스 안내로 채운다.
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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-6">
        <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-primary">{banner.kind === "SPONSOR" ? "광고" : banner.label}</span>
        <p className="min-w-0 flex-1 text-sm leading-6 text-text-secondary">
          <span className="font-semibold text-foreground">{banner.title}</span>
          {banner.body ? <span className="ml-2">{banner.body}</span> : null}
          {banner.affiliate ? <span className="ml-2 text-[11px] text-text-muted">제휴(추천) 링크</span> : null}
        </p>
        <div className="flex items-center gap-3">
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
