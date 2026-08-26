"use client";

import { usePathname, useRouter } from "next/navigation";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";

import {
  getSearchPanelActions,
  SearchDiscoveryPanel,
  type SearchPanelAction,
} from "@/components/search/search-discovery-panel";
import { AnimatedSearchPlaceholder } from "@/components/search/animated-search-placeholder";
import { Container } from "@/components/ui";
import { dispatchProductEvent } from "@/lib/analytics/client-events";
import { searchPublicCatalog } from "@/lib/search/public-search-catalog";

export type GlobalSearchVariant = "auto" | "compact" | "default" | "wide";

type GlobalSearchProps = {
  variant?: GlobalSearchVariant;
};

const authPathPrefixes = ["/signup", "/login", "/auth"] as const;

export function GlobalSearch({ variant = "auto" }: GlobalSearchProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasStarted, setHasStarted] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const results = searchPublicCatalog(query);
  const panelActions = getSearchPanelActions(query, results);
  const isAuthPage = authPathPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const resolvedVariant = variant === "auto" ? (isAuthPage ? "compact" : "default") : variant;
  const isCompact = resolvedVariant === "compact";
  const widthClass = {
    compact: "mx-auto w-full max-w-xl",
    default: "mx-auto w-full max-w-[600px]",
    wide: "mx-auto w-full max-w-4xl",
  }[resolvedVariant];

  useEffect(() => {
    function syncQueryFromUrl() {
      if (window.location.pathname === "/search") {
        setQuery(new URLSearchParams(window.location.search).get("q") ?? "");
      }
    }

    syncQueryFromUrl();
    window.addEventListener("popstate", syncQueryFromUrl);

    function handlePointerDown(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) {
        setPanelOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("popstate", syncQueryFromUrl);
    };
  }, [pathname]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      return;
    }

    const nextResults = searchPublicCatalog(normalizedQuery);
    setPanelOpen(false);
    setActiveIndex(-1);
    dispatchProductEvent("search_submitted", {
      queryLength: normalizedQuery.length,
      resultCount: nextResults.length,
    });

    if (nextResults.length === 0) {
      dispatchProductEvent("search_no_result", { queryLength: normalizedQuery.length });
    }

    router.push(`/search?q=${encodeURIComponent(normalizedQuery)}`);
  }

  function handleStarted() {
    setInputFocused(true);
    setPanelOpen(true);
    if (!hasStarted) {
      setHasStarted(true);
      dispatchProductEvent("search_started");
      dispatchProductEvent("search_focus");
    }
  }

  function executeAction(action: SearchPanelAction, navigate = true) {
    if (action.kind === "suggestion") {
      setQuery(action.query);
      setActiveIndex(-1);
      dispatchProductEvent("search_suggestion_click", { queryLength: action.query.length });
      inputRef.current?.focus();
      return;
    }

    if (action.kind === "result") {
      dispatchProductEvent("search_result_click", { category: action.item.category });
      dispatchProductEvent("search_result_clicked", { category: action.item.category });
    } else {
      dispatchProductEvent("search_category_click", { category: action.label });
    }

    setPanelOpen(false);
    setActiveIndex(-1);
    if (navigate) router.push(action.url);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setPanelOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setPanelOpen(true);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => {
        if (current < 0) return direction > 0 ? 0 : panelActions.length - 1;
        return (current + direction + panelActions.length) % panelActions.length;
      });
      return;
    }

    if (event.key === "Enter" && panelOpen && activeIndex >= 0) {
      event.preventDefault();
      executeAction(panelActions[activeIndex]);
    }
  }

  return (
    <section
      className={`relative z-10 border-b border-border bg-surface ${isCompact ? "py-2.5 sm:py-3" : "py-3 sm:py-4"}`}
      aria-label="BIZAITO 통합검색"
      data-search-variant={resolvedVariant}
    >
      <Container>
        <form className={`relative ${widthClass}`} ref={searchRef} role="search" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="global-search-input">
            BIZAITO 전체 서비스 검색
          </label>
          <div className={`global-search-control group flex items-center rounded-xl border border-border-strong bg-white shadow-sm ${isCompact ? "min-h-11 p-1" : "min-h-13 p-1.5"}`}>
            <svg aria-hidden="true" className={`${isCompact ? "ml-2.5 size-4.5" : "ml-3 size-5"} shrink-0 text-primary`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <div className="relative min-w-0 flex-1">
              {!inputFocused && !query ? <AnimatedSearchPlaceholder /> : null}
              <input
                autoComplete="off"
                aria-activedescendant={activeIndex >= 0 ? `global-search-option-${activeIndex}` : undefined}
                aria-controls="global-search-panel"
                aria-expanded={panelOpen}
                aria-haspopup="listbox"
                aria-label="BIZAITO 전체 서비스 검색"
                className={`global-search-input w-full min-w-0 bg-transparent px-3 text-base text-foreground outline-none ${isCompact ? "py-2" : "py-2.5"}`}
                id="global-search-input"
                name="q"
                onBlur={() => setInputFocused(false)}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPanelOpen(true);
                  setActiveIndex(-1);
                  dispatchProductEvent("search_query", { queryLength: event.target.value.trim().length });
                }}
                onFocus={handleStarted}
                onKeyDown={handleKeyDown}
                role="combobox"
                type="search"
                value={query}
                ref={inputRef}
              />
            </div>
            <button className={`global-search-submit interactive-button shrink-0 rounded-lg bg-brand-gradient text-sm font-bold text-white ${isCompact ? "min-h-9 px-4" : "min-h-10 px-4 sm:px-6"}`} type="submit">
              검색
            </button>
          </div>
          {panelOpen ? (
            <SearchDiscoveryPanel
              actions={panelActions}
              activeIndex={activeIndex}
              onAction={(action) => executeAction(action, false)}
              query={query}
              results={results}
            />
          ) : null}
        </form>
      </Container>
    </section>
  );
}
