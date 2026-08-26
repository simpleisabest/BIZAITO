import { DashboardEmptyState } from "./dashboard-empty-state";

export function MyActivity({ activities }: { activities: Array<{ id: string; event_type: string; occurred_at: string }> }) {
  return (
    <section aria-labelledby="my-activity-heading" className="interactive-card rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold tracking-[0.12em] text-primary">MY ACTIVITY</p>
      <h2 className="mt-2 text-xl font-bold text-foreground" id="my-activity-heading">저장한 자산과 활동</h2>
      <div className="mt-4">{activities.length ? <div className="space-y-2">{activities.map((activity) => <article className="rounded-xl border border-border p-3" key={activity.id}><p className="text-sm font-bold text-foreground">{activityLabel(activity.event_type)}</p><p className="mt-1 text-xs text-text-muted">{new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(activity.occurred_at))}</p></article>)}</div> : <DashboardEmptyState
          actionHref="/projects"
          actionLabel="PROJECTS 둘러보기"
          description="저장, 수강, 팔로우, 최근 검색 데이터 연결 전에는 빈 상태로 표시됩니다."
          title="아직 표시할 회원 활동이 없습니다."
        />}</div>
    </section>
  );
}

function activityLabel(eventType: string) {
  return ({ consent_changed: "동의 정보를 변경했습니다.", login: "로그인했습니다.", logout: "로그아웃했습니다.", profile_updated: "프로필을 수정했습니다.", signup_completed: "회원가입을 완료했습니다." } as Record<string, string>)[eventType] ?? "회원 활동이 기록되었습니다.";
}
