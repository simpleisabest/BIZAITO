import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { issueSellerDownload } from "@/lib/seller/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 무료 상품 다운로드. 로그인한 회원에게만 저장소 서명 주소를 준다. */
export async function GET(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-download:${ip}`, 30, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "다운로드 요청이 너무 많습니다.");
  }
  const slug = new URL(request.url).searchParams.get("slug")?.trim() ?? "";
  if (!slug) return jsonError(400, "product_required", "상품을 찾을 수 없습니다.");

  const result = await issueSellerDownload({ slug });
  if (!result.ok) return jsonError(result.status, result.error, result.message);
  return NextResponse.json({ ok: true, url: result.value.url, fileName: result.value.fileName });
}
