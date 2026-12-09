/**
 * 니오라 랜딩 — 움직이는 퍼널 다이어그램 (비용 0원 · SVG + CSS 애니메이션)
 *
 * 블로그 글·숏폼·SNS·검색에서 흘러온 관심(점)이 깔때기로 모여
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
  { x0: -128, y0: 6, d: 0, tone: "#6D4AFF" },
  { x0: -96, y0: 34, d: 0.45, tone: "#B03BE8" },
  { x0: -64, y0: 2, d: 0.9, tone: "#8B5CF6" },
  { x0: -30, y0: 28, d: 0.2, tone: "#6D4AFF" },
  { x0: 0, y0: 8, d: 1.35, tone: "#B03BE8" },
  { x0: 34, y0: 30, d: 0.65, tone: "#8B5CF6" },
  { x0: 66, y0: 4, d: 1.1, tone: "#6D4AFF" },
  { x0: 98, y0: 32, d: 1.6, tone: "#B03BE8" },
  { x0: 128, y0: 10, d: 0.35, tone: "#8B5CF6" },
  { x0: 16, y0: 46, d: 1.85, tone: "#6D4AFF" },
  { x0: -46, y0: 44, d: 2.2, tone: "#B03BE8" },
  { x0: 78, y0: 48, d: 2.5, tone: "#8B5CF6" },
] as const;

export function NeoraFunnelMotion() {
  return (
    <div className="mt-10 sm:mt-12">
      <style>{`
        @keyframes neora-funnel-flow {
          0% { transform: translate3d(var(--x0), var(--y0), 0) scale(.9); opacity: 0; }
          14% { opacity: 1; }
          76% { opacity: 1; }
          100% { transform: translate3d(var(--x1), 96px, 0) scale(.45); opacity: 0; }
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

        {/* 점이 흘러드는 깔때기 */}
        <div className="relative mx-auto mt-4 h-[168px] w-full max-w-[340px]">
          <div className="absolute inset-x-0 top-[40px] h-[104px]" aria-hidden>
            {dots.map((dot, index) => (
              <span
                key={index}
                className="neora-funnel-dot absolute left-1/2 top-0 size-[5px] rounded-full"
                style={
                  {
                    background: dot.tone,
                    boxShadow: `0 0 8px ${dot.tone}66`,
                    "--x0": `${dot.x0}px`,
                    "--x1": `${dot.x0 * 0.05}px`,
                    "--y0": `${dot.y0}px`,
                    animationDelay: `${dot.d}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <svg viewBox="0 0 340 168" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="neora-funnel-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F7F3FF" />
                <stop offset="100%" stopColor="#EFE8FF" />
              </linearGradient>
              <linearGradient id="neora-funnel-line" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C9B8FF" />
                <stop offset="100%" stopColor="#6D4AFF" />
              </linearGradient>
            </defs>
            <path
              d="M22 36 L318 36 L208 146 Q170 168 132 146 Z"
              fill="url(#neora-funnel-fill)"
              stroke="url(#neora-funnel-line)"
              strokeWidth="1.4"
            />
            <path d="M22 36 L318 36" stroke="#FFFFFF" strokeOpacity=".9" strokeWidth="2" />
          </svg>
        </div>

        {/* 진단 → 전용몰 → 상담 */}
        <div className="relative mx-auto mt-1 w-full max-w-[340px] pl-9">
          <span
            aria-hidden
            className="absolute bottom-6 left-[13px] top-3 w-px bg-[linear-gradient(to_bottom,#C9B8FF,#EFECE7)]"
          />
          {stages.map((stage) => (
            <div key={stage.no} className="relative py-2.5">
              <span
                aria-hidden
                className="absolute -left-9 top-[18px] size-[9px] rounded-full border-2 border-white bg-[#6D4AFF] shadow-[0_0_0_1px_#DDD1FE]"
              />
              <div className="rounded-[16px] border border-[#EFECE7] bg-white px-4 py-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-[10.5px] font-semibold tracking-[0.22em] text-[#B4B0A8]">
                    {stage.no}
                  </span>
                  <p className="break-keep text-[15.5px] font-semibold tracking-[-.02em] text-[#14121A]">
                    {stage.title}
                  </p>
                </div>
                <p className="mt-0.5 break-keep pl-[26px] text-[12.5px] leading-5 text-[#8B8F99]">
                  {stage.note}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 break-keep text-center text-[13px] leading-6 text-[#9A9E9F]">
          흩어지던 관심이, 하나의 상담으로 모입니다.
        </p>
      </div>
    </div>
  );
}
