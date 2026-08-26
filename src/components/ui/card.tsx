import type { ComponentPropsWithoutRef } from "react";

const cardPadding = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
} as const;

export type CardPadding = keyof typeof cardPadding;

export type CardProps = ComponentPropsWithoutRef<"article"> & {
  padding?: CardPadding;
  hoverable?: boolean;
};

export function Card({
  className = "",
  padding = "md",
  hoverable = false,
  ...props
}: CardProps) {
  return (
    <article
      className={`rounded-[var(--radius-card)] border border-border bg-surface shadow-sm ${cardPadding[padding]} ${hoverable ? "interactive-card" : ""} ${className}`}
      {...props}
    />
  );
}
