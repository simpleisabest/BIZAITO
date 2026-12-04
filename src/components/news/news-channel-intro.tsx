import Link from "next/link";

const radarSteps = ["수집", "중복 제거", "팩트체크", "편집 승인", "발행", "SEO·GEO·AEO"] as const;

/**
 * BIZAITO NEWS 채널 소개 띠.
 * 뉴스 목록 위에 채널의 역할(전 세계 AI 뉴스 + 좋은 SaaS 비교)과 수집 파이프라인을 먼저 보여준다.
 */
export function NewsChannelIntro() {
  return (
    <section aria-labelledby="news-channel-title" className="border-b border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
          <div className="min-w-0">
            <p className="text-[11px] font-black tracking-[0.2em] text-orange-300">
              AI NEWS RADAR · GLOBAL AI · SAAS REVIEW
            </p>
            <h1
              id="news-channel-title"
              className="mt-2 text-2xl font-black leading-tight tracking-tight sm:text-3xl"
            >
              전 세계 AI 뉴스와
              <br className="sm:hidden" /> 좋은 SaaS를 비교합니다
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              레이더가 공식 API·RSS·뉴스룸에서 수집한 소식을 검증해 기사로 만들고, 그 흐름에서
              쓸 만한 SaaS를 골라 소개·비교합니다. 기사는 검색(SEO)과 생성형 AI 인용(GEO·AEO)
              구조를 함께 갖춥니다.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Link
                className="interactive-button inline-flex min-h-11 items-center justify-center rounded-full border border-orange-400 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:brightness-95"
                href="/market"
              >
                비교한 SaaS 스토어에서 보기
              </Link>
              <Link
                className="interactive-button inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"
                href="/seller"
              >
                내 SaaS 소개 요청
              </Link>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[11px] font-bold tracking-[0.14em] text-slate-400">RADAR PIPELINE</p>
            <ol className="mt-3 flex flex-wrap gap-1.5">
              {radarSteps.map((step, index) => (
                <li
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-slate-200"
                  key={step}
                >
                  <span aria-hidden="true" className="text-orange-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[11px] leading-5 text-slate-400">
              원문 전문 복제와 출처 없는 재작성은 하지 않습니다. 확인일과 원출처를 함께
              남깁니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
