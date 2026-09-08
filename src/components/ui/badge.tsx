import type { ComponentPropsWithoutRef } from "react";

const badgeTones = {
  neutral: "border-border bg-surface-subtle text-text-secondary",
  success: "border-success/20 bg-success-soft text-success",
  warning: "border-warning/20 bg-warning-soft text-warning",
  error: "border-error/20 bg-error-soft text-error",
  info: "border-info/20 bg-info-soft text-info",
} as const;

export type BadgeTone = keyof typeof badgeTones;
export type BadgeProps = ComponentPropsWithoutRef<"span"> & { tone?: BadgeTone };

export function Badge({ className = "", tone = "neutral", ...props }: BadgeProps) {
  return <span className={`inline-flex min-h-6 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeTones[tone]} ${className}`} {...props} />;
}
