import Link from "next/link";

import { dataCategories, type DataCategoryId } from "@/lib/data/catalog";

export function DataCategoryGrid({ activeCategory, query }: { activeCategory?: DataCategoryId; query: string }) {
  return (
    <nav aria-labelledby="data-category-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-primary">CATEGORIES</p>
          <h2 className="mt-2 text-2xl font-bold text-foreground" id="data-category-heading">카테고리</h2>
        </div>
        {activeCategory && <Link className="text-sm font-bold text-primary" href={dataUrl(query)}>전체 보기</Link>}
      </div>
      <ul className="mt-5 grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {dataCategories.map((category, index) => (
          <li className="min-w-0" key={category.id}>
            <Link
              aria-current={activeCategory === category.id ? "page" : undefined}
              className={`interactive-card flex h-full min-h-28 min-w-0 flex-col rounded-2xl border p-4 shadow-sm transition-colors hover:border-primary hover:bg-primary-soft ${activeCategory === category.id ? "border-primary bg-primary-soft" : "border-border bg-white"}`}
              href={dataUrl(query, category.id)}
            >
              <span className="text-xs font-bold text-text-muted">{String(index + 1).padStart(2, "0")}</span>
              <strong className="mt-3 break-words text-sm text-foreground">{category.label}</strong>
              <span className="mt-1 break-words text-[11px] leading-4 text-text-muted">{category.labelEn}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function dataUrl(query: string, category?: DataCategoryId) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  const suffix = params.toString();
  return suffix ? `/data?${suffix}` : "/data";
}
