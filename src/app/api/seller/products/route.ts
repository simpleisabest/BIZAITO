import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { registerSellerProduct, updateSellerAffiliateRate } from "@/lib/seller/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 100% 셀프 상품 등록. 승인 대기 없이 등록 즉시 공개된다(외부 이탈·금칙어만 자동 숨김). */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-register:${ip}`, 6, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "등록 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonError(400, "invalid_body", "요청 형식이 올바르지 않습니다.");
  }

  const result = await registerSellerProduct(body);
  if (!result.ok) return jsonError(result.status, result.error, result.message);

  return NextResponse.json(
    {
      ok: true,
      product: {
        slug: result.value.product.slug,
        title: result.value.product.title,
        priceKrw: result.value.product.priceKrw,
        affiliateRate: result.value.product.affiliateRate,
        status: result.value.product.status,
        hiddenReason: result.value.product.hiddenReason,
      },
      warnings: result.value.warnings,
    },
    { status: 201 },
  );
}

type RateBody = { slug?: unknown; sellerEmail?: unknown; nextRate?: unknown };

/** 제휴 요율 변경(월 1회 · ±10%p). */
export async function PATCH(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-rate:${ip}`, 10, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  }
  const body = (await request.json().catch(() => null)) as RateBody | null;
  if (!body) return jsonError(400, "invalid_body", "요청 형식이 올바르지 않습니다.");

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  const sellerEmail = typeof body.sellerEmail === "string" ? body.sellerEmail.trim() : "";
  const nextRate = typeof body.nextRate === "number" ? body.nextRate : Number(body.nextRate);
  if (!slug || !sellerEmail) return jsonError(400, "invalid_body", "상품과 판매자 이메일이 필요합니다.");

  const result = await updateSellerAffiliateRate({ nextRate, sellerEmail, slug });
  if (!result.ok) return jsonError(result.status, result.error, result.message);
  return NextResponse.json({ ok: true, affiliateRate: result.value.affiliateRate });
}
