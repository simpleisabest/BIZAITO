import { AdminIcon } from "@/components/admin/admin-icon";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { requirePermission } from "@/lib/admin/authorization";

const flow = ["DATA", "고객군 설계", "동의 필터", "대상 추정", "AI 콘텐츠", "승인", "예약", "성과 분석"];
const sources = ["고객", "회원", "센터 고객", "상품", "서비스", "DATA", "콘텐츠", "이전 캠페인"];
const filters = ["센터", "지역", "카테고리", "관심사", "활동", "고객 상태", "이용 이력", "동의 상태"];
const creatives = ["캠페인명", "헤드라인", "광고 문구", "상세 문구", "CTA", "이미지 프롬프트", "숏폼 대본", "이메일 문구", "SMS 문구", "푸시 문구"];

export function CampaignStudioPresentation() {
  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0c1428] px-5 py-7 text-white shadow-xl shadow-slate-900/10 sm:px-8 sm:py-9" aria-labelledby="campaign-studio-title">
        <div className="absolute -right-16 -top-24 size-72 rounded-full bg-violet-500/15 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end"><div><div className="flex flex-wrap items-center gap-2"><AdminStatusBadge label="데모 미리보기" tone="demo" inverse /><AdminStatusBadge label="연결 안 됨" inverse /></div><p className="mt-5 text-[10px] font-bold tracking-[0.12em] text-violet-300">권한 범위 기반 인텔리전스</p><h2 id="campaign-studio-title" className="mt-2 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">AI 캠페인 스튜디오</h2><p className="mt-3 max-w-2xl break-keep text-sm leading-6 text-slate-400">개인정보 원문이나 SQL을 노출하지 않고, 동의 기반 고객군과 콘텐츠 제작 흐름을 설계합니다. 실제 발송·게시 기능은 연결되어 있지 않습니다.</p></div><button type="button" disabled title="AI 생성 기능 연결 안 됨" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-55"><AdminIcon name="sparkles" className="size-4" />캠페인 만들기</button></div>
      </section>

      <ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8" aria-label="캠페인 업무 흐름">{flow.map((step, index) => <li key={step} className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-500"><span className="grid size-6 shrink-0 place-items-center rounded-lg bg-violet-50 text-[10px] font-bold text-violet-500">{index + 1}</span><span className="break-keep">{step}</span></li>)}</ol>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-5">
          <section aria-labelledby="data-source-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold text-blue-600">1단계</p><h3 id="data-source-title" className="mt-1 text-lg font-bold">데이터 소스</h3><p className="mt-1 break-keep text-xs text-slate-500">권한과 센터 범위를 검증한 서버 조회만 사용할 수 있습니다.</p></div><AdminStatusBadge label="연결 안 됨" /></div><div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{sources.map((source) => <button key={source} type="button" disabled className="min-h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-left text-xs font-semibold text-slate-500 disabled:cursor-not-allowed">{source}</button>)}</div></section>
          <section aria-labelledby="audience-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold text-violet-600">2단계</p><h3 id="audience-title" className="mt-1 text-lg font-bold">고객군 설계</h3><p className="mt-1 break-keep text-xs text-slate-500">필수 동의 필터를 적용한 집계 기반 타기팅</p></div><AdminStatusBadge label="권한 필요" tone="warning" /></div><div className="mt-5 flex flex-wrap gap-2">{filters.map((filter) => <button key={filter} type="button" disabled className="min-h-10 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-500 disabled:cursor-not-allowed">+ {filter}</button>)}</div><div className="mt-5 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 p-5"><p className="text-[10px] font-bold text-blue-600">발송 가능 고객</p><p className="mt-1 text-3xl font-bold tracking-tight text-slate-950">—</p><p className="mt-1 break-keep text-xs text-slate-500">이메일·전화번호 원문은 노출하지 않습니다. 서버 동의 검증은 아직 연결되지 않았습니다.</p></div></section>
          <section aria-labelledby="creative-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div><p className="text-[10px] font-bold text-violet-600">콘텐츠 작업 공간</p><h3 id="creative-title" className="mt-1 text-lg font-bold">AI 콘텐츠 도구</h3><p className="mt-1 break-keep text-xs text-slate-500">화면 구조만 제공하며 AI 생성 API는 연결되어 있지 않습니다.</p></div><div className="mt-5 grid gap-2 sm:grid-cols-2">{creatives.map((creative) => <div key={creative} className="flex min-h-12 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-600"><span>{creative}</span><span className="text-[9px] font-bold text-slate-400">준비 중</span></div>)}</div></section>
        </div>

        <aside aria-labelledby="campaign-controls-title" className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.03)] sm:p-6 xl:sticky xl:top-24"><p className="text-[10px] font-bold text-slate-400">운영 통제</p><h3 id="campaign-controls-title" className="mt-1 text-lg font-bold">캠페인 준비 상태</h3><ul className="mt-5 space-y-3">{[["센터 범위", "사용 불가"], ["고객군 권한", "연결 안 됨"], ["동의 필터", "필수"], ["승인 절차", "연결 안 됨"], ["게시 채널", "비활성"], ["감사 로그", "기반 준비"]].map(([label, value]) => <li key={label} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 text-xs"><span className="text-slate-500">{label}</span><span className="text-right font-semibold text-slate-700">{value}</span></li>)}</ul><div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-xs font-bold text-amber-900">실제 게시 기능은 사용할 수 없습니다</p><p className="mt-1 break-keep text-[11px] leading-5 text-amber-800/70">생성·승인·예약·이메일·SMS·광고 내보내기는 별도 서버 권한과 감사 체계가 필요합니다.</p></div><button type="button" disabled className="mt-5 min-h-11 w-full rounded-xl bg-slate-950 px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-45">미리보기 계속</button></aside>
      </div>
    </div>
  );
}

export default async function CampaignStudioPage() {
  await requirePermission("data.read");
  return <CampaignStudioPresentation />;
}
