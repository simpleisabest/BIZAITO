"use client";

import { useEffect } from "react";
import { dispatchProductEvent } from "@/lib/analytics/client-events";

export function HelpArticleTracker({ slug, category }: { slug: string; category: string }) {
  useEffect(() => { dispatchProductEvent("help_article_view", { slug, category }); }, [category, slug]);
  return null;
}
