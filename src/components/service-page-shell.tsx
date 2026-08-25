import Link from "next/link";

import { Card, Container } from "@/components/ui";

type ServicePageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  roadmap: string;
};

export function ServicePageShell({
  eyebrow,
  title,
  description,
  roadmap,
}: ServicePageShellProps) {
  return (
    <section className="flex flex-1 items-center bg-background py-14 sm:py-20 lg:py-24">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl whitespace-pre-line text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
            {description}
          </p>

          <Card className="mt-8 sm:mt-10" hoverable>
            <p className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
              서비스 준비 중
            </p>
            <p className="mt-4 text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
              {roadmap}
            </p>
          </Card>

          <Link
            href="/"
            className="interactive-button mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-border-strong bg-surface px-5 py-3 text-base font-semibold text-foreground hover:bg-surface-subtle sm:w-auto"
          >
            HOME으로 돌아가기
          </Link>
        </div>
      </Container>
    </section>
  );
}
