import Link from "next/link";

export const joinInvitationStates = ["INVALID_CODE", "AUTH_REQUIRED", "BACKEND_UNAVAILABLE"] as const;
export type JoinInvitationState = (typeof joinInvitationStates)[number];

type StateContent = Readonly<{ eyebrow: string; title: string; description: string; notice: string; actionLabel: string; actionHref: (code: string) => string; tone: "danger" | "notice" | "neutral" }>;

const stateContent: Record<JoinInvitationState, StateContent> = {
  INVALID_CODE: { eyebrow: "초대 링크 확인 필요", title: "초대 코드 형식이 올바르지 않습니다.", description: "주소가 일부 누락되었거나 변경되었을 수 있습니다. 받은 링크 전체를 다시 확인해 주세요.", notice: "이 코드로는 조직 가입을 진행할 수 없습니다.", actionLabel: "초대 도움말 보기", actionHref: () => "/ko/help/organization-registration", tone: "danger" },
  AUTH_REQUIRED: { eyebrow: "로그인 필요", title: "로그인 후 초대 확인을 계속해 주세요.", description: "로그인은 본인 확인을 위한 단계입니다. 로그인만으로 조직 가입이 완료되지는 않습니다.", notice: "코드 형식만 확인했습니다. 실제 초대의 존재와 상태는 아직 확인되지 않았습니다.", actionLabel: "로그인 화면으로 이동", actionHref: (code) => `/login?reason=session_required&next=${encodeURIComponent(`/join/${code}`)}`, tone: "notice" },
  BACKEND_UNAVAILABLE: { eyebrow: "초대 확인 준비 중", title: "지금은 초대 상태를 확인할 수 없습니다.", description: "조직 가입 연결이 준비되면 실제 초대 여부와 사용 가능 상태를 확인할 수 있습니다.", notice: "현재 화면에서는 가입이 실행되지 않으며 멤버십도 생성되지 않습니다.", actionLabel: "초대 도움말 보기", actionHref: () => "/ko/help/organization-registration", tone: "neutral" },
};

const toneClasses: Record<StateContent["tone"], string> = { danger: "border-red-200 bg-red-50 text-red-800", notice: "border-amber-200 bg-amber-50 text-amber-900", neutral: "border-slate-200 bg-slate-50 text-slate-700" };

export function JoinInvitationPresentation({ state, code }: Readonly<{ state: JoinInvitationState; code: string }>) {
  const content = stateContent[state];
  return <section className="flex min-h-[calc(100dvh-12rem)] items-center px-4 py-10 sm:px-6 sm:py-14"><div className="mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.10)]"><div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-blue-600 via-violet-600 to-orange-500"/><div className="p-6 sm:p-8"><p className="text-sm font-black tracking-[0.12em] text-violet-700">{content.eyebrow}</p><h1 className="mt-3 break-keep text-2xl font-black leading-tight text-slate-950 sm:text-3xl">{content.title}</h1><p className="mt-4 text-base leading-7 text-slate-600">{content.description}</p><dl className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4"><div><dt className="text-sm font-bold text-slate-500">전달된 초대 코드</dt><dd className="mt-2 break-all font-mono text-base font-black tracking-wide text-slate-950">{code || "확인할 수 없음"}</dd></div></dl><p className={`mt-4 rounded-2xl border p-4 text-sm font-semibold leading-6 ${toneClasses[content.tone]}`}>{content.notice}</p><Link href={content.actionHref(code)} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-center text-base font-black text-white outline-none transition hover:bg-violet-700 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-300">{content.actionLabel}</Link><p className="mt-4 text-sm leading-6 text-slate-500">초대 코드는 조직 확인에만 사용하며 광고 수신 동의나 조직 가입 동의를 대신하지 않습니다.</p></div></div></section>;
}
