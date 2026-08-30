import Link from "next/link";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";

const readiness = [
  ["기업 핵심지표", "집계 규칙 필요", "준비 중"],
  ["데이터 완성도", "Source·Period·Reviewer 연결 필요", "미검증"],
  ["계약 검증률", "계약 원장 미연결", "연결 안 됨"],
  ["감사로그 상태", "Append-only 기반 존재", "기반 준비"],
  ["보안 준비도", "Remote ACL 확인 필요", "미검증"],
  ["Data Room", "문서 레지스트리 미구현", "준비 중"],
] as const;

const categories = [
  ["기업 개요", "센터·회원·서비스·성장률", "집계 소스 미연결"],
  ["재무", "매출·수익 구조·미정산·환불", "재무 원장 미연결"],
  ["고객·성장", "활성률·유지율·센터장 후보", "지표 정의 필요"],
  ["센터 네트워크", "유형·상태·성과·리스크", "CENTER-00 적용 전"],
  ["계약·법무", "계약·약관·개인정보·동의", "Source of Truth 검토 필요"],
  ["기술·보안", "시스템·권한·배포·백업·사고", "Remote 확인 안 됨"],
  ["AI 운영", "에이전트 실행·승인·실패·감사", "AI Runtime 미연결"],
] as const;

const rooms = ["01 Corporate", "02 Financial", "03 Customers", "04 Centers", "05 Contracts", "06 Legal", "07 Technology", "08 Security", "09 Intellectual Property", "10 Operations", "11 AI Systems", "12 Audit Logs"];

export default function DueDiligencePreviewPage() {
  return <div className="mx-auto w-full max-w-[1600px] space-y-6">
    <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex flex-wrap gap-2"><AdminStatusBadge label="데모 화면" tone="demo" /><AdminStatusBadge label="외부 공유 비활성" tone="warning" /></div><p className="mt-5 text-[10px] font-black tracking-[.14em] text-violet-600">CORPORATE GOVERNANCE</p><h2 className="mt-2 text-3xl font-black tracking-[-.04em] text-slate-950">M&amp;A 실사 대응 센터</h2><p className="mt-3 max-w-3xl break-keep text-sm leading-6 text-slate-500">투자·제휴·기업가치 평가를 위한 정보 구조 프리뷰입니다. 실제 기업가치, 재무 사실, 개인정보 또는 실사 문서를 표시하거나 내보내지 않습니다.</p></div><Link href="/admin-preview" className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-600">대시보드로 돌아가기</Link></div></header>

    <section aria-labelledby="readiness-title"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.12em] text-slate-400">DUE DILIGENCE READINESS</p><h2 id="readiness-title" className="mt-1 text-xl font-black">실사 준비도</h2></div><p className="text-xs font-bold text-violet-600">데모 · 실제 점수 없음</p></div><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{readiness.map(([title, detail, status]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><h3 className="font-bold text-slate-900">{title}</h3><span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{status}</span></div><p className="mt-3 break-keep text-xs leading-5 text-slate-500">{detail}</p></article>)}</div></section>

    <section aria-labelledby="category-title" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7"><h2 id="category-title" className="text-xl font-black">실사 정보 구조</h2><p className="mt-1 text-sm text-slate-500">Aggregate 우선 · PII 기본 비노출 · 지표별 근거 연결</p><div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{categories.map(([title, scope, state]) => <article key={title} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"><h3 className="font-bold text-slate-900">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{scope}</p><p className="mt-3 text-[10px] font-bold text-amber-700">{state}</p></article>)}</div></section>

    <section aria-labelledby="room-title" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="room-title" className="text-xl font-black">Data Room 구조</h2><p className="mt-1 text-sm text-slate-500">문서 저장·다운로드·공유 기능은 구현하지 않았습니다.</p></div><AdminStatusBadge label="준비 중" /></div><ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{rooms.map((room) => <li key={room} className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600">{room}</li>)}</ol></section>

    <aside className="rounded-2xl border border-red-100 bg-red-50 p-5"><h2 className="font-black text-red-800">고위험 업무 게이트</h2><p className="mt-2 break-keep text-sm leading-6 text-red-700">대량 export, 외부 공유, 권한 변경, 정산 확정, 법적 문서 게시에는 향후 재인증 + 별도 권한 + 승인 workflow + 사유/승인 참조 + append-only audit가 필요합니다. Super Admin 역할만으로 허용하지 않습니다.</p></aside>
  </div>;
}
