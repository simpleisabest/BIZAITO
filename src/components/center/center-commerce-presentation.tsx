import Link from "next/link";

type CommerceKind = "sales" | "financial" | "settlements";

const contracts = {
  sales: {
    eyebrow: "CENTER SALES · READ ONLY", title: "주문·매출 연결 상태", description: "센터에서 발생한 거래를 확인하는 영역입니다.",
    unavailable: "주문·매출 DATA가 연결되지 않았습니다", detail: "주문, 고객, 상품, 거래일, 상태와 금액이 0이라는 의미가 아닙니다.",
    cards: [["주문 Source", "거래 발생과 센터 귀속"], ["고객 범위", "허용된 구매자 식별 범위"], ["금액 Source", "검증된 결제·환불 금액"], ["거래 상태", "검증된 주문 처리 상태"]],
  },
  financial: {
    eyebrow: "CENTER FINANCIAL · READ ONLY", title: "금융·수익 정책 경계", description: "센터의 금융·수익 관련 연결 상태와 정책 출처를 확인하는 영역입니다.",
    unavailable: "금융·수익 DATA와 정책이 연결되지 않았습니다", detail: "수익, 수익률, Revenue Share, 수수료, ROI 또는 성장률을 추정하지 않습니다.",
    cards: [["금융 DATA Source", "검증된 금융 정보 연결"], ["정책 provenance", "승인 주체와 정책 버전"], ["수익 구조", "승인된 계산식과 배분 기준"], ["규제 경계", "자격·상품·권유 범위 검증"]],
  },
  settlements: {
    eyebrow: "CENTER SETTLEMENTS · READ ONLY", title: "정산·지급 연결 상태", description: "정산 DATA와 실제 지급 기능의 연결 상태를 확인하는 영역입니다.",
    unavailable: "정산 DATA와 지급 기능이 연결되지 않았습니다", detail: "정산 예정액, 지급액, 보류금, 세금과 환불이 0원이라는 의미가 아닙니다.",
    cards: [["정산 Source", "검증된 거래와 정산 귀속"], ["공제·세금", "승인된 세금·환불·공제 기준"], ["검토 상태", "검증된 정산 검토 단계"], ["지급 실행", "승인·재인증·지급 Provider"]],
  },
} as const;

export function CenterCommercePresentation({ kind, locale }: { kind: CommerceKind; locale: string }) {
  const contract = contracts[kind];
  const actionLabel = kind === "sales" ? "회원 운영으로 이동" : kind === "financial" ? "Center Overview로 돌아가기" : "도움말 보기";
  const actionHref = kind === "sales" ? `/${locale}/center/admin/members` : kind === "financial" ? `/${locale}/center/admin` : `/${locale}/help/admin-operations`;
  return <div className="space-y-5 sm:space-y-6">
    <header className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold tracking-[.16em] text-neutral-500">{contract.eyebrow}</p><span className="rounded-full bg-neutral-100 px-3 py-2 text-[11px] font-bold">NOT CONNECTED</span></div><h1 className="mt-5 break-keep text-3xl font-semibold tracking-tight sm:text-4xl">{contract.title}</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-600">{contract.description} 현재는 연결 여부와 운영 경계만 표시합니다.</p><Link href={actionHref} className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-bold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-500">{actionLabel}</Link></header>

    <section aria-labelledby={`${kind}-unavailable-title`} className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6"><p className="text-xs font-black tracking-[.14em] text-amber-800">DATA UNAVAILABLE</p><h2 id={`${kind}-unavailable-title`} className="mt-2 text-xl font-black text-amber-950">{contract.unavailable}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-amber-900">{contract.detail} Provider와 tenant 범위가 검증되기 전에는 값, 합계 또는 레코드를 표시하지 않습니다.</p></section>

    <section aria-labelledby={`${kind}-contract-title`}><div className="flex flex-wrap items-end justify-between gap-2"><h2 id={`${kind}-contract-title`} className="text-xl font-black">연결 시 확인할 항목</h2><span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-600">READ ONLY</span></div><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{contract.cards.map(([label, description]) => <article key={label} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs font-black text-slate-500">NOT CONNECTED</p><h3 className="mt-2 break-words font-black">{label}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p><dl className="mt-4"><div><dt className="text-xs text-slate-500">현재 값</dt><dd className="mt-1 break-words text-sm font-black [overflow-wrap:anywhere]">표시하지 않음 · DATA Source 필요</dd></div></dl></article>)}</div></section>

    <section aria-labelledby={`${kind}-action-title`} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><p className="text-xs font-black tracking-[.14em] text-rose-700">ACTION UNAVAILABLE</p><h2 id={`${kind}-action-title`} className="mt-2 text-xl font-black">금액 처리와 상태 변경은 사용할 수 없습니다</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">결제, 승인, 환불, 정산, 보류 해제, 송금 또는 지급을 실행하지 않습니다. 실제 Backend·권한·재인증·감사 계약이 연결되기 전까지 변경 기능은 제공하지 않습니다.</p><button type="button" disabled className="mt-5 min-h-12 w-full rounded-xl border border-slate-200 bg-slate-100 px-5 text-sm font-black text-slate-500 disabled:cursor-not-allowed sm:w-auto">실행 기능 연결 전</button></section>

    <section aria-labelledby={`${kind}-privacy-title`} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6"><h2 id={`${kind}-privacy-title`} className="text-xl font-black">금융정보 보호 경계</h2><p className="mt-2 text-sm leading-6 text-slate-600">실제 계좌, 사업자·세금번호, 카드정보, 거래번호, 고객정보 또는 secret fixture를 표시하지 않습니다. Payment, Payout, Settlement 또는 외부 금융 API도 호출하지 않습니다.</p></section>
  </div>;
}
