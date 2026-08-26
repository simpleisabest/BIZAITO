import type { ReactNode } from "react";
import Link from "next/link";

import { TickerAds, type TickerAd } from "@/components/ads/ticker-ads";
import { Card } from "@/components/ui";

export type PromotionSlotProps = {
  title: string;
  description: string;
  label: string;
  href?: string;
  image?: ReactNode;
  startAt?: string;
  endAt?: string;
  active: boolean;
  sponsored: boolean;
  status?: string;
  tickerAds?: readonly TickerAd[];
  tickerFallback?: TickerAd;
};

export function PromotionSlot({
  title,
  description,
  label,
  href,
  image,
  active,
  sponsored,
  status = "Coming Soon",
  tickerAds = [],
  tickerFallback,
}: PromotionSlotProps) {
  if (!active) {
    return null;
  }

  return (
    <Card
      aria-label={`${label}: ${title}`}
      className="flex h-full min-w-0 flex-col overflow-hidden border-secondary/20 bg-gradient-to-br from-surface via-surface to-secondary-soft/60"
      data-sponsored={sponsored || undefined}
      padding="sm"
      hoverable
    >
      {image ? <div className="mb-4 overflow-hidden rounded-lg">{image}</div> : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold tracking-[0.18em] text-secondary">{label}</p>
        <span className="shrink-0 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
          {status}
        </span>
      </div>
      <h3 className="mt-1 text-lg font-bold tracking-wide text-foreground">{title}</h3>
      <p className="mt-1 flex-1 text-sm leading-5 text-text-secondary">
        {description}
      </p>

      {sponsored ? (
        <TickerAds ads={tickerAds} fallback={tickerFallback} />
      ) : (
        <p className="mt-3 border-t border-border pt-2 text-xs font-medium text-text-muted">
          프로모션 영역으로 확장 예정
        </p>
      )}

      {href ? (
        <Link
          href={href}
          className="mt-3 text-sm font-semibold text-primary hover:text-primary-hover"
        >
          {title} 자세히 보기
        </Link>
      ) : null}
    </Card>
  );
}
