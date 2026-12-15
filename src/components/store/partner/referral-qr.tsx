"use client";

import { useMemo, useState } from "react";

import { makeQrMatrix } from "@/lib/qr/qr-encode";

/**
 * 추천 링크 QR — 화면에서 바로 보여 주고, 누르면 PNG 파일로 저장한다.
 *
 * 2026-12-15 대표님 지시(#90412): 회원·파트너 화면마다 자기 추천 링크 QR을 바로 확인하고
 * `[⬇️ QR 다운로드]` 한 번으로 이미지 파일을 받게 한다. 외부 QR API는 쓰지 않는다
 * (`src/lib/qr/qr-encode.ts`가 같은 행렬을 그린다 — 링크가 제3자 서버로 새지 않는다).
 */

const MODULE_COLOR = "#0F172A";

/** QR 행렬을 한 줄짜리 SVG path로 만든다(화면 미리보기용). */
function matrixToPath(matrix: ReturnType<typeof makeQrMatrix>): string {
  const commands: string[] = [];
  matrix.modules.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) commands.push(`M${x} ${y}h1v1h-1z`);
    });
  });
  return commands.join("");
}

/** 화면에 보이는 것과 같은 행렬을 고해상도 PNG로 저장한다. */
function downloadQrPng(value: string, fileName: string) {
  const matrix = makeQrMatrix(value, { border: 4 });
  const scale = 12;
  const canvas = document.createElement("canvas");
  canvas.width = matrix.size * scale;
  canvas.height = matrix.size * scale;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = MODULE_COLOR;
  matrix.modules.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell) context.fillRect(x * scale, y * scale, scale, scale);
    });
  });
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, "image/png");
}

export function ReferralQr({
  /** QR에 담을 주소(내 제휴 링크). */
  link,
  /** 저장 파일 이름 — `{아이디}-referral-qr.png`. */
  fileName,
  /** QR 아래 한 줄 설명. */
  caption = "휴대폰 카메라로 찍으면 내 링크로 열립니다.",
  size = 132,
}: {
  link: string;
  fileName: string;
  caption?: string;
  size?: number;
}) {
  const [saved, setSaved] = useState(false);
  const matrix = useMemo(() => makeQrMatrix(link, { border: 3 }), [link]);
  const path = useMemo(() => matrixToPath(matrix), [matrix]);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-[#e2e8f0] bg-white px-3.5 py-3.5">
      <svg
        aria-label={`내 추천 링크 QR · ${link}`}
        className="shrink-0 rounded-lg bg-white"
        height={size}
        role="img"
        shapeRendering="crispEdges"
        viewBox={`0 0 ${matrix.size} ${matrix.size}`}
        width={size}
      >
        <rect fill="#ffffff" height={matrix.size} width={matrix.size} x={0} y={0} />
        <path d={path} fill={MODULE_COLOR} />
      </svg>

      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-black text-[#0F172A]">내 추천 링크 QR</p>
        <p className="mt-0.5 break-keep text-[11.5px] leading-5 text-[#5b6779]">{caption}</p>
        <button
          className="interactive-button mt-2 inline-flex min-h-10 items-center rounded-xl bg-[#0F172A] px-3.5 text-[12.5px] font-black text-white hover:brightness-110"
          onClick={() => {
            downloadQrPng(link, fileName);
            setSaved(true);
            window.setTimeout(() => setSaved(false), 2000);
          }}
          type="button"
        >
          {saved ? "저장했습니다" : "⬇️ QR 다운로드"}
        </button>
      </div>
    </div>
  );
}
