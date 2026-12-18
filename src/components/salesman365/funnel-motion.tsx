/**
 * 온라인 세일즈맨 365 — 움직이는 퍼널 비주얼
 *
 * 2026-12-10 대표님 지시: 평면 2D 삼각형 대신 `images` CLI로 만든 **3D 유리 깔때기**를 쓴다.
 * 30개 언어 유입(칩) → 매일 발행되는 블로그·숏폼·SNS·검색(구슬) → 내 사이트 → 문의·DB(3단계).
 * 이미지 외에 외부 스크립트·영상은 쓰지 않는다(느린 부유 애니메이션만 CSS).
 */
import { Funnel3DVisual } from "@/components/shared/funnel-3d";

const languages = ["KO", "EN", "JA", "ZH", "ES", "FR", "DE", "AR", "PT", "VI", "ID", "RU"] as const;

const stages = [
  { no: "01", title: "매일 자동 발행", note: "블로그 · 숏폼" },
  { no: "02", title: "내 사이트 · 전 세계 언어", note: "검색·AI가 찾는 구조" },
  { no: "03", title: "문의 · DB", note: "문자·메일로 바로" },
] as const;

export function Salesman365FunnelMotion() {
  return (
    <div className="mt-7">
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

        <div className="relative mx-auto mt-1 w-full max-w-[420px] overflow-hidden">
          <Funnel3DVisual priority sizes="(max-width: 640px) 88vw, 420px" />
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
