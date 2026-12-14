import { NextResponse } from "next/server";

import { getCommandCenterActor } from "@/lib/command-center/guard";
import { bankStats, cancelOrder, confirmOrder, findOrderById, findOrderByNo, listOrders } from "@/lib/bank/store";

/**
 * 비밀 프롬프트 뱅크 운영자 API.
 *
 * 인증은 커맨드 센터(대표님 Google 계정 단일 허용)와 같은 쿠키를 쓴다.
 * 별도 비밀번호나 토큰을 만들지 않는다.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function operator() {
  return getCommandCenterActor();
}

export async function GET() {
  if (!(await operator())) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_REQUIRED" }, { status: 403 });
  }
  const [orders, stats] = await Promise.all([listOrders(150), bankStats()]);
  return NextResponse.json({ ok: true, orders, stats });
}

type Body = { action?: unknown; orderId?: unknown; orderNo?: unknown };

export async function POST(request: Request) {
  if (!(await operator())) {
    return NextResponse.json({ ok: false, error: "COMMAND_CENTER_REQUIRED" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body) return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });

  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const orderNo = typeof body.orderNo === "string" ? body.orderNo : "";

  if (body.action === "confirm") {
    // 주문의 팩과 금액은 DB에 저장된 값을 쓴다(요청 값 신뢰 금지).
    const target = orderId ? await findOrderById(orderId) : await findOrderByNo(orderNo);
    if (!target) return NextResponse.json({ ok: false, error: "order_not_found" }, { status: 404 });

    const result = await confirmOrder(target.id);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.error === "not_found" ? 404 : 500 },
      );
    }
    return NextResponse.json({ ok: true, order: result.order, key: result.key });
  }

  if (body.action === "cancel") {
    const updated = orderId ? await cancelOrder(orderId) : false;
    return NextResponse.json({ ok: updated }, { status: updated ? 200 : 400 });
  }

  return NextResponse.json({ ok: false, error: "unknown_action" }, { status: 400 });
}
