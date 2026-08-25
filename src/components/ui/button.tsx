import type { ComponentPropsWithoutRef } from "react";

const buttonVariants = {
  primary: "bg-primary text-white shadow-sm hover:bg-primary-hover",
  secondary: "bg-secondary text-white shadow-sm hover:bg-secondary-hover",
  outline:
    "border border-border-strong bg-surface text-foreground hover:bg-surface-subtle",
  gradient: "bg-brand-gradient text-white shadow-sm hover:opacity-90",
} as const;

const buttonSizes = {
  sm: "min-h-9 px-3 py-2 text-xs",
  md: "min-h-11 px-4 py-2.5 text-sm",
  lg: "min-h-12 px-5 py-3 text-base",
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
      className={`interactive-button inline-flex items-center justify-center rounded-lg font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
      {...props}
    />
  );
}
