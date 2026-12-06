import { NextResponse } from "next/server";

import { commandCenterApiGuard } from "@/lib/command-center/api";
import { getAdminData, performAdminAction, type AdminAction } from "@/lib/sponsor/service";

export const dynamic = "force-dynamic";


export async function GET() {
  const denied = await commandCenterApiGuard();
  if (denied) return denied;
  try {
    return NextResponse.json({ ok: true, ...(await getAdminData()) }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "입찰 데이터를 읽지 못했습니다. 저장소 연결을 확인해 주세요.", ok: false }, { status: 503 });
  }
}

function parseAction(body: Record<string, unknown>): AdminAction | null {
  const action = body.action;
  const slotId = typeof body.slotId === "string" ? body.slotId : "";
  const month = typeof body.month === "string" ? body.month : "";
  const awardId = typeof body.awardId === "string" ? body.awardId : "";
  if (action === "settle") return { action };
  if (action === "set_reserve") {
    const reservePriceKrw = Number(body.reservePriceKrw);
    if (!slotId || !Number.isFinite(reservePriceKrw)) return null;
    return { action, enabled: body.enabled !== false, reservePriceKrw, slotId };
  }
  if (action === "mark_paid" || action === "approve" || action === "reject") {
    if (!slotId || !month || !awardId) return null;
    return action === "reject"
      ? { action, awardId, month, note: typeof body.note === "string" ? body.note : undefined, slotId }
      : { action, awardId, month, slotId };
  }
  return null;
}

export async function POST(request: Request) {
  const denied = await commandCenterApiGuard();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ message: "요청 형식이 올바르지 않습니다.", ok: false }, { status: 400 });
  }
  const action = parseAction(body);
  if (!action) return NextResponse.json({ message: "알 수 없는 작업입니다.", ok: false }, { status: 400 });

  try {
    const result = await performAdminAction(action);
    return NextResponse.json(result, { status: result.ok ? 200 : result.status });
  } catch {
    return NextResponse.json({ message: "작업을 처리하지 못했습니다. 저장소 연결을 확인해 주세요.", ok: false }, { status: 503 });
  }
}
