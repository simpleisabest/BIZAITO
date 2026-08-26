import Link from "next/link";

type DashboardEmptyStateProps = {
  actionHref?: string;
  actionLabel?: string;
  description: string;
  title: string;
};

export function DashboardEmptyState({
  actionHref,
  actionLabel,
  description,
  title,
}: DashboardEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-primary/20 bg-primary-soft/40 p-5">
      <p className="font-bold text-foreground">{title}</p>
      <p className="mt-1 text-sm leading-6 text-text-secondary">{description}</p>
      {actionHref && actionLabel ? (
        <Link
          className="mt-4 inline-flex min-h-11 items-center rounded-lg font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          href={actionHref}
        >
          {actionLabel} <span aria-hidden="true" className="ml-1">→</span>
        </Link>
      ) : null}
    </div>
  );
}
