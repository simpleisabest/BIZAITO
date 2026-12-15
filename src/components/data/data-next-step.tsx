import Link from "next/link";

/**
 * 데이터 레이더 목록 바로 아래에 붙는 전환 CTA.
 *
 * 공고·정책 자료를 읽은 방문자가 바로 실행으로 넘어가도록 세 갈래만 둔다.
 * 1) 비자이토 스토어 — 사업계획서·자격 검토를 1분 안에 신청
 * 2) 오토액션 — 매일 검색 유입 글이 자동 발행되는 홈페이지
 * 3) 온라인 세일즈맨 365 — 지점·사원별 전용몰 + 자동 블로그
 *
 * 레이더 데이터(공고)와 성격이 다른 상품이므로 목록 카드와 구분되는 톤으로 두고,
 * 가격은 여기서 먼저 꺼내지 않는다.
 */

const NEXT_STEPS = [
  {
    description: "공고를 찾았으면 다음은 신청입니다. 사업계획서·자격 검토를 1분 안에 접수하세요.",
    eyebrow: "STORE",
    href: "https://www.bizaito.com/store",
    label: "비자이토 스토어에서 1분 신청",
  },
  {
    description: "내 홈페이지에 매일 검색 유입 글이 자동 발행되는 시스템.",
    eyebrow: "AUTOACTION",
    href: "https://autoaction.site",
    label: "오토액션 보기",
  },
  {
    description: "프랜차이즈·지점·사원마다 전용몰과 블로그가 자동으로 쌓이는 구조.",
    eyebrow: "SALESMAN 365",
    href: "/salesman365",
    label: "온라인 세일즈맨 365",
  },
] as const;

export function DataNextStep() {
  return (
    <section aria-labelledby="data-next-step-heading" className="min-w-0 rounded-2xl border border-border-strong bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-bold tracking-[0.14em] text-primary">NEXT STEP</p>
        <h2 className="text-lg font-bold leading-7 text-foreground sm:text-xl" id="data-next-step-heading">
          공고를 읽었다면, 이제 실행할 차례입니다
        </h2>
        <p className="text-sm leading-6 text-text-secondary">
          데이터는 조건을 알려 주고, 실행은 다음 한 걸음에서 갈립니다. 필요한 곳만 골라 누르세요.
        </p>
      </div>

      <ul className="mt-4 grid min-w-0 gap-2.5 md:grid-cols-3">
        {NEXT_STEPS.map((step) => {
          const internal = step.href.startsWith("/");
          const className =
            "interactive-card flex h-full min-w-0 flex-col rounded-xl border border-border bg-white p-4 shadow-sm hover:border-primary";
          return (
            <li className="min-w-0" key={step.eyebrow}>
              {internal ? (
                <Link className={className} href={step.href}>
                  <p className="text-[11px] font-bold tracking-[0.14em] text-primary">{step.eyebrow}</p>
                  <p className="mt-1.5 text-sm font-bold leading-6 text-foreground">{step.label}</p>
                  <p className="mt-1 text-xs leading-5 text-text-secondary">{step.description}</p>
                  <span className="mt-auto pt-3 text-sm font-bold text-primary">바로 가기 →</span>
                </Link>
              ) : (
                <a className={className} href={step.href} rel="noopener noreferrer" target="_blank">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-primary">{step.eyebrow}</p>
                  <p className="mt-1.5 text-sm font-bold leading-6 text-foreground">{step.label}</p>
                  <p className="mt-1 text-xs leading-5 text-text-secondary">{step.description}</p>
                  <span className="mt-auto pt-3 text-sm font-bold text-primary">바로 가기 ↗</span>
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
        <span>내 사이트 SEO 점수가 궁금하면</span>
        <a className="font-bold text-primary hover:underline" href="https://seo.bizaito.com/" rel="noopener noreferrer" target="_blank">
          seo.bizaito.com 무료 진단
        </a>
      </p>
    </section>
  );
}
