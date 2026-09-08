import type { ComponentPropsWithoutRef } from "react";

export type TabButtonProps = ComponentPropsWithoutRef<"button"> & { active?: boolean };

export function Tabs({ className = "", ...props }: ComponentPropsWithoutRef<"div">) {
  return <div role="tablist" className={`flex min-w-0 gap-1 overflow-x-auto border-b border-border ${className}`} {...props} />;
}

export function TabButton({ active = false, className = "", ...props }: TabButtonProps) {
  return (
    <button
      role="tab"
      aria-selected={active}
      className={`relative min-h-11 shrink-0 border-b-2 px-3 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-neutral-500 ${active ? "border-neutral-950 text-neutral-950" : "border-transparent text-text-muted hover:text-foreground"} ${className}`}
      {...props}
    />
  );
}
