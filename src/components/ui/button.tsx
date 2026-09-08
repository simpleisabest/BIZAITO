import type { ComponentPropsWithoutRef } from "react";

const buttonVariants = {
  primary: "border border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800",
  secondary: "border border-border bg-surface-subtle text-foreground hover:border-border-strong hover:bg-neutral-100",
  outline:
    "border border-border-strong bg-surface text-foreground hover:bg-surface-subtle",
  gradient: "border border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800",
} as const;

const buttonSizes = {
  sm: "min-h-11 px-3 py-2 text-xs",
  md: "min-h-11 px-4 py-2 text-sm",
  lg: "min-h-12 px-5 py-2.5 text-[15px]",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  className = "",
  type = "button",
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`interactive-button inline-flex items-center justify-center rounded-[var(--radius-button)] font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
      {...props}
    />
  );
}
