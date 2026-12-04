import Link from "next/link";

import type { MarketplaceProduct } from "@/config/marketplace";
import { company } from "@/config/company";

type ProductCardProps = {
  product: MarketplaceProduct;
  compact?: boolean;
};

/**
 * 스토어 상품 카드.
 * - `live`: 실제 운영 사이트로 이동한다.
 * - `preparing`: 구매·주문 버튼을 만들지 않고 상담(카카오톡)으로 안내한다.
 */
export function ProductCard({ product, compact = false }: ProductCardProps) {
  const isLive = product.status === "live";

  return (
    <article
      className="interactive-card flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-sm"
      data-product={product.slug}
      data-status={product.status}
    >
      <div className={`bg-gradient-to-br ${product.accent} px-5 pb-4 pt-5 text-white`}>
        <div className="flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/25 bg-white/15 text-sm font-black tracking-wide backdrop-blur"
          >
            {product.monogram}
          </span>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              isLive ? "bg-white/20 text-white" : "bg-black/25 text-white/90"
            }`}
          >
            {product.statusLabel}
          </span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-tight">{product.name}</h3>
        <p className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] text-white/70">
          {product.nameEn}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-semibold leading-6 text-foreground">{product.tagline}</p>
        {compact ? null : (
          <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{product.description}</p>
        )}

        {compact ? null : (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {product.highlights.map((highlight) => (
              <li
                className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-text-secondary"
                key={highlight}
              >
                {highlight}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 border-t border-border pt-4">
          {isLive ? (
            <a
              className="interactive-button inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary-soft px-4 py-2 text-sm font-semibold text-primary hover:border-primary/40 hover:bg-primary/10"
              href={product.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              사이트에서 이용하기
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(새 창에서 열림)</span>
            </a>
          ) : (
            <a
              className="interactive-button inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:border-accent/40 hover:text-accent-foreground"
              href={company.kakaoChannelUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              오픈 소식 문의하기
              <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

type ProductListProps = {
  products: readonly MarketplaceProduct[];
  compact?: boolean;
};

export function ProductGrid({ products, compact = false }: ProductListProps) {
  return (
    <ul className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <li className="min-w-0" key={product.slug}>
          <ProductCard compact={compact} product={product} />
        </li>
      ))}
    </ul>
  );
}

export function ProductTeaser({ product }: { product: MarketplaceProduct }) {
  return (
    <Link
      className="interactive-card group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-3 hover:border-primary/30"
      href="/market"
    >
      <span
        aria-hidden="true"
        className={`grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${product.accent} text-[11px] font-black text-white`}
      >
        {product.monogram}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-foreground">{product.name}</span>
        <span className="mt-0.5 block truncate text-xs text-text-secondary">{product.tagline}</span>
      </span>
      <span
        aria-hidden="true"
        className="shrink-0 text-text-muted transition group-hover:text-primary"
      >
        →
      </span>
    </Link>
  );
}
