import Link from "next/link";

import {
  publicSearchCatalog,
  publicSearchRecommendations,
  type PublicSearchItem,
} from "@/lib/search/public-search-catalog";

export type SearchPanelAction =
  | { kind: "suggestion"; label: string; query: string }
  | { kind: "category" | "discovery"; label: string; url: string }
  | { kind: "result"; item: PublicSearchItem; label: string; url: string };

const discoveryActions: readonly SearchPanelAction[] = [
  { kind: "discovery", label: "TOOLS 둘러보기", url: "/tools" },
  { kind: "discovery", label: "전문가 찾아보기", url: "/pro" },
] as const;

export function getSearchPanelActions(
  query: string,
  results: readonly PublicSearchItem[],
): readonly SearchPanelAction[] {
  if (!query.trim()) {
    return [
      ...publicSearchRecommendations.map((item) => ({ kind: "suggestion" as const, ...item })),
      ...publicSearchCatalog.map((item) => ({
        kind: "category" as const,
        label: item.category,
        url: item.url,
      })),
    ];
  }

  if (results.length > 0) {
    return results.map((item) => ({
      kind: "result" as const,
      item,
      label: item.title,
      url: item.url,
    }));
  }

  return discoveryActions;
}

type SearchDiscoveryPanelProps = {
  actions: readonly SearchPanelAction[];
  activeIndex: number;
  onAction: (action: SearchPanelAction) => void;
  query: string;
  results: readonly PublicSearchItem[];
};

export function SearchDiscoveryPanel({
  actions,
  activeIndex,
  onAction,
  query,
  results,
}: SearchDiscoveryPanelProps) {
  const hasQuery = query.trim().length > 0;

  return (
    <div
      aria-label="AI Business Discovery Search"
      className="search-discovery-panel absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-2xl border border-primary/15 bg-[linear-gradient(145deg,#ffffff_0%,#f8faff_100%)] p-4 shadow-[0_18px_42px_rgba(37,99,235,0.14)] sm:p-5"
      id="global-search-panel"
      role="listbox"
    >
      {!hasQuery ? (
        <>
          <p className="text-xs font-bold tracking-[0.14em] text-primary">추천 검색</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {actions.map((action, index) => {
              if (action.kind !== "suggestion") return null;
              return (
                <button
                  aria-selected={activeIndex === index}
                  className="search-panel-action min-h-11 rounded-xl border border-border bg-white px-3 py-2 text-left text-sm font-semibold text-foreground hover:border-primary/25 hover:bg-primary-soft aria-selected:border-primary aria-selected:bg-primary-soft"
                  id={`global-search-option-${index}`}
                  key={`${action.kind}-${action.label}`}
                  onClick={() => onAction(action)}
                  role="option"
                  type="button"
                >
                  <span aria-hidden="true" className="mr-2 text-primary">↗</span>
                  {action.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-xs font-bold tracking-[0.12em] text-text-muted">카테고리 바로가기</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {actions.map((action, index) => {
                if (action.kind !== "category") return null;
                return (
                  <Link
                    aria-selected={activeIndex === index}
                    className="search-panel-action inline-flex min-h-10 items-center rounded-full border border-border-strong bg-white px-3.5 text-xs font-bold text-text-secondary hover:border-primary/30 hover:bg-primary-soft hover:text-primary aria-selected:border-primary aria-selected:bg-primary-soft aria-selected:text-primary"
                    href={action.url}
                    id={`global-search-option-${index}`}
                    key={`${action.kind}-${action.label}`}
                    onClick={() => onAction(action)}
                    role="option"
                  >
                    {action.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      ) : results.length > 0 ? (
        <>
          <p className="text-xs font-bold tracking-[0.14em] text-primary">현재 공개 서비스</p>
          <ul className="mt-2 divide-y divide-border" aria-label="검색 제안 결과">
            {actions.map((action, index) => {
              if (action.kind !== "result") return null;
              return (
                <li key={action.item.url}>
                  <Link
                    aria-selected={activeIndex === index}
                    className="search-panel-action flex min-h-16 items-center gap-3 rounded-xl px-3 py-3 hover:bg-primary-soft aria-selected:bg-primary-soft"
                    href={action.url}
                    id={`global-search-option-${index}`}
                    onClick={() => onAction(action)}
                    role="option"
                  >
                    <span className="rounded-md bg-primary-soft px-2 py-1 text-xs font-bold text-primary">
                      {action.item.category}
                    </span>
                    <span className="min-w-0">
                      <strong className="block text-sm text-foreground">{action.item.title}</strong>
                      <span className="block truncate text-xs text-text-secondary">{action.item.description}</span>
                    </span>
                    <span aria-hidden="true" className="ml-auto text-primary">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div aria-live="polite">
          <p className="font-semibold text-foreground">아직 정확한 결과를 찾지 못했습니다.</p>
          <p className="mt-1 text-sm text-text-secondary">현재 공개된 서비스 카테고리에서 계속 탐색해 보세요.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {actions.map((action, index) => {
              if (action.kind !== "discovery" && action.kind !== "category") return null;
              return (
                <Link
                  aria-selected={activeIndex === index}
                  className="search-panel-action inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-white px-4 text-sm font-semibold text-primary hover:bg-primary-soft aria-selected:border-primary aria-selected:bg-primary-soft"
                  href={action.url}
                  id={`global-search-option-${index}`}
                  key={`${action.kind}-${action.label}`}
                  onClick={() => onAction(action)}
                  role="option"
                >
                  {action.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
