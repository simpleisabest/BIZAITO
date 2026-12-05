import { readFile } from "node:fs/promises";
import path from "node:path";

import { findStoreProductBySku, storeMeta } from "@/config/store";
import { clientIp } from "@/lib/store/http";
import { consumeDownloadToken } from "@/lib/store/downloads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function failurePage(reason: "not_found" | "expired" | "exhausted" | "order_not_paid") {
  const message =
    reason === "expired"
      ? "다운로드 링크가 만료되었습니다."
      : reason === "exhausted"
        ? `다운로드 가능 횟수(${storeMeta.downloadMaxUses}회)를 모두 사용했습니다.`
        : reason === "order_not_paid"
          ? "결제가 확인되지 않은 주문입니다."
          : "다운로드 링크를 찾을 수 없습니다.";

  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>다운로드 안내 · BIZAITO</title>
<style>
body{margin:0;background:#f7f9fc;color:#18243a;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}
.card{max-width:460px;background:#fff;border:1px solid #e6eaf0;border-radius:18px;padding:28px;box-shadow:0 8px 24px rgba(15,23,42,.06)}
h1{font-size:20px;margin:0 0 10px}p{line-height:1.7;color:#697386;margin:0 0 18px}
a{display:inline-block;background:#FF6F0F;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px}
small{display:block;margin-top:16px;color:#8290a8;font-size:12px}
</style></head>
<body><div class="card">
<h1>${message}</h1>
<p>주문조회에서 결제 이메일로 새 링크를 발급받거나, ${storeMeta.supportEmail}로 주문번호를 알려 주세요.</p>
<a href="/store/orders/lookup">주문조회로 이동</a>
<small>링크는 발급 후 ${storeMeta.downloadHours}시간 동안 ${storeMeta.downloadMaxUses}회까지 열립니다.</small>
</div></body></html>`;
  return new Response(html, {
    status: reason === "not_found" ? 404 : 410,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const result = await consumeDownloadToken(token, clientIp(request));
  if (!result.ok) return failurePage(result.reason);

  const product = result.order.items
    .map((item) => findStoreProductBySku(item.sku))
    .find((candidate) => candidate?.filePath);
  if (!product?.filePath) return failurePage("not_found");

  let file: Buffer;
  try {
    // 경로를 리터럴로 고정해 번들러가 파일을 정확히 추적하게 한다(전체 프로젝트 추적 방지).
    switch (product.filePath) {
      case "assets/store/autodb-master-2026-12-05.pdf":
        file = await readFile(path.join(process.cwd(), "assets/store/autodb-master-2026-12-05.pdf"));
        break;
      default:
        return failurePage("not_found");
    }
  } catch {
    return failurePage("not_found");
  }

  const fileName = product.fileName ?? "BIZAITO-download.pdf";
  const asciiName = "BIZAITO-autodb-master.pdf";
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Content-Length": String(file.byteLength),
      "Cache-Control": "private, no-store",
      "X-Order-No": result.order.orderNo,
      "X-Download-Remaining": String(Math.max(0, result.download.maxUses - result.download.usedCount)),
    },
  });
}
