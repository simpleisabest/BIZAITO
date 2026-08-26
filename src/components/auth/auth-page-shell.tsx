import type { ReactNode } from "react";

import { Card, Container } from "@/components/ui";

type AuthPageShellProps = {
  children: ReactNode;
  description: string;
  eyebrow: string;
  title: string;
  compact?: boolean;
};

export function AuthPageShell({
  children,
  description,
  eyebrow,
  title,
  compact = false,
}: AuthPageShellProps) {
  return (
    <section className={`auth-page-shell flex flex-1 bg-background ${compact ? "auth-page-shell--signup items-start py-4 sm:py-8 lg:py-10" : "items-start py-5 sm:items-center sm:py-16 lg:py-20"}`}>
      <Container className="min-w-0">
        <div className="auth-page-content mx-auto min-w-0 w-full max-w-md">
          <div className="text-center">
            <p className="text-[13px] font-semibold leading-[18px] tracking-[0.14em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-[28px] font-bold leading-[34px] tracking-tight text-foreground sm:mt-3 sm:text-4xl sm:leading-normal">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-[21px] text-text-secondary sm:mt-3 sm:text-base sm:leading-6">
              {description}
            </p>
          </div>

          <Card className={`auth-page-card ${compact ? "mt-4 p-3 sm:mt-6 sm:p-6" : "mt-5 p-4 sm:mt-8 sm:p-8"}`} padding="none">
            {children}
          </Card>
        </div>
      </Container>
    </section>
  );
}
