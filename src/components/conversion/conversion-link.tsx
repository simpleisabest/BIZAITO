"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { dispatchProductEvent } from "@/lib/analytics/client-events";

type ConversionLinkProps = Readonly<{ href: string; ctaId: string; position: string; articleId?: string; className?: string; children: ReactNode }>;

export function ConversionLink({ href, ctaId, position, articleId, className, children }: ConversionLinkProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = new URL(href, "https://bizaito.local");
  const source = searchParams.get("source") ?? searchParams.get("utm_source") ?? "bizaito";
  const medium = searchParams.get("medium") ?? searchParams.get("utm_medium") ?? "owned_cta";
  target.searchParams.set("source", source);
  target.searchParams.set("medium", medium);
  target.searchParams.set("campaign", searchParams.get("campaign") ?? searchParams.get("utm_campaign") ?? "global_conversion");
  const content = searchParams.get("content");
  if (content) target.searchParams.set("content", content);
  target.searchParams.set("landing_page", pathname);
  target.searchParams.set("cta_id", ctaId);
  target.searchParams.set("cta_position", position);
  if (articleId) target.searchParams.set("article_id", articleId);

  return <Link href={`${target.pathname}${target.search}${target.hash}`} className={className} onClick={() => {
    const detail = { cta_id: ctaId, cta_position: position, landing_page: pathname, article_id: articleId ?? "" };
    dispatchProductEvent("cta_click", detail);
    if (target.pathname === "/signup") dispatchProductEvent("signup_start", detail);
  }}>{children}</Link>;
}
