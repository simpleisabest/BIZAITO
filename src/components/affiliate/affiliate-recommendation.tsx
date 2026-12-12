import { AFFILIATE_DISCLOSURE, recommendationsFor } from "@/config/affiliate-partners";

/**
 * 정보성 글·무료 도구 아래에 붙는 제휴 추천 카드.
 *
 * - 서버 컴포넌트라 추가 요청이 없다(정적·ISR 그대로).
 * - 카드 전체가 링크이고, 새 창으로 열린다. `sponsored`·`nofollow` 를 함께 단다.
 * - 고단가 B2B CPA·결제 랜딩(`/salesman365`, `/enterprise`, `/p/*`, 스토어 결제)에는 쓰지 않는다.
 * - `variant`: `magazine`(매거진 크림 바탕) / `app`(앱 카드 토큰)
 */
export function AffiliateRecommendation({
  category,
  heading = "이 글과 함께 쓰는 도구",
  limit = 2,
  variant = "app",
  className = "",
}: {
  category?: string | null;
  heading?: string;
  limit?: number;
  variant?: "magazine" | "app";
  className?: string;
}) {
  const items = recommendationsFor(category, limit);
  if (items.length === 0) return null;

  const magazine = variant === "magazine";
  const shell = magazine
    ? "rounded-3xl border border-slate-200 bg-white p-6 sm:p-7"
    : "rounded-[var(--radius-card)] border border-border bg-surface p-5 sm:p-6";
  const eyebrow = magazine ? "text-orange-600" : "text-primary";
  const title = magazine ? "text-slate-950" : "text-foreground";
  const cardBase = magazine
    ? "rounded-2xl border border-slate-200 bg-[#fbf9f5] p-5 transition hover:border-orange-300 hover:shadow-sm"
    : "rounded-xl border border-border bg-surface-subtle p-4 transition hover:border-border-strong hover:bg-surface";
  const badge = magazine
    ? "bg-orange-50 text-orange-700 ring-orange-100"
    : "bg-primary-soft text-primary ring-primary/10";
  const name = magazine ? "text-slate-950" : "text-foreground";
  const body = magazine ? "text-slate-600" : "text-text-secondary";
  const cta = magazine ? "text-orange-700" : "text-primary";
  const note = magazine ? "text-slate-400" : "text-text-muted";

  return (
    <aside aria-labelledby="affiliate-recommendation" className={`${shell} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`text-[10px] font-black tracking-[0.2em] ${eyebrow}`}>TOOLS I USE</p>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${badge}`}>제휴</span>
      </div>
      <h2 className={`mt-2 text-lg font-black tracking-tight ${title}`} id="affiliate-recommendation">
        {heading}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((partner) => (
          <li key={partner.id}>
            <a
              className={`interactive-card flex h-full flex-col ${cardBase}`}
              href={partner.href}
              rel="sponsored nofollow noopener noreferrer"
              target="_blank"
            >
              <span className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${badge}`}>
                {partner.badge}
              </span>
              <span className={`mt-2 text-base font-black ${name}`}>{partner.name}</span>
              <span className={`mt-1 text-[13px] font-semibold ${body}`}>{partner.tagline}</span>
              <span className={`mt-2 text-[12.5px] leading-6 ${body}`}>{partner.description}</span>
              <span className={`mt-3 text-[13px] font-bold ${cta}`}>
                {partner.action}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only">(새 창에서 열림)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className={`mt-4 text-[11px] leading-5 ${note}`}>{AFFILIATE_DISCLOSURE}</p>
    </aside>
  );
}
