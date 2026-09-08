type PeopleKind = "members" | "consultants";

const contracts = {
  members: {
    eyebrow: "CENTER MEMBERS · READ ONLY",
    title: "센터 회원 상태",
    purpose: "센터에 귀속된 회원의 관계와 상태를 확인하는 영역입니다.",
    unavailableTitle: "회원 운영 DATA가 연결되지 않았습니다",
    unavailableBody: "회원 수가 0명이라는 의미가 아닙니다. 검증된 센터 귀속과 조회 범위가 연결될 때까지 사람 목록과 활동 수치를 표시하지 않습니다.",
    searchLabel: "회원 검색",
    searchHint: "이름, 연락처 또는 private identifier를 입력하거나 전송하지 않습니다.",
    sections: [
      ["관계 상태", "센터와 회원의 유효한 관계 상태"],
      ["가입·귀속", "가입 시점과 검증된 센터 귀속"],
      ["이용 상태", "회원 플랜과 활동 상태"],
      ["최근 활동", "허용된 범위의 마지막 활동 시점"],
    ],
    privacy: "연락정보와 개인 식별자는 목적과 권한이 검증된 최소 범위에서만 표시해야 합니다.",
  },
  consultants: {
    eyebrow: "CENTER CONSULTANTS · READ ONLY",
    title: "Consultant 활동 상태",
    purpose: "센터에서 활동하는 Consultant의 전문역량과 운영 상태를 확인하는 영역입니다.",
    unavailableTitle: "Consultant 운영 DATA가 연결되지 않았습니다",
    unavailableBody: "활동 Consultant가 0명이라는 의미가 아닙니다. 검증된 소속과 조회 범위가 연결될 때까지 사람, 프로필, 성과 또는 수익 정보를 표시하지 않습니다.",
    searchLabel: "Consultant 검색",
    searchHint: "이름이나 실제 개인정보를 입력하지 않는 test-only 검색 표현입니다.",
    sections: [
      ["소속 상태", "현재 센터와 검증된 활동 관계"],
      ["전문영역", "검증된 서비스 분야와 제공 범위"],
      ["활동 상태", "운영 가능 여부와 최근 활동"],
      ["배정 상태", "허용된 업무와 배정 범위"],
    ],
    privacy: "프로필, 연락정보, 성과와 수익은 검증된 목적과 조회 권한 없이 표시하지 않습니다.",
  },
} as const;

export function CenterPeoplePresentation({ kind }: { kind: PeopleKind }) {
  const contract = contracts[kind];
  const descriptionId = `${kind}-search-description`;

  return <div className="space-y-5 sm:space-y-6">
    <header><p className="text-xs font-black tracking-[.16em] text-violet-700">{contract.eyebrow}</p><h1 className="mt-2 break-keep text-2xl font-black tracking-[-.04em] sm:text-3xl">{contract.title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{contract.purpose}</p></header>

    <section aria-labelledby={`${kind}-unavailable-title`} className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6"><p className="text-xs font-black tracking-[.14em] text-amber-800">DATA UNAVAILABLE</p><h2 id={`${kind}-unavailable-title`} className="mt-2 text-xl font-black text-amber-950">{contract.unavailableTitle}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-amber-900">{contract.unavailableBody}</p></section>

    <section aria-labelledby={`${kind}-search-title`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black tracking-[.14em] text-slate-500">NOT CONNECTED</p><h2 id={`${kind}-search-title`} className="mt-1 text-xl font-black">{contract.searchLabel}</h2></div><span className="rounded-full bg-slate-100 px-3 py-2 text-[10px] font-black text-slate-600">ACTION UNAVAILABLE</span></div><label htmlFor={`${kind}-search`} className="mt-5 block text-sm font-bold text-slate-700">{contract.searchLabel} — DATA 연결 후 사용</label><div className="mt-2 flex min-w-0 flex-col gap-2 sm:flex-row"><input id={`${kind}-search`} aria-describedby={descriptionId} disabled className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base disabled:cursor-not-allowed" placeholder="검색 기능 연결 전" /><button type="button" disabled className="min-h-12 rounded-xl border border-slate-200 bg-slate-100 px-5 text-sm font-bold text-slate-500 disabled:cursor-not-allowed">검색 연결 전</button></div><p id={descriptionId} className="mt-2 text-xs leading-5 text-slate-500">{contract.searchHint}</p></section>

    <section aria-labelledby={`${kind}-fields-title`}><h2 id={`${kind}-fields-title`} className="text-xl font-black">DATA 연결 시 확인할 항목</h2><p className="mt-2 text-sm leading-6 text-slate-500">현재는 항목 계약만 표시하며 사람 레코드는 만들지 않습니다.</p><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{contract.sections.map(([label, description]) => <article key={label} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[10px] font-black tracking-[.12em] text-slate-400">NOT CONNECTED</p><h3 className="mt-2 break-words text-lg font-black">{label}</h3><p className="mt-2 break-words text-sm leading-6 text-slate-600">{description}</p><dl className="mt-4 rounded-xl bg-slate-50 p-3 text-sm"><dt className="text-xs font-bold text-slate-500">현재 상태</dt><dd className="mt-1 font-black text-slate-700">표시하지 않음</dd></dl></article>)}</div></section>

    <section aria-labelledby={`${kind}-privacy-title`} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><p className="text-xs font-black tracking-[.14em] text-violet-700">PRIVACY BOUNDARY</p><h2 id={`${kind}-privacy-title`} className="mt-2 text-xl font-black">사람 DATA 보호</h2><p className="mt-2 text-sm leading-6 text-slate-600">{contract.privacy}</p><p className="mt-3 text-sm font-bold text-slate-500">현재 화면에는 email, phone, address, 내부 user ID 또는 실제 사람 fixture가 없습니다.</p></section>
  </div>;
}
