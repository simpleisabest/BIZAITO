import Link from "next/link";

type CenterSettingsPresentationProps = Readonly<{
  locale: string;
  center: Readonly<{
    name: string;
    status: string;
    code: string;
  }>;
}>;

const unavailableSettings = [
  ["공개 소개", "공개 프로필 Source가 연결되지 않았습니다."],
  ["연락 정보", "email, phone, address는 현재 표시하거나 입력받지 않습니다."],
  ["운영 정보", "운영 시간과 서비스 범위 Source가 연결되지 않았습니다."],
] as const;

export function CenterSettingsPresentation({ locale, center }: CenterSettingsPresentationProps) {
  const publicPath = `/center/${center.code}`;

  return <div className="space-y-5 sm:space-y-6">
    <header className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">CENTER SETTINGS</p><span className="rounded-full bg-neutral-100 px-3 py-2 text-[11px] font-bold text-neutral-700">READ ONLY</span></div>
      <p className="mt-5 break-words text-sm font-semibold text-neutral-600">{center.name}</p>
      <h1 className="mt-2 break-keep text-3xl font-semibold tracking-tight sm:text-4xl">센터 설정 상태를 확인하세요</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-600">현재 읽을 수 있는 센터 정보와 아직 연결되지 않은 설정을 구분합니다. 이 화면에서는 어떤 설정도 변경하거나 저장하지 않습니다.</p>
      <Link href={`/${locale}/center/admin`} className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-bold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-500">Center Overview로 돌아가기</Link>
    </header>

    <section aria-labelledby="readable-settings-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black tracking-[.14em] text-violet-700">VERIFIED CENTER CONTEXT</p><h2 id="readable-settings-title" className="mt-1 text-xl font-black">현재 확인 가능한 정보</h2></div><span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">READ ONLY</span></div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {[["센터명", center.name], ["운영 상태", center.status], ["공개 경로", publicPath]].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-4"><dt className="text-xs font-bold text-slate-500">{label}</dt><dd className="mt-2 break-words text-sm font-black text-slate-900 [overflow-wrap:anywhere]">{value}</dd></div>)}
      </dl>
      <p className="mt-4 text-xs leading-5 text-slate-500">표시된 값은 검증된 Center context 이후 loader가 읽은 기본 센터 정보입니다. 이 화면은 수정 권한을 부여하지 않습니다.</p>
    </section>

    <section aria-labelledby="unavailable-settings-title" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black tracking-[.14em] text-amber-800">DATA UNAVAILABLE</p><h2 id="unavailable-settings-title" className="mt-1 text-xl font-black text-amber-950">아직 확인할 수 없는 설정</h2></div><span className="rounded-full bg-white px-3 py-2 text-xs font-black text-amber-900">NOT CONNECTED</span></div>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-amber-900">빈 값이나 기본값이 아닙니다. 해당 설정 Source와 공개 범위가 연결되기 전까지 실제 설정값으로 표시하지 않습니다.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">{unavailableSettings.map(([label, description]) => <article key={label} className="min-w-0 rounded-xl border border-amber-200 bg-white p-4"><p className="text-xs font-black text-amber-800">BACKEND REQUIRED</p><h3 className="mt-2 font-black text-slate-950">{label}</h3><p className="mt-2 break-words text-sm leading-6 text-slate-600">{description}</p></article>)}</div>
    </section>

    <section aria-labelledby="change-boundary-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <p className="text-xs font-black tracking-[.14em] text-rose-700">ACTION UNAVAILABLE</p>
      <h2 id="change-boundary-title" className="mt-2 text-xl font-black">설정 변경은 아직 사용할 수 없습니다</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">저장·공개 전환·연락정보 변경은 mutation contract와 권한 검증이 연결된 뒤 제공해야 합니다. 민감한 변경에는 별도 재인증이 필요하지만, 현재 화면은 재인증을 실행하거나 성공한 것처럼 표시하지 않습니다.</p>
      <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-rose-50 px-3 py-2 text-xs font-black text-rose-800">REAUTH REQUIRED</span><span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">SAVE 0</span><span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">MUTATION 0</span></div>
      <button type="button" disabled aria-describedby="settings-action-reason" className="mt-5 min-h-12 w-full rounded-xl border border-slate-200 bg-slate-100 px-5 text-sm font-black text-slate-500 disabled:cursor-not-allowed sm:w-auto">설정 변경 연결 전</button>
      <p id="settings-action-reason" className="mt-2 text-xs leading-5 text-slate-500">변경 기능과 재인증 실행이 연결되지 않아 사용할 수 없습니다.</p>
    </section>

    <section aria-labelledby="sensitive-boundary-title" className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6"><p className="text-xs font-black tracking-[.14em] text-slate-500">SENSITIVE DATA BOUNDARY</p><h2 id="sensitive-boundary-title" className="mt-2 text-xl font-black">민감정보는 표시하지 않습니다</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">email, phone, address, 사업자등록정보, 결제·세금정보, private identifier, secret 또는 configuration value를 fixture나 placeholder로 만들지 않습니다.</p></section>
  </div>;
}
