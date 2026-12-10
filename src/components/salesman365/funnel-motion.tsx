/**
 * 온라인 세일즈맨 365 — 움직이는 퍼널 (비용 0원 · SVG + CSS 애니메이션)
 *
 * 30개 언어 검색 유입(점)이 매일 발행되는 블로그·숏폼을 지나
 * 내 사이트 → 문의·DB로 모이는 흐름을 한눈에 보여 준다.
 * 외부 스크립트·영상 없이 CSS 키프레임만 쓰고, 모션 최소화 설정에서는 점을 숨긴다.
 */

const languages = ["KO", "EN", "JA", "ZH", "ES", "FR", "DE", "AR", "PT", "VI", "ID", "RU"] as const;

const stages = [
  { no: "01", title: "매일 자동 발행", note: "블로그 · 숏폼" },
  { no: "02", title: "내 사이트 · 30개 언어", note: "검색·AI가 찾는 구조" },
  { no: "03", title: "문의 · DB", note: "문자·메일로 바로" },
] as const;

const dots = [
  { x0: -120, y0: 8, d: 0, tone: "#315dff" },
  { x0: -96, y0: 30, d: 0.4, tone: "#7a42e8" },
  { x0: -70, y0: 4, d: 0.8, tone: "#0ea5e9" },
  { x0: -40, y0: 28, d: 0.15, tone: "#db2777" },
  { x0: -12, y0: 10, d: 1.2, tone: "#315dff" },
  { x0: 18, y0: 30, d: 0.6, tone: "#f97316" },
  { x0: 48, y0: 6, d: 1.0, tone: "#7a42e8" },
  { x0: 78, y0: 28, d: 1.5, tone: "#059669" },
  { x0: 106, y0: 10, d: 0.3, tone: "#0ea5e9" },
  { x0: 132, y0: 30, d: 1.8, tone: "#db2777" },
] as const;

export function Salesman365FunnelMotion() {
  return (
    <div className="mt-7">
      <style>{`
        @keyframes sm365-flow {
          0% { transform: translate3d(var(--x0), var(--y0), 0) scale(.85); opacity: 0; }
          14% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translate3d(calc(var(--x0) * .18), 108px, 0) scale(.35); opacity: 0; }
        }
        @keyframes sm365-glow {
          0%, 100% { opacity: .55; transform: scale(1); }
          50% { opacity: .95; transform: scale(1.04); }
        }
        .sm365-dot { animation: sm365-flow 3.6s cubic-bezier(.45,.05,.55,.95) infinite; }
        .sm365-glow { animation: sm365-glow 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .sm365-dot, .sm365-glow { animation: none; }
          .sm365-dot { opacity: 0; }
        }
      `}</style>

      <div className="relative mx-auto w-full max-w-[520px] rounded-[26px] border border-white/70 bg-white/85 p-4 shadow-[0_18px_50px_rgba(49,93,255,0.16)] backdrop-blur">
        <div className="flex flex-wrap justify-center gap-1.5">
          {languages.map((code) => (
            <span
              className="rounded-full border border-[#dfe6f5] bg-[#f7f9ff] px-2.5 py-1 text-[11px] font-black tracking-[0.08em] text-[#4b5b7a]"
              key={code}
            >
              {code}
            </span>
          ))}
          <span className="rounded-full bg-[linear-gradient(120deg,#315dff_0%,#7a42e8_100%)] px-2.5 py-1 text-[11px] font-black tracking-[0.08em] text-white">
            +18
          </span>
        </div>

        <div className="relative mx-auto mt-1 h-[150px] w-full max-w-[420px]">
          <div
            aria-hidden="true"
            className="sm365-glow absolute left-1/2 top-[42px] h-[104px] w-[240px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(122,66,232,0.28)_0%,rgba(49,93,255,0.16)_45%,rgba(255,255,255,0)_72%)]"
          />
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 420 150">
            <defs>
              <linearGradient id="sm365-funnel" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stopColor="#e8efff" />
                <stop offset="55%" stopColor="#efe6ff" />
                <stop offset="100%" stopColor="#ffe6f3" />
              </linearGradient>
              <linearGradient id="sm365-line" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7a42e8" />
                <stop offset="100%" stopColor="#db2777" />
              </linearGradient>
            </defs>
            <path
              d="M40 34 L380 34 L242 116 Q210 134 178 116 Z"
              fill="url(#sm365-funnel)"
              stroke="url(#sm365-line)"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <path d="M92 62 L328 62" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2" strokeDasharray="6 8" />
            <path d="M128 88 L292 88" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="5 9" />
          </svg>

          {dots.map((dot, index) => (
            <span
              className="sm365-dot absolute left-1/2 top-6 size-2.5 rounded-full"
              key={index}
              style={
                {
                  backgroundColor: dot.tone,
                  // 원점에서 시작해 퍼널 안쪽으로 흘러 들어간다.
                  transform: `translate3d(${dot.x0}px, ${dot.y0}px, 0)`,
                  animationDelay: `${dot.d}s`,
                  ["--x0" as string]: `${dot.x0}px`,
                  ["--y0" as string]: `${dot.y0}px`,
                } as React.CSSProperties
              }
            />
          ))}

          <p className="absolute inset-x-0 top-[52px] text-center text-[12px] font-black tracking-[0.14em] text-[#7a42e8]">
            EVERY DAY · 365
          </p>
        </div>

        <div className="mt-1 grid grid-cols-3 gap-2">
          {stages.map((stage, index) => (
            <div
              className={`rounded-2xl border p-2.5 text-center ${
                index === 2
                  ? "border-[#ffd9bd] bg-[linear-gradient(140deg,#fff7ef_0%,#ffeede_100%)]"
                  : "border-[#e3e8f2] bg-white"
              }`}
              key={stage.no}
            >
              <p className="text-[10.5px] font-black tracking-[0.12em] text-[#8290a8]">{stage.no}</p>
              <p className="mt-1 text-[12.5px] font-black leading-4 text-[#18243a]">{stage.title}</p>
              <p className="mt-0.5 text-[10.5px] leading-4 text-[#7b879b]">{stage.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
