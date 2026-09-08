import type { ComponentPropsWithoutRef } from "react";

export type InputProps = ComponentPropsWithoutRef<"input">;

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`min-h-11 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface px-4 text-sm text-foreground shadow-none outline-none placeholder:text-text-muted focus:border-neutral-700 focus:ring-2 focus:ring-neutral-200 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-text-muted ${className}`}
      {...props}
    />
  );
}
