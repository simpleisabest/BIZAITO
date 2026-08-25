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
    <section className="flex flex-1 items-center bg-background py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="mx-auto w-full max-w-md">
          <div className="text-center">
            <p className="text-sm font-bold tracking-[0.18em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              {description}
            </p>
          </div>

          <Card className="mt-8" padding="lg">
            {children}
          </Card>
        </div>
      </Container>
    </section>
  );
}
