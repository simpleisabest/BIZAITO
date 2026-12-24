import { NextResponse } from "next/server";

import { bankConfig, depositMemo, findOffer } from "@/config/bank";
import { clientIp, fail, rateLimited, readJson } from "@/lib/bank/http";
import { getCurrentBankMember } from "@/lib/bank/session";
import { createOrder } from "@/lib/bank/store";
import { findPack } from "@/lib/bank/packs";

/**
 * 유료 팩 구매 신청(무통장 입금).
 *
 * - 금액은 절대 클라이언트 값이 아니라 이 파일이 표에서 다시 계산한다.
 * - 주문을 D1에 남기고, 입금 계좌·금액·이메일 안내를 돌려준다.
 * - 포트원 PG 웹훅을 붙일 때는 결제 완료 시 `confirmOrder()`를 호출하면 된다.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  packId?: unknown;
  memo?: unknown;
  marketingConsent?: unknown;
  privacyConsent?: unknown;
};

export async function POST(request: Request) {
  if (rateLimited(`bank-order:${clientIp(request)}`, 8, 10 * 60_000)) {
    return fail(429, "rate_limited", "잠시 뒤 다시 시도해 주세요.");
  }

  const body = await readJson<Body>(request);
  if (!body) return fail(400, "invalid_body", "입력한 내용을 읽지 못했습니다.");

  if (body.privacyConsent !== true) {
    return fail(400, "privacy_required", "개인정보 수집·이용에 동의해 주세요.");
  }

  const packId = typeof body.packId === "string" ? body.packId : "";
  const offer = findOffer(packId);
  const pack = findPack(packId);
  if (!offer || !pack || offer.priceKrw <= 0) {
    return fail(400, "invalid_pack", "구매할 팩을 다시 선택해 주세요.");
  }

  const member = await getCurrentBankMember();

  const result = await createOrder({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    phone: typeof body.phone === "string" ? body.phone : "",
    packId,
    packTitle: pack.name,
    amountKrw: offer.priceKrw,
    memo: typeof body.memo === "string" ? body.memo : "",
    memberId: member?.id ?? null,
  });

  if (!result.ok) {
    const map: Record<typeof result.error, string> = {
      invalid_name: "이름을 확인해 주세요.",
      invalid_email: "이메일 주소를 확인해 주세요.",
      invalid_phone: "연락처를 숫자로 정확히 입력해 주세요.",
      invalid_pack: "구매할 팩을 다시 선택해 주세요.",
      storage_failed: "신청을 저장하지 못했습니다. 잠시 뒤 다시 시도하거나 support@bizaito.com 으로 보내 주세요.",
    };
    return fail(400, result.error, map[result.error]);
  }

  return NextResponse.json({
    ok: true,
    order: {
      orderNo: result.order.orderNo,
      name: result.order.name,
      email: result.order.email,
      packId: result.order.packId,
      packTitle: result.order.packTitle,
      amountKrw: result.order.amountKrw,
      status: result.order.status,
    },
    transfer: bankConfig.transfer,
    contactEmail: bankConfig.contactEmail,
    memo: depositMemo(result.order.orderNo, result.order.name),
  });
}
