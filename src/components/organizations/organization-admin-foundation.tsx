import Link from "next/link";

export const organizationAdminPresentationStates = ["PERMISSION_REQUIRED", "DATA_UNAVAILABLE", "ADMIN_UNAVAILABLE", "READ_ONLY_EMPTY"] as const;
export type OrganizationAdminPresentationState = (typeof organizationAdminPresentationStates)[number];

type StateContent = Readonly<{ eyebrow: string; title: string; description: string; notice: string }>;

const stateContent: Record<OrganizationAdminPresentationState, StateContent> = {
  PERMISSION_REQUIRED: { eyebrow: "접근 권한 필요", title: "조직 관리는 확인된 운영자만 이용할 수 있습니다.", description: "현재는 조직 운영 권한을 확인할 수 없어 관리 화면을 열지 않습니다.", notice: "공개 조직 안내는 계속 확인할 수 있습니다." },
  DATA_UNAVAILABLE: { eyebrow: "조직 정보 확인 불가", title: "조직 정보를 안전하게 불러올 수 없습니다.", description: "확인된 조직 범위가 없으므로 회원이나 운영 정보를 표시하지 않습니다.", notice: "조직 정보가 확인되기 전에는 관리 작업을 시작하지 않습니다." },
  ADMIN_UNAVAILABLE: { eyebrow: "조직 관리 준비 중", title: "조직 관리 기능을 준비하고 있습니다.", description: "조직과 운영 권한을 안전하게 확인하는 연결이 준비된 뒤 이용할 수 있습니다.", notice: "현재 화면에서는 저장, 승인, 초대 또는 역할 변경이 실행되지 않습니다." },
  READ_ONLY_EMPTY: { eyebrow: "읽기 전용 안내", title: "표시할 수 있는 조직 관리 정보가 없습니다.", description: "확인된 조직 데이터가 없는 상태를 위한 읽기 전용 화면입니다.", notice: "실제 조직, 회원, 역할 또는 활동 데이터를 사용하지 않습니다." },
};

export type OrganizationAdminPresentationModel = Readonly<{ state: OrganizationAdminPresentationState; organizationLabel: string; publicHref: string }>;

export function OrganizationAdminFoundation({ model }: Readonly<{ model: OrganizationAdminPresentationModel }>) {
  const content = stateContent[model.state];
  return <main className="flex min-h-dvh items-center bg-slate-50 px-4 py-10 text-slate-950 sm:px-6 sm:py-14"><section aria-labelledby="organization-admin-title" className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.10)]"><div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-blue-600 via-violet-600 to-orange-500"/><div className="p-6 sm:p-8"><p className="text-sm font-black tracking-[0.12em] text-violet-700">{content.eyebrow}</p><h1 id="organization-admin-title" className="mt-3 break-keep text-2xl font-black leading-tight sm:text-3xl">{content.title}</h1><p className="mt-4 text-base leading-7 text-slate-600">{content.description}</p><dl className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4"><div><dt className="text-sm font-bold text-slate-500">확인 대상</dt><dd className="mt-2 break-words text-base font-black">{model.organizationLabel}</dd></div><div className="mt-4 border-t border-slate-200 pt-4"><dt className="text-sm font-bold text-slate-500">현재 상태</dt><dd className="mt-2 text-sm font-semibold leading-6 text-slate-700">{content.notice}</dd></div></dl><Link href={model.publicHref} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-center text-base font-black text-white outline-none transition hover:bg-violet-700 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-300">조직 공개 안내로 돌아가기</Link><p className="mt-4 text-sm leading-6 text-slate-500">이 안내 화면은 조직 관리 권한을 부여하거나 확인된 조직 정보를 대신하지 않습니다.</p></div></section></main>;
}
