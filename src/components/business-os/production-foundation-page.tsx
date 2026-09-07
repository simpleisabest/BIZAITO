import Link from "next/link";

type FoundationPageProps = Readonly<{
  eyebrow: string;
  title: string;
  description: string;
  facts: readonly string[];
  nextAction: Readonly<{ href: string; label: string }>;
}>;

export function ProductionFoundationPage({ eyebrow, title, description, facts, nextAction }: FoundationPageProps) {
  return (
    <main className="min-w-0 bg-white px-4 py-12 text-neutral-950 sm:px-6 sm:py-16">
      <div className="mx-auto w-full max-w-5xl">
        <header className="rounded-3xl border border-neutral-200 bg-neutral-950 px-5 py-7 text-white sm:px-8 sm:py-10">
          <p className="text-xs font-semibold tracking-[.16em] text-violet-300">{eyebrow} · DEMO FOUNDATION</p>
          <h1 className="mt-3 break-words text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-neutral-300 sm:text-base">{description}</p>
          <span className="mt-6 inline-flex rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-2 text-xs font-semibold text-amber-100">NO LIVE SERVICE · NO EXTERNAL EXECUTION</span>
        </header>

        <section aria-labelledby="foundation-boundary" className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <h2 className="sr-only" id="foundation-boundary">현재 제공 범위</h2>
          {facts.map((fact) => <article key={fact} className="min-w-0 rounded-2xl border border-neutral-200 p-5"><p className="text-xs font-semibold tracking-wide text-neutral-500">VERIFIED BOUNDARY</p><p className="mt-3 break-words text-sm leading-6 text-neutral-700">{fact}</p></article>)}
        </section>

        <section className="mt-7 border-l-2 border-violet-500 px-5 py-2">
          <h2 className="font-semibold">다음 행동은 사람이 선택합니다.</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">이 페이지는 제품 구조와 안전 경계를 설명하는 공개 Frontend입니다. 저장, 자동 실행, 계약, 결제, 정산, 외부 연락을 수행하지 않습니다.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={nextAction.href} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white">{nextAction.label}</Link>
            <Link href="/help" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 px-5 text-sm font-semibold">HELP 확인</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
