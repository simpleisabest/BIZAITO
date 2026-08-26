import type { ReactNode } from "react";
import Link from "next/link";

import { Container } from "@/components/ui";

export function MemberPageShell({ children, description, title }: { children: ReactNode; description: string; title: string }) {
  return <div className="bg-background py-10 sm:py-14"><Container><div className="mx-auto max-w-4xl"><Link className="text-sm font-bold text-primary" href="/my">← MY BIZAITO</Link><h1 className="mt-4 text-3xl font-bold text-foreground">{title}</h1><p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p><div className="mt-7">{children}</div></div></Container></div>;
}
