import Link from "next/link";

import type { Dataset } from "@/lib/data/catalog";
import { getDataCategory } from "@/lib/data/catalog";

export function DatasetCard({ dataset }: { dataset: Dataset }) {
  const category = getDataCategory(dataset.category);

  return (
    <article className="interactive-card flex h-full min-w-0 flex-col rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
          {category?.label ?? dataset.category}
        </span>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
          검증 전 · UI 샘플
        </span>
      </div>
      <h3 className="mt-4 break-words text-lg font-bold text-foreground sm:text-xl">{dataset.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-text-secondary">{dataset.summary}</p>
      <dl className="mt-5 grid gap-2 border-t border-border pt-4 text-xs">
        <MetadataRow label="출처" value={dataset.source.name} />
        <MetadataRow label="업데이트" value={formatDate(dataset.updatedAt)} />
        <MetadataRow label="상태" value="Unverified" />
      </dl>
      <Link
        className="mt-5 inline-flex min-h-11 items-center font-bold text-primary hover:text-primary-hover focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href={`/data/${dataset.slug}`}
      >
        상세 구조 보기 <span aria-hidden="true" className="ml-1">→</span>
      </Link>
    </article>
  );
}

function MetadataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] gap-2">
      <dt className="font-semibold text-text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-text-secondary">{value}</dd>
    </div>
  );
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" }).format(new Date(value));
}
