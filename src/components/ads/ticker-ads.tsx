"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type TickerAdStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "ACTIVE"
  | "PAUSED"
  | "REJECTED"
  | "EXPIRED";

export type TickerAd = {
  id: string;
  advertiser: string;
  campaign?: string;
  title: string;
  shortText: string;
  targetUrl: string;
  status: TickerAdStatus;
  priority?: number;
  startAt?: string;
  endAt?: string;
  housePromotion?: boolean;
};

export type TickerAdsProps = {
  ads: readonly TickerAd[];
  fallback?: TickerAd;
  placement?: string;
};

const rotationIntervalMs = 6000;

export function TickerAds({
  ads,
  fallback,
  placement = "home-promotion-card",
}: TickerAdsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const displayAds = useMemo(() => {
    const approvedAds = ads
      .filter((ad) => ad.status === "ACTIVE" && isSafeTargetUrl(ad.targetUrl))
      .sort((left, right) => (right.priority ?? 0) - (left.priority ?? 0));

    if (approvedAds.length > 0) {
      return approvedAds;
    }

    return fallback?.status === "ACTIVE" && isSafeTargetUrl(fallback.targetUrl)
      ? [fallback]
      : [];
  }, [ads, fallback]);

  useEffect(() => {
    if (displayAds.length < 2 || paused || prefersReducedMotion()) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % displayAds.length);
    }, rotationIntervalMs);

    return () => window.clearInterval(intervalId);
  }, [displayAds.length, paused]);

  const activeAd = displayAds[activeIndex % Math.max(displayAds.length, 1)];

  useEffect(() => {
    if (!activeAd) {
      return;
    }

    dispatchTickerEvent("ticker_ad_impression", activeAd.id, placement);
  }, [activeAd, placement]);

  if (!activeAd) {
    return null;
  }

  const content = (
    <>
      <span className="shrink-0 rounded bg-secondary-soft px-1.5 py-0.5 text-[0.6875rem] font-bold text-secondary">
        {activeAd.housePromotion ? "BIZAITO 안내" : "광고"}
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
        {activeAd.shortText}
      </span>
      <span className="hidden max-w-24 shrink-0 truncate text-xs text-text-muted sm:block">
        {activeAd.advertiser}
      </span>
      <span aria-hidden="true" className="shrink-0 text-primary">
        →
      </span>
    </>
  );

  const linkClassName =
    "flex min-h-9 w-full items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  const handleClick = () => dispatchTickerEvent("ticker_ad_click", activeAd.id, placement);

  return (
    <aside
      aria-label="BIZAITO Ticker Ads"
      className="mt-3 border-t border-border pt-2"
      data-placement={placement}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <p className="mb-1 px-2 text-[0.6875rem] font-bold tracking-[0.14em] text-text-muted">
        BIZAITO TICKER ADS
      </p>
      {isExternalUrl(activeAd.targetUrl) ? (
        <a
          href={activeAd.targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          aria-label={`${activeAd.title} — 새 창에서 열기`}
          className={linkClassName}
          data-ad-id={activeAd.id}
          onClick={handleClick}
        >
          {content}
        </a>
      ) : (
        <Link
          href={activeAd.targetUrl}
          aria-label={activeAd.title}
          className={linkClassName}
          data-ad-id={activeAd.id}
          onClick={handleClick}
        >
          {content}
        </Link>
      )}
    </aside>
  );
}

function isSafeTargetUrl(targetUrl: string) {
  const isInternalPath = targetUrl.startsWith("/") && !targetUrl.startsWith("//");

  return isInternalPath || targetUrl.startsWith("#") || isExternalUrl(targetUrl);
}

function isExternalUrl(targetUrl: string) {
  try {
    return new URL(targetUrl).protocol === "https:";
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function dispatchTickerEvent(eventName: "ticker_ad_click" | "ticker_ad_impression", adId: string, placement: string) {
  window.dispatchEvent(
    new CustomEvent(eventName, {
      detail: { adId, placement },
    }),
  );
}
