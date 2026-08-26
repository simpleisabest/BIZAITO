import type { ReactNode } from "react";

import { Card, Container } from "@/components/ui";

type AuthPageShellProps = {
  children: ReactNode;
  description: string;
  eyebrow: string;
  title: string;
};

export function AuthPageShell({
  children,
  description,
  eyebrow,
  title,
}: AuthPageShellProps) {
  return (
    <section className="auth-page-shell flex flex-1 items-start bg-background py-5 sm:items-center sm:py-16 lg:py-20">
      <Container>
        <div className="mx-auto w-full max-w-md">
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

          <Card className="auth-page-card mt-5 p-4 sm:mt-8 sm:p-8" padding="none">
            {children}
          </Card>
        </div>
      </Container>
    </section>
  );
}
