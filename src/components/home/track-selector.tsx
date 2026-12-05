import Link from "next/link";

const memberPoints = [
  "전 세계 AI 뉴스와 좋은 SaaS 비교",
  "검증된 AI 전문가에게 프로젝트 의뢰",
  "회원가입 후 SaaS 구매·이용 관리",
] as const;

const sellerPoints = [
  "상품 정보만 입력하면 바로 등록·공개",
  "AI가 상세페이지 초안을 자동 생성",
  "판매·문의·정산을 한 화면에서 관리",
] as const;

function CheckIcon({ tone = "text-primary" }: { tone?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`mt-0.5 size-4 shrink-0 ${tone}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      viewBox="0 0 24 24"
    >
      <path d="m5 12.5 4.2 4.2L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 크몽형 2-트랙 진입 화면.
 * 왼쪽은 일반 회원(찾고 사는 쪽), 오른쪽은 전문가·셀러(등록하고 파는 쪽)로 나눈다.
 */
export function TrackSelector() {
  return (
    <section aria-labelledby="track-title" className="border-t border-border bg-background py-12 sm:py-16">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-primary">START HERE</p>
          <h2 id="track-title" className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            어떤 쪽으로 시작하시겠어요?
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
            찾고 사는 회원과, 등록하고 파는 전문가·셀러의 화면을 나눴습니다.
          </p>
        </div>

        <div className="mt-8 grid min-w-0 gap-4 lg:grid-cols-2">
          <article
            className="interactive-card flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-sm sm:p-8"
            data-track="member"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-primary-soft px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-primary">
                FOR MEMBERS
              </span>
              <span className="text-xs font-semibold text-text-muted">일반 회원</span>
            </div>
            <h3 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-[1.75rem]">
              AI를 찾고,
              <br />
              배우고, 삽니다
            </h3>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              AI 뉴스와 SaaS를 비교하고, 필요한 전문가에게 바로 의뢰하세요. 회원가입하면 구매와
              이용 내역이 MY BIZAITO에 쌓입니다.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {memberPoints.map((point) => (
                <li className="flex gap-2 text-sm font-medium text-foreground" key={point}>
                  <CheckIcon />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                className="interactive-button inline-flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                href="/signup"
              >
                회원가입 하고 시작하기
              </Link>
              <Link
                className="interactive-button inline-flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                href="/store"
              >
                스토어 둘러보기
              </Link>
            </div>
          </article>

          <article
            className="interactive-card relative flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-[#1b2a4a] bg-[#0d1830] p-6 text-white shadow-lg sm:p-8"
            data-track="seller"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[#f97316]/25 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-[#315dff]/25 blur-3xl"
            />
            <div className="relative flex items-center justify-between gap-3">
              <span className="rounded-full bg-[#f97316] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-white">
                FOR SELLERS
              </span>
              <span className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/75">
                지금 바로 등록 가능
              </span>
            </div>
            <h3 className="relative mt-4 text-2xl font-bold leading-snug tracking-tight sm:text-[1.75rem]">
              내 SaaS를 등록하고,
              <br />
              AI 상세페이지로 팝니다
            </h3>
            <p className="relative mt-3 text-sm leading-6 text-white/70">
              복잡한 페이지 제작 없이 상품 정보·파일·가격만 직접 등록하세요. 등록 즉시 스토어와
              신상품 매거진에 공개되고, 1:1 문의·후기·정산까지 이어집니다.
            </p>
            <ul className="relative mt-5 flex-1 space-y-2.5">
              {sellerPoints.map((point) => (
                <li className="flex gap-2 text-sm font-medium text-white/90" key={point}>
                  <CheckIcon tone="text-[#fbbf24]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="relative mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                className="interactive-button inline-flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-button)] border border-[#f97316] bg-[#f97316] px-5 py-3 text-sm font-semibold text-white hover:brightness-95"
                href="/seller"
              >
                100% 셀프 입점하기
              </Link>
              <Link
                className="interactive-button inline-flex min-h-12 flex-1 items-center justify-center rounded-[var(--radius-button)] border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                href="/seller#flow"
              >
                판매 흐름 보기
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
