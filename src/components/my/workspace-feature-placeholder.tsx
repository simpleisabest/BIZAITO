import { requireMemberSession } from "@/lib/member/member-center";

type WorkspaceFeaturePlaceholderProps = Readonly<{
  title: string;
  description: string;
  eyebrow: string;
  nextPath: `/my/${string}`;
}>;

export async function WorkspaceFeaturePlaceholder({ title, description, eyebrow, nextPath }: WorkspaceFeaturePlaceholderProps) {
  await requireMemberSession(nextPath);

  return (
    <div className="min-h-[calc(100dvh-72px)] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
      <section className="mx-auto max-w-5xl rounded-3xl border border-[#e6eaf0] bg-white p-6 shadow-[0_8px_30px_rgba(18,58,140,.05)] sm:p-9">
        <span className="inline-flex rounded-full bg-[linear-gradient(90deg,rgba(49,93,255,.10),rgba(122,66,232,.08))] px-3 py-1.5 text-[11px] font-extrabold tracking-[.13em] text-[#315dff]">
          {eyebrow}
        </span>
        <h1 className="mt-5 text-3xl font-black tracking-[-.035em] text-[#18243a] sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl break-keep text-sm leading-7 text-[#697386] sm:text-base">{description}</p>
        <div className="mt-8 rounded-2xl border border-[#dce4f2] bg-[#f7f9fc] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[#edf2ff] text-[#315dff]" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5"><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z"/><path d="m18 14 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z"/></svg>
            </span>
            <div><p className="text-xs font-extrabold tracking-[.12em] text-[#7a42e8]">COMING SOON</p><p className="mt-1 text-sm font-bold text-[#18243a]">기능 연결 준비 중</p></div>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#697386]">BIZAITO Workspace의 동일한 탐색 구조 안에서 이 기능을 순차적으로 연결할 예정입니다.</p>
        </div>
      </section>
    </div>
  );
}
