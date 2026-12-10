/**
 * 니오라 랜딩 — 움직이는 퍼널 다이어그램 (비용 0원)
 *
 * 2026-12-10 대표님 지시: 얇은 평면 2D 보라색 삼각형 대신 `images` CLI로 만든
 * **입체 3D 유리 깔때기**로 교체. 흰 배경 이미지를 `mix-blend-multiply`로 얹어
 * 밝은 화면에 자연스럽게 붙는다. 구슬(관심)이 블로그·숏폼·SNS·검색에서 흘러들어
 * 30초 진단 → 내 전용몰 → 카톡 상담·주문으로 모이는 흐름은 그대로 유지한다.
 */
import { Funnel3DVisual } from "@/components/shared/funnel-3d";

const sources = ["블로그 글", "숏폼", "SNS", "검색"] as const;

const stages = [
  { no: "01", title: "30초 맞춤 진단", note: "세 가지만 고르면 끝" },
  { no: "02", title: "내 전용몰", note: "내 이름의 주소에서" },
  { no: "03", title: "카톡 상담 · 주문", note: "손님이 바로 이어지는 곳" },
] as const;

export function NeoraFunnelMotion() {
  return (
    <div className="mt-9 sm:mt-11">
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

        {/* 3D 입체 깔때기 */}
        <div className="relative mx-auto mt-2 w-full max-w-[340px]">
          <Funnel3DVisual sizes="(max-width: 640px) 86vw, 340px" />
        </div>

        {/* 진단 → 전용몰 → 상담 */}
        <ol className="mx-auto mt-2 w-full max-w-[300px]">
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
