import Link from "next/link";

const entries = {
  "center-manager": "센터장",
  instructor: "Consultant",
  journalist: "기자단",
} as const;

export default async function ChallengePreviewPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const label = entries[type as keyof typeof entries];

  if (!label) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 py-16 text-center">
        <div>
          <p className="text-xs font-bold tracking-[.14em] text-primary">PREVIEW</p>
          <h1 className="mt-3 text-2xl font-black text-foreground">준비 중인 참여 안내</h1>
          <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-white">홈으로 돌아가기</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 py-16">
      <section className="w-full rounded-3xl border border-border bg-surface p-6 text-center shadow-sm sm:p-10">
        <p className="text-xs font-bold tracking-[.14em] text-primary">BIZAITO 참여 Preview</p>
        <h1 className="mt-3 text-2xl font-black text-foreground">{label}</h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">{label} 참여 안내와 지원 흐름을 준비하고 있습니다.</p>
        <span className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">DEMO · 신청 DB 미연결</span>
        <div className="mt-7 flex justify-center">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white">홈으로 돌아가기</Link>
        </div>
      </section>
    </main>
  );
}
