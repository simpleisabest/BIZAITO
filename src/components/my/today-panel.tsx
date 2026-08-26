import { DashboardEmptyState } from "./dashboard-empty-state";

type TodaySummary={contractUpcoming:number;followUp:number;hot:number;incompleteTasks:number;notifications:number;todayCount:number};

export function TodayPanel({summary}:{summary:TodaySummary}) {
  const hasData=Object.values(summary).some(value=>value>0);
  return (
    <section aria-labelledby="today-heading" className="interactive-card rounded-3xl border border-primary/15 bg-[linear-gradient(135deg,#ffffff_0%,#f4f7ff_72%,#fff8f3_100%)] p-6 shadow-[0_16px_40px_rgba(37,99,235,0.08)] sm:p-8">
      <p className="text-xs font-bold tracking-[0.16em] text-primary">TODAY</p>
      <h2 className="mt-2 text-2xl font-bold text-foreground" id="today-heading">다음에 무엇을 해볼까요?</h2>
      <p className="mt-2 text-sm leading-6 text-text-secondary">개인화 추천이 준비되기 전에는 관측되지 않은 활동이나 AI 추천을 표시하지 않습니다.</p>
      <div className="mt-5">
        {hasData ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[["오늘 일정",summary.todayCount],["HOT Lead",summary.hot],["Follow-up",summary.followUp],["미완료 Task",summary.incompleteTasks],["계약예정",summary.contractUpcoming],["알림",summary.notifications]].map(([label,value])=><div className="rounded-xl border border-primary/10 bg-white p-4" key={label}><p className="text-xs font-bold text-text-muted">{label}</p><p className="mt-1 text-xl font-bold text-foreground">{value}</p></div>)}</div> :
        <DashboardEmptyState
          actionHref="/tools"
          actionLabel="TOOLS 둘러보기"
          description="현재 이용할 수 있는 AI 도구와 공개 서비스를 먼저 탐색해 보세요."
          title="아직 이어서 할 작업이 없습니다."
        />}
      </div>
    </section>
  );
}
