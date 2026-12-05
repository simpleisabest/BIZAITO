import { createHash, randomBytes } from "node:crypto";

import { findStoreProductBySku, storeMeta } from "../../config/store";

import { isDownloadUsable, remainingUses, type StoreDownload, type StoreOrder } from "./domain";
import { getStoreRepository } from "./repository";

function downloadSecret() {
  const explicit = process.env.STORE_DOWNLOAD_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  const fallback = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (fallback) return createHash("sha256").update(`store-download:${fallback}`).digest("hex");
  return "bizaito-store-local-preview-secret";
}

export function hashDownloadToken(token: string) {
  return createHash("sha256").update(`${downloadSecret()}:${token}`).digest("hex");
}

export function siteOrigin() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bizaito.com").replace(/\/$/, "");
}

export function downloadPath(token: string) {
  return `/store/download?token=${encodeURIComponent(token)}`;
}

export type IssuedDownloadLink = {
  url: string;
  path: string;
  expiresAt: string;
  maxUses: number;
};

/**
 * 새 다운로드 링크를 발급한다. 링크는 24시간 · 3회.
 * 주문당 발급 링크 수를 제한해 재발급으로 무제한 다운로드가 되지 않게 한다.
 */
export async function issueDownloadLink(
  order: StoreOrder,
  options: { ip?: string | null } = {},
): Promise<IssuedDownloadLink | null> {
  if (order.status !== "PAID") return null;
  const hasFile = order.items.some((item) => Boolean(findStoreProductBySku(item.sku)?.filePath));
  if (!hasFile) return null;

  const repository = await getStoreRepository();
  const existing = await repository.listDownloadsByOrder(order.id);
  if (existing.length >= storeMeta.maxDownloadLinksPerOrder) return null;

  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + storeMeta.downloadHours * 60 * 60 * 1000).toISOString();

  await repository.createDownload({
    id: globalThis.crypto.randomUUID(),
    orderId: order.id,
    tokenHash: hashDownloadToken(token),
    expiresAt,
    maxUses: storeMeta.downloadMaxUses,
    usedCount: 0,
    lastIp: options.ip ?? null,
    createdAt: now.toISOString(),
  });
  await repository.addEvent({
    orderId: order.id,
    event: "download_issued",
    payload: { expiresAt, maxUses: storeMeta.downloadMaxUses },
    createdAt: now.toISOString(),
  });

  const path = downloadPath(token);
  return {
    url: `${siteOrigin()}${path}`,
    path,
    expiresAt,
    maxUses: storeMeta.downloadMaxUses,
  };
}

export type DownloadResolution =
  | { ok: true; download: StoreDownload; order: StoreOrder }
  | { ok: false; reason: "not_found" | "expired" | "exhausted" | "order_not_paid" };

/** 토큰을 검증하고 사용 횟수를 1 늘린다. */
export async function consumeDownloadToken(
  token: string,
  ip: string | null,
): Promise<DownloadResolution> {
  if (!token) return { ok: false, reason: "not_found" };
  const repository = await getStoreRepository();
  const download = await repository.findDownloadByHash(hashDownloadToken(token));
  if (!download) return { ok: false, reason: "not_found" };
  if (!isDownloadUsable(download)) {
    return { ok: false, reason: new Date(download.expiresAt).getTime() <= Date.now() ? "expired" : "exhausted" };
  }

  const owner = await repository.findOrderById(download.orderId);
  if (!owner || owner.status !== "PAID") return { ok: false, reason: "order_not_paid" };

  const updated = await repository.incrementDownloadUse(download.id, ip);
  if (!updated) return { ok: false, reason: "exhausted" };

  await repository.addEvent({
    orderId: owner.id,
    event: "downloaded",
    payload: { usedCount: updated.usedCount, remaining: remainingUses(updated) },
    createdAt: new Date().toISOString(),
  });

  return { ok: true, download: updated, order: owner };
}
