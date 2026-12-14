import { NextResponse } from "next/server";

import { getCommandCenterActor } from "@/lib/command-center/guard";
import { findOffer } from "@/config/bank";
import { findPack } from "@/lib/bank/packs";
import { issueKey, listKeysByEmail, revokeKey } from "@/lib/bank/store";

/**
 * 운영자 직접 발급·중지.
 *
 * 입금 문자가 주문 없이 오는 경우(전화 주문, 현장 판매)를 위해 둔다.
 * 발급되는 코드는 주문 확인으로 나가는 코드와 같은 형식이다.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await getCommandCenterActor())) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_REQUIRED" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    action?: unknown;
    email?: unknown;
    packId?: unknown;
    code?: unknown;
  } | null;
  if (!body) return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });

  if (body.action === "issue") {
    const packId = typeof body.packId === "string" ? body.packId : "";
    const offer = findOffer(packId);
    const pack = findPack(packId);
    if (!offer || !pack) return NextResponse.json({ ok: false, error: "invalid_pack" }, { status: 400 });
    const email = typeof body.email === "string" ? body.email : "";
    const key = await issueKey({ packId, memberEmail: email || null, kind: "vip" });
    if (!key) return NextResponse.json({ ok: false, error: "issue_failed" }, { status: 500 });
    return NextResponse.json({ ok: true, key });
  }

  if (body.action === "revoke") {
    const code = typeof body.code === "string" ? body.code : "";
    const revoked = await revokeKey(code);
    return NextResponse.json({ ok: revoked }, { status: revoked ? 200 : 400 });
  }

  if (body.action === "list") {
    const keys = await listKeysByEmail(typeof body.email === "string" ? body.email : "");
    return NextResponse.json({ ok: true, keys });
  }

  return NextResponse.json({ ok: false, error: "unknown_action" }, { status: 400 });
}
