import Link from "next/link";

import type { PublicSearchItem } from "@/lib/search/public-search-catalog";

type SearchResultsProps = {
  hasSearched: boolean;
  onResultClick: (item: PublicSearchItem) => void;
  query: string;
  results: readonly PublicSearchItem[];
};

export function SearchResults({ hasSearched, onResultClick, query, results }: SearchResultsProps) {
  if (!hasSearched) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-xl border border-border bg-surface shadow-lg"
    >
      {results.length > 0 ? (
        <ul className="divide-y divide-border" aria-label="통합검색 결과">
          {results.map((item) => (
            <li key={item.href}>
              <Link
                className="group flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                href={item.href}
                onClick={() => onResultClick(item)}
              >
                <span className="rounded-md bg-primary-soft px-2 py-1 text-xs font-bold text-primary">
                  {item.category}
                </span>
                <span className="min-w-0">
                  <strong className="block text-sm text-foreground">{item.title}</strong>
                  <span className="block truncate text-xs text-text-secondary">
                    {item.description}
                  </span>
                </span>
                <span aria-hidden="true" className="ml-auto text-primary">→</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-4 text-sm text-text-secondary">
          “{query}”에 해당하는 현재 공개 서비스 페이지가 없습니다.
        </p>
      )}
    </div>
  );
}
