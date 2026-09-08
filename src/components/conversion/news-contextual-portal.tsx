"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { NewsMidConversionCTA } from "@/components/conversion/news-conversion-cta";

export function NewsContextualPortal() {
  const pathname = usePathname();
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!pathname.includes("/news/")) return;
    const article = document.querySelector("main article");
    const body = article?.querySelector<HTMLElement>("div[class*='leading-8']");
    if (!article || !body) return;
    const container = document.createElement("div");
    container.dataset.bizaitoNewsContextCta = "true";
    body.insertAdjacentElement("afterend", container);
    queueMicrotask(() => setHost(container));
    return () => {
      container.remove();
    };
  }, [pathname]);

  if (!host) return null;
  const category = document.querySelector("main article nav span:last-child, main article span")?.textContent ?? "AI BUSINESS";
  const articleId = pathname.split("/").filter(Boolean).at(-1) ?? "news";
  return createPortal(<NewsMidConversionCTA category={category} articleId={articleId} />, host);
}
