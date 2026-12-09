/**
 * 니오라 랜딩 — 움직이는 퍼널 다이어그램 (비용 0원 · SVG + CSS 애니메이션)
 *
 * 블로그 글·숏폼·SNS·검색에서 흘러온 관심(점)이 입체 깔때기로 모여
 * 30초 맞춤 진단 → 내 전용몰 → 카톡 상담·주문으로 이어지는 흐름을 보여 준다.
 * 외부 스크립트·영상 없이 CSS 키프레임만 쓰고, 모션 최소화 설정에서는 점을 숨긴다.
 */

const sources = ["블로그 글", "숏폼", "SNS", "검색"] as const;

const stages = [
  { no: "01", title: "30초 맞춤 진단", note: "세 가지만 고르면 끝" },
  { no: "02", title: "내 전용몰", note: "내 이름의 주소에서" },
  { no: "03", title: "카톡 상담 · 주문", note: "손님이 바로 이어지는 곳" },
] as const;

/** x0: 시작 가로 위치(px) · y0: 시작 세로 위치(px) · d: 애니메이션 지연(초) */
const dots = [
  { x0: -124, y0: 10, d: 0, tone: "#6D4AFF" },
  { x0: -92, y0: 34, d: 0.45, tone: "#B03BE8" },
  { x0: -62, y0: 6, d: 0.9, tone: "#8B5CF6" },
  { x0: -30, y0: 30, d: 0.2, tone: "#6D4AFF" },
  { x0: 0, y0: 12, d: 1.35, tone: "#B03BE8" },
  { x0: 32, y0: 32, d: 0.65, tone: "#8B5CF6" },
  { x0: 62, y0: 8, d: 1.1, tone: "#6D4AFF" },
  { x0: 94, y0: 32, d: 1.6, tone: "#B03BE8" },
  { x0: 124, y0: 12, d: 0.35, tone: "#8B5CF6" },
  { x0: 16, y0: 50, d: 1.85, tone: "#6D4AFF" },
  { x0: -46, y0: 48, d: 2.2, tone: "#B03BE8" },
  { x0: 78, y0: 52, d: 2.5, tone: "#8B5CF6" },
] as const;

export function NeoraFunnelMotion() {
  return (
    <div className="mt-9 sm:mt-11">
      <style>{`
        @keyframes neora-funnel-flow {
          0% { transform: translate3d(var(--x0), var(--y0), 0) scale(.9); opacity: 0; }
          12% { opacity: 1; }
          78% { opacity: 1; }
          100% { transform: translate3d(var(--x1), 104px, 0) scale(.4); opacity: 0; }
        }
        .neora-funnel-dot { animation: neora-funnel-flow 3.8s cubic-bezier(.45,.05,.55,.95) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .neora-funnel-dot { animation: none; opacity: 0; }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[420px]">
        {/* 유입 창구 */}
        <div className="flex flex-wrap justify-center gap-2">
          {sources.map((source) => (
            <span
              key={source}
              className="rounded-full border border-[#EFECE7] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#5F6470]"
            >
              {source}
            </span>
          ))}
        </div>

        {/* 점이 흘러드는 입체 깔때기 */}
        <div className="relative mx-auto mt-2 h-[184px] w-full max-w-[340px]">
          <svg viewBox="0 0 340 184" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="neora-funnel-fill" x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#F4EDFF" />
                <stop offset="55%" stopColor="#E8DCFF" />
                <stop offset="100%" stopColor="#D9C6FF" />
              </linearGradient>
              <linearGradient id="neora-funnel-line" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B9A0FF" />
                <stop offset="100%" stopColor="#6D4AFF" />
              </linearGradient>
            </defs>

            {/* 바닥의 그림자 */}
            <ellipse cx="170" cy="176" rx="40" ry="6" fill="#6D4AFF" opacity="0.1" />

            {/* 몸체 */}
            <path
              d="M26 40 L314 40 L206 150 Q170 170 134 150 Z"
              fill="url(#neora-funnel-fill)"
              stroke="url(#neora-funnel-line)"
              strokeWidth="1.4"
            />

            {/* 입구 타원 — 3D로 열린 느낌 */}
            <ellipse
              cx="170"
              cy="40"
              rx="144"
              ry="10"
              fill="#FFFFFF"
              fillOpacity="0.65"
              stroke="url(#neora-funnel-line)"
              strokeWidth="1.3"
            />

            {/* 유리 하이라이트 */}
            <path
              d="M62 48 L104 48 L150 128"
              stroke="#FFFFFF"
              strokeOpacity="0.55"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />

            {/* 목에서 떨어지는 한 줄기 */}
            <path d="M170 168 L170 184" stroke="url(#neora-funnel-line)" strokeWidth="1.4" />
          </svg>

          {/* 점은 깔때기 위에 그린다(SVG 다음 DOM = 위쪽 레이어). */}
          <div className="absolute inset-x-0 top-[36px] z-10 h-[112px]" aria-hidden>
            {dots.map((dot, index) => (
              <span
                key={index}
                className="neora-funnel-dot absolute left-1/2 top-0 size-1.5 rounded-full"
                style={
                  {
                    background: dot.tone,
                    boxShadow: `0 0 7px ${dot.tone}88`,
                    "--x0": `${dot.x0}px`,
                    "--x1": `${dot.x0 * 0.05}px`,
                    "--y0": `${dot.y0}px`,
                    animationDelay: `${dot.d}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* 진단 → 전용몰 → 상담 */}
        <ol className="mx-auto w-full max-w-[300px]">
          {stages.map((stage, index) => (
            <li key={stage.no}>
              <div className="rounded-[16px] border border-[#EFECE7] bg-white px-5 py-3.5 text-center">
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#B4B0A8]">{stage.no}</p>
                <p className="mt-1 break-keep text-[16px] font-semibold tracking-[-.02em] text-[#14121A]">
                  {stage.title}
                </p>
                <p className="mt-0.5 break-keep text-[12.5px] leading-5 text-[#8B8F99]">{stage.note}</p>
              </div>
              {index < stages.length - 1 ? (
                <div className="flex justify-center py-1" aria-hidden>
                  <span className="h-3.5 w-px bg-[#DDD1FE]" />
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <p className="mt-4 break-keep text-center text-[13px] leading-6 text-[#9A9E9F]">
          흩어지던 관심이, 하나의 상담으로 모입니다.
        </p>
      </div>
    </div>
  );
}
