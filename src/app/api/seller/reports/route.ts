import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { reportSellerProduct } from "@/lib/seller/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 상품 신고. 같은 사람(IP 해시)의 중복 신고는 1건으로 센다. 3건이면 상품만 자동 숨김. */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-report:${ip}`, 6, 60 * 60_000)) {
    return jsonError(429, "rate_limited", "신고가 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  }
  const body = (await request.json().catch(() => null)) as { slug?: unknown; reason?: unknown } | null;
  const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  if (!slug || reason.length < 2) {
    return jsonError(400, "invalid_report", "신고할 상품과 사유를 적어 주세요.");
  }

  const reporterHash = createHash("sha256").update(`seller-report:${ip}:${slug}`).digest("hex").slice(0, 40);
  const result = await reportSellerProduct({ reason, reporterHash, slug });
  if (!result.ok) return jsonError(result.status, result.error, result.message);

  return NextResponse.json({
    ok: true,
    reportCount: result.value.reportCount,
    status: result.value.status,
    message:
      result.value.status === "hidden"
        ? "신고가 누적되어 이 상품이 자동 숨김 처리되었습니다. 검토 후 문구가 정리되면 다시 공개됩니다."
        : "신고가 접수되었습니다. 운영자가 확인합니다.",
  });
}
