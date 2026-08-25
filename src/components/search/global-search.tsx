"use client";

import { FormEvent, useState } from "react";
import { usePathname } from "next/navigation";

import { SearchResults } from "@/components/search/search-results";
import { Container } from "@/components/ui";
import { dispatchProductEvent } from "@/lib/analytics/client-events";
import {
  searchPublicCatalog,
  type PublicSearchItem,
} from "@/lib/search/public-search-catalog";

export type GlobalSearchVariant = "auto" | "compact" | "default" | "wide";

type GlobalSearchProps = {
  variant?: GlobalSearchVariant;
};

const authPathPrefixes = ["/signup", "/login", "/auth"] as const;

export function GlobalSearch({ variant = "auto" }: GlobalSearchProps) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const results = searchPublicCatalog(submittedQuery);
  const hasSearched = submittedQuery.length > 0;
  const isAuthPage = authPathPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const resolvedVariant = variant === "auto" ? (isAuthPage ? "compact" : "default") : variant;
  const isCompact = resolvedVariant === "compact";
  const widthClass = {
    compact: "mx-auto w-full max-w-xl",
    default: "w-full",
    wide: "mx-auto w-full max-w-7xl",
  }[resolvedVariant];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      return;
    }

    const nextResults = searchPublicCatalog(normalizedQuery);
    setSubmittedQuery(normalizedQuery);
    dispatchProductEvent("search_submitted", {
      queryLength: normalizedQuery.length,
      resultCount: nextResults.length,
    });

    if (nextResults.length === 0) {
      dispatchProductEvent("search_no_result", { queryLength: normalizedQuery.length });
    }
  }

  function handleStarted() {
    if (!hasStarted) {
      setHasStarted(true);
      dispatchProductEvent("search_started");
    }
  }

  function handleResultClick(item: PublicSearchItem) {
    dispatchProductEvent("search_result_clicked", { category: item.category });
  }

  return (
    <section
      className={`relative z-10 border-b border-border bg-surface ${isCompact ? "py-2.5 sm:py-3" : "py-3 sm:py-4"}`}
      aria-label="BIZAITO 통합검색"
      data-search-variant={resolvedVariant}
    >
      <Container>
        <form className={`relative ${widthClass}`} role="search" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="global-search-input">
            BIZAITO 전체 서비스 검색
          </label>
          <div className={`group flex items-center rounded-xl border border-border-strong bg-white shadow-sm transition-[box-shadow,border-color] duration-200 focus-within:border-primary focus-within:shadow-[0_10px_26px_rgba(37,99,235,0.12)] ${isCompact ? "min-h-11 p-1" : "min-h-13 p-1.5"}`}>
            <svg aria-hidden="true" className={`${isCompact ? "ml-2.5 size-4.5" : "ml-3 size-5"} shrink-0 text-primary`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              autoComplete="off"
              className={`min-w-0 flex-1 bg-transparent px-3 text-foreground outline-none placeholder:text-text-muted ${isCompact ? "py-2 text-sm sm:text-base" : "py-2.5 text-base"}`}
              id="global-search-input"
              name="q"
              onChange={(event) => {
                setQuery(event.target.value);
                if (!event.target.value.trim()) {
                  setSubmittedQuery("");
                }
              }}
              onFocus={handleStarted}
              placeholder="무엇을 찾으십니까?"
              type="search"
              value={query}
            />
            <button className={`interactive-button shrink-0 rounded-lg bg-brand-gradient text-sm font-bold text-white ${isCompact ? "min-h-9 px-4" : "min-h-10 px-4 sm:px-6"}`} type="submit">
              검색
            </button>
          </div>
          <SearchResults
            hasSearched={hasSearched}
            onResultClick={handleResultClick}
            query={submittedQuery}
            results={results}
          />
        </form>
      </Container>
    </section>
  );
}
