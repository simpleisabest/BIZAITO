export function ProfileCompletion() {
  return (
    <section aria-labelledby="profile-completion-heading" className="interactive-card rounded-2xl border border-purple-200/70 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold tracking-[0.12em] text-purple-700">PROGRESSIVE PROFILE</p>
      <h2 className="mt-2 text-xl font-bold text-foreground" id="profile-completion-heading">프로필 완성</h2>
      <p className="mt-3 text-sm leading-6 text-text-secondary">프로필을 완성하면 향후 더 정확한 추천을 받을 수 있습니다.</p>
      <div className="mt-5 rounded-xl bg-purple-50 p-4 text-xs leading-5 text-purple-800">
        현재 정확한 완성도를 계산할 데이터와 편집 Route가 없어 임의의 퍼센트를 표시하지 않습니다.
      </div>
    </section>
  );
}
