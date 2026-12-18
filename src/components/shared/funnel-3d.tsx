import Image from "next/image";

/**
 * 온라인 세일즈맨 365 · 니오라 공용 — 3D 유리 깔때기 비주얼.
 *
 * 2026-12-10 대표님 지시로 평면 SVG 깔때기를 `images` CLI로 만든 3D 렌더 이미지로 교체했다.
 * - 흰 배경 이미지라 `mix-blend-multiply`로 밝은 배경에 자연스럽게 얹는다(테두리 박스 없음).
 * - 아주 느린 부유 애니메이션만 준다. `prefers-reduced-motion`에서는 멈춘다.
 * - `next/image`가 webp로 변환해 내려주므로 원본 PNG 한 장만 저장소에 둔다.
 */
export function Funnel3DVisual({
  className = "",
  priority = false,
  sizes = "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 460px",
}: {
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <style>{`
        @keyframes sm365-funnel-float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.012); }
        }
        .sm365-funnel-3d { animation: sm365-funnel-float 9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .sm365-funnel-3d { animation: none; }
        }
      `}</style>
      <Image
        alt="블로그·숏폼·SNS·검색에서 흘러온 관심이 전 세계 언어 사이트를 지나 하나의 문의로 모이는 3D 깔때기"
        className="sm365-funnel-3d h-auto w-full mix-blend-multiply"
        height={1536}
        priority={priority}
        sizes={sizes}
        src="/brand/salesman365/funnel-3d.png"
        width={1152}
      />
    </div>
  );
}
