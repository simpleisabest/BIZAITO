import { NextResponse } from "next/server";

import { clientIp, jsonError, rateLimit } from "@/lib/store/http";
import { SELLER_MAX_FILE_BYTES, SELLER_MAX_IMAGE_BYTES } from "@/lib/seller/domain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE_EXTENSIONS = ["pdf", "epub", "zip", "docx", "xlsx", "pptx", "key", "txt", "md", "csv"];
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "svg"];

/**
 * 셀러 파일·이미지 업로드.
 *
 * Supabase Storage(`seller-assets`, `seller-images`)를 쓴다. 환경변수가 없으면
 * 503으로 알리고, 등록 화면은 서비스 URL 방식으로 계속 쓸 수 있다.
 */
export async function POST(request: Request) {
  const ip = clientIp(request) ?? "unknown";
  if (!rateLimit(`seller-upload:${ip}`, 20, 10 * 60_000)) {
    return jsonError(429, "rate_limited", "업로드가 너무 많습니다. 잠시 후 다시 시도해 주세요.");
  }

  const form = await request.formData().catch(() => null);
  if (!form) return jsonError(400, "invalid_body", "업로드 형식이 올바르지 않습니다.");
  const kind = String(form.get("kind") ?? "file");
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError(400, "missing_file", "파일을 선택해 주세요.");

  const extension = (file.name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const isImage = kind === "image" || kind === "logo" || kind === "thumbnail" || kind === "detail";
  const allowed = isImage ? IMAGE_EXTENSIONS : FILE_EXTENSIONS;
  const maxBytes = isImage ? SELLER_MAX_IMAGE_BYTES : SELLER_MAX_FILE_BYTES;

  if (!allowed.includes(extension)) {
    return jsonError(400, "unsupported_type", isImage ? "PNG·JPG·WEBP·SVG 이미지만 올릴 수 있습니다." : "PDF·EPUB·ZIP·문서 파일만 올릴 수 있습니다.");
  }
  if (file.size <= 0 || file.size > maxBytes) {
    return jsonError(413, "too_large", `파일은 ${Math.round(maxBytes / 1024 / 1024)}MB 이하만 올릴 수 있습니다.`);
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return jsonError(
      503,
      "storage_unavailable",
      "파일 저장소가 아직 연결되지 않았습니다. 지금은 상품의 서비스 URL을 입력해 등록해 주세요.",
    );
  }

  const bucket = isImage ? "seller-images" : "seller-assets";
  const now = new Date();
  const folder = `${kind}/${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const path = `${folder}/${globalThis.crypto.randomUUID()}.${extension}`;

  try {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const client = createAdminClient();
    const { error } = await client.storage.from(bucket).upload(path, file, {
      cacheControl: "31536000",
      contentType: file.type || undefined,
      upsert: false,
    });
    if (error) {
      return jsonError(503, "storage_unavailable", "파일을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    const publicUrl = client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    return NextResponse.json({
      ok: true,
      kind: isImage ? "image" : "file",
      // 파일(비공개)은 경로를, 이미지는 공개 URL을 돌려준다.
      path: isImage ? publicUrl : path,
      url: isImage ? publicUrl : path,
      fileName: file.name.slice(0, 120),
    });
  } catch {
    return jsonError(503, "storage_unavailable", "파일을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
}
