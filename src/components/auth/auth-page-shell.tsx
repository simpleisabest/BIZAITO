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
}: AuthPageShellProps) {
  return (
    <section className="auth-page-shell flex flex-1 items-start bg-background pb-24 pt-5 sm:pb-28 sm:pt-8 lg:pt-10">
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

          <Card className="auth-page-card relative z-40 mt-4 p-3 sm:mt-6 sm:p-6" padding="none">
            {children}
          </Card>
        </div>
      </Container>
    </section>
  );
}
