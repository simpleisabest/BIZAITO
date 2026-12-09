import { NextResponse } from "next/server";

import { commandCenterApiGuard } from "@/lib/command-center/api";
import { defaultRotation, defaultSlot } from "@/lib/top-banner/defaults";
import { validateBannerInput } from "@/lib/top-banner/resolve";
import { readTopBannerSlot, saveTopBannerSlot } from "@/lib/top-banner/store";

export const dynamic = "force-dynamic";

/**
 * 상단 배너 관리 — 커맨드 센터(대표님 Google 계정) 전용.
 *
 * GET  : 지금 저장된 값 + 기본 로테이션
 * POST : 저장 (켜기/끄기, 문구·링크·색·기간·자체/외부 구분)
 *
 * 공개 API(/api/top-banner)와 달리 인증을 반드시 통과해야 한다.
 * 공개 응답에는 저장된 값만 나가고, 운영 메모·수정자 같은 정보는 내보내지 않는다.
 */
export async function GET() {
  const denied = await commandCenterApiGuard();
  if (denied) return denied;
  const { slot, source } = await readTopBannerSlot();
  return NextResponse.json(
    {
      ok: true,
      source,
      slot,
      fallback: defaultSlot,
      rotation: defaultRotation,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const denied = await commandCenterApiGuard();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, errors: ["요청 형식이 올바르지 않습니다."] },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const validated = validateBannerInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, errors: validated.errors },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const slot = await saveTopBannerSlot(validated.value, "command-center");
    return NextResponse.json(
      { ok: true, slot, warnings: validated.warnings },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        errors: [
          "저장소(D1)에 연결하지 못해 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
        ],
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
