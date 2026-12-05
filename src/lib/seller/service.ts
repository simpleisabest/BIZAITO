import "server-only";

import {
  affiliatePolicy,
  checkAffiliateRateChange,
  formatRate,
  isValidAffiliateRate,
} from "@/config/affiliate";
import { findStoreProduct, storeMeta } from "@/config/store";
import { getStoreRepository } from "@/lib/store/repository";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";

import {
  createSellerSlug,
  normalizeInquiry,
  normalizeMessageBody,
  normalizeReview,
  normalizeSellerRegistration,
  popularityScore,
  resolveVisibility,
  sellerProductHashtags,
  type SellerInquiryMessage,
  type SellerInquiryThread,
  type SellerProduct,
  type SellerReview,
} from "./domain";
import { notifyBuyerReply, notifyProductHidden, notifySellerNewInquiry } from "./notify";
import { getSellerRepository } from "./repository";

export type ServiceFailure = { ok: false; status: number; error: string; message: string };
export type ServiceSuccess<T> = { ok: true; value: T };
export type ServiceResult<T> = ServiceSuccess<T> | ServiceFailure;

function fail(status: number, error: string, message: string): ServiceFailure {
  return { ok: false, status, error, message };
}

const storageUnavailableMessage =
  "지금은 입점 저장소에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요. (반복되면 simpleisabest@gmail.com으로 알려 주세요.)";

/**
 * 서비스 URL이 실제로 열리는지 확인한다(빈 껍데기·홍보 링크만 있는 등록 차단).
 * GET까지 실패하면 등록을 막는다. 로컬/테스트에서는 SELLER_SKIP_URL_CHECK=1로 건너뛴다.
 */
export async function verifyServiceUrl(url: string) {
  if (process.env.SELLER_SKIP_URL_CHECK === "1") return true;
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": "BIZAITO-SellerCheck/1.0 (+https://www.bizaito.com)" },
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(6_000),
      });
      if (response.status < 400) return true;
    } catch {
      // 다음 방식으로 재시도한다.
    }
  }
  return false;
}

export async function registerSellerProduct(
  input: unknown,
  options: { skipUrlCheck?: boolean; now?: Date } = {},
): Promise<ServiceResult<{ product: SellerProduct; warnings: readonly string[] }>> {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const first = normalizeSellerRegistration(raw, { now: options.now });
  if (!first.ok) return fail(400, first.error, first.message);

  const repository = await getSellerRepository();
  let counts = { free: 0, total: 0 };
  try {
    counts = await repository.countSellerProducts(first.value.sellerEmail);
  } catch {
    counts = { free: 0, total: 0 };
  }
  const normalized = normalizeSellerRegistration(raw, { freeProductCount: counts.free, now: options.now });
  if (!normalized.ok) return fail(400, normalized.error, normalized.message);

  const draft = normalized.value;
  if (!draft.fileUrl && draft.serviceUrl) {
    const reachable = options.skipUrlCheck ? true : await verifyServiceUrl(draft.serviceUrl);
    if (!reachable) {
      return fail(
        422,
        "asset_unreachable",
        "서비스 URL이 응답하지 않습니다. 주소를 확인하거나 실제 파일을 업로드해 주세요. 홍보 링크만으로는 등록할 수 없습니다.",
      );
    }
  }

  const now = options.now ?? new Date();
  const copy = [draft.title, draft.tagline, draft.description, draft.serviceUrl ?? ""].join("\n");
  const visibility = resolveVisibility({ copy, reportCount: 0 });

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = createSellerSlug(draft.title, now);
    const existing = await repository.findProductBySlug(slug).catch(() => null);
    if (existing) continue;
    const product: SellerProduct = {
      ...draft,
      id: globalThis.crypto.randomUUID(),
      slug,
      status: visibility.status,
      hiddenReason: visibility.hiddenReason,
      reportCount: 0,
      downloadCount: 0,
      purchaseCount: 0,
      popularityScore: 10,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    try {
      const saved = await repository.createProduct(product);
      return { ok: true, value: { product: saved, warnings: normalized.warnings } };
    } catch (error) {
      if (String(error).includes("slug_collision")) continue;
      return fail(503, "storage_unavailable", storageUnavailableMessage);
    }
  }
  return fail(503, "slug_unavailable", "상품 주소를 만들지 못했습니다. 제목을 조금 바꿔 다시 시도해 주세요.");
}

/** 제휴 요율 변경(월 1회 · ±10%p). 등록 후 셀러 화면에서만 호출한다. */
export async function updateSellerAffiliateRate(input: {
  slug: string;
  sellerEmail: string;
  nextRate: number;
  now?: Date;
}): Promise<ServiceResult<SellerProduct>> {
  const repository = await getSellerRepository();
  const product = await repository.findProductBySlug(input.slug).catch(() => null);
  if (!product) return fail(404, "product_not_found", "상품을 찾을 수 없습니다.");
  if (product.sellerEmail !== input.sellerEmail.trim().toLowerCase()) {
    return fail(403, "not_owner", "이 상품의 판매자만 요율을 바꿀 수 있습니다.");
  }
  if (!isValidAffiliateRate(input.nextRate)) {
    return fail(400, "invalid_affiliate_rate", "제휴 요율은 0%(미사용) 또는 10%~80%까지 5% 단위로만 정할 수 있습니다.");
  }
  const now = input.now ?? new Date();
  const check = checkAffiliateRateChange({
    currentRate: product.affiliateRate,
    lastChangedAt: product.affiliateRateUpdatedAt,
    nextRate: input.nextRate,
    now,
  });
  if (!check.ok) return fail(429, check.error, check.message);
  if (product.affiliateRate === input.nextRate) return { ok: true, value: product };

  try {
    const saved = await repository.updateProduct(product.id, {
      affiliateRate: input.nextRate,
      affiliateRateUpdatedAt: now.toISOString(),
      affiliateRateChanges: [{ rate: input.nextRate, at: now.toISOString() }, ...product.affiliateRateChanges].slice(0, 24),
      updatedAt: now.toISOString(),
    });
    return { ok: true, value: saved };
  } catch {
    return fail(503, "storage_unavailable", storageUnavailableMessage);
  }
}

/** 신고 접수 → 3건 누적 시 상품만 자동 숨김(회원 탈퇴 아님). */
export async function reportSellerProduct(input: {
  slug: string;
  reason: string;
  reporterHash: string;
}): Promise<ServiceResult<{ reportCount: number; status: SellerProduct["status"] }>> {
  const repository = await getSellerRepository();
  const product = await repository.findProductBySlug(input.slug).catch(() => null);
  if (!product) return fail(404, "product_not_found", "상품을 찾을 수 없습니다.");

  let count = 0;
  try {
    count = await repository.addReport({
      productSlug: input.slug,
      reason: input.reason.slice(0, 200),
      reporterHash: input.reporterHash.slice(0, 80),
    });
  } catch {
    return fail(503, "storage_unavailable", storageUnavailableMessage);
  }

  if (count >= 3 && product.status === "live") {
    const reason = `신고 ${count}건 누적 — 자동 숨김 처리되었습니다. 사유를 확인하고 문구를 고친 뒤 다시 공개를 요청해 주세요.`;
    const saved = await repository
      .updateProduct(product.id, { hiddenReason: reason, reportCount: count, status: "hidden", updatedAt: new Date().toISOString() })
      .catch(() => null);
    if (saved) await notifyProductHidden({ product: saved, reason });
    return { ok: true, value: { reportCount: count, status: "hidden" } };
  }

  return { ok: true, value: { reportCount: count, status: product.status } };
}

/** 문의 대상 상품의 판매자 이메일·제목을 찾는다(BIZAITO 자체 상품 포함). */
export async function resolveInquiryTarget(slug: string) {
  const repository = await getSellerRepository();
  const sellerProduct = await repository.findProductBySlug(slug).catch(() => null);
  if (sellerProduct) {
    return { slug, title: sellerProduct.title, sellerEmail: sellerProduct.sellerEmail, isSellerProduct: true };
  }
  const staticProduct = findStoreProduct(slug);
  if (staticProduct) {
    return { slug, title: staticProduct.title, sellerEmail: storeMeta.supportEmail, isSellerProduct: false };
  }
  return null;
}

/** 상품 상세의 1:1 문의 스레드를 연다. 첫 메시지에서 연락처는 마스킹된다. */
export async function createSellerInquiry(
  input: unknown,
): Promise<ServiceResult<{ thread: SellerInquiryThread; message: SellerInquiryMessage; masked: readonly string[] }>> {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const normalized = normalizeInquiry(raw);
  if (!normalized.ok) return fail(400, normalized.error, normalized.message);

  const target = await resolveInquiryTarget(normalized.value.productSlug);
  if (!target) return fail(404, "product_not_found", "문의할 상품을 찾을 수 없습니다.");

  const now = new Date();
  const thread: SellerInquiryThread = {
    id: globalThis.crypto.randomUUID(),
    productSlug: target.slug,
    productTitle: target.title,
    sellerEmail: target.sellerEmail,
    buyerName: normalized.value.buyerName,
    buyerEmail: normalized.value.buyerEmail,
    status: "open",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  const message: SellerInquiryMessage = {
    id: globalThis.crypto.randomUUID(),
    threadId: thread.id,
    role: "buyer",
    body: normalized.value.body,
    masked: normalized.value.masked,
    createdAt: now.toISOString(),
  };

  const repository = await getSellerRepository();
  try {
    await repository.createThread(thread);
    await repository.addMessage(message);
  } catch {
    return fail(503, "storage_unavailable", storageUnavailableMessage);
  }

  await notifySellerNewInquiry({ thread, body: message.body });
  return { ok: true, value: { thread, message, masked: normalized.value.masked } };
}

export async function listSellerInquiryMessages(
  threadId: string,
): Promise<ServiceResult<{ thread: SellerInquiryThread; messages: SellerInquiryMessage[] }>> {
  const repository = await getSellerRepository();
  try {
    const thread = await repository.findThread(threadId);
    if (!thread) return fail(404, "thread_not_found", "문의를 찾을 수 없습니다.");
    const messages = await repository.listMessages(threadId);
    return { ok: true, value: { thread, messages } };
  } catch {
    return fail(503, "storage_unavailable", storageUnavailableMessage);
  }
}

/** 스레드에 메시지를 남긴다. 판매자 답변은 판매자 이메일로만, 구매자 메시지는 스레드 UUID로 접근한다. */
export async function postSellerInquiryMessage(input: {
  threadId: string;
  role: "seller" | "buyer";
  body: unknown;
  accessEmail?: string | null;
}): Promise<ServiceResult<{ message: SellerInquiryMessage; masked: readonly string[] }>> {
  const repository = await getSellerRepository();
  const thread = await repository.findThread(input.threadId).catch(() => null);
  if (!thread) return fail(404, "thread_not_found", "문의를 찾을 수 없습니다.");
  if (thread.status === "closed") return fail(409, "thread_closed", "종료된 문의에는 메시지를 남길 수 없습니다.");

  if (input.role === "seller") {
    const email = input.accessEmail?.trim().toLowerCase() ?? "";
    if (!email || email !== thread.sellerEmail) {
      return fail(403, "not_seller", "판매자 계정으로만 답변할 수 있습니다.");
    }
  }

  const body = normalizeMessageBody(input.body);
  if (!body.ok) return fail(400, "invalid_body", body.message);

  const message: SellerInquiryMessage = {
    id: globalThis.crypto.randomUUID(),
    threadId: thread.id,
    role: input.role,
    body: body.text,
    masked: body.masked,
    createdAt: new Date().toISOString(),
  };

  try {
    await repository.addMessage(message);
    await repository.updateThread(thread.id, { updatedAt: message.createdAt });
  } catch {
    return fail(503, "storage_unavailable", storageUnavailableMessage);
  }

  if (input.role === "seller") {
    await notifyBuyerReply({ thread, body: message.body });
  } else {
    await notifySellerNewInquiry({ thread, body: message.body });
  }
  return { ok: true, value: { message, masked: body.masked } };
}

async function verifyPurchaseAccess(input: {
  slug: string;
  buyerEmail: string;
  orderNo?: string;
}): Promise<{ ok: true; buyerName: string } | ServiceFailure> {
  const email = input.buyerEmail.trim().toLowerCase();
  if (input.orderNo) {
    const order = await getStoreRepository().then((repository) => repository.findOrderByNo(input.orderNo!.toUpperCase()));
    if (!order) return fail(404, "order_not_found", "주문을 찾을 수 없습니다. 주문번호를 확인해 주세요.");
    if (order.buyerEmail.toLowerCase() !== email) {
      return fail(403, "order_email_mismatch", "주문에 사용한 결제 이메일과 일치하지 않습니다.");
    }
    if (order.status !== "PAID") return fail(409, "order_not_paid", "결제가 확인된 주문만 후기를 남길 수 있습니다.");
    const staticProduct = findStoreProduct(input.slug);
    const sellerSku = `SELLER-${input.slug}`;
    const includes =
      order.items.some((item) => item.slug === input.slug || item.sku === sellerSku) ||
      (staticProduct ? order.items.some((item) => item.sku === staticProduct.sku) : false);
    if (!includes) return fail(403, "order_product_mismatch", "이 상품을 구매한 주문이 아닙니다.");
    return { ok: true, buyerName: order.buyerName };
  }

  const downloaded = await getSellerRepository()
    .then((repository) => repository.hasDownloaded(input.slug, email))
    .catch(() => false);
  if (!downloaded) {
    return fail(403, "purchase_required", "실제 구매·다운로드 이력이 확인된 사용자만 후기를 남길 수 있습니다. 주문번호를 입력하거나 상품을 먼저 받아 주세요.");
  }
  return { ok: true, buyerName: "" };
}

/** 검증된 구매자 후기만 등록한다. */
export async function submitSellerReview(
  input: unknown,
): Promise<ServiceResult<{ review: SellerReview }>> {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const slug = typeof raw.slug === "string" ? raw.slug.trim() : "";
  if (!slug) return fail(400, "product_required", "상품을 찾을 수 없습니다.");
  const normalized = normalizeReview({
    body: raw.body,
    buyerEmail: raw.buyerEmail,
    buyerName: raw.buyerName,
    rating: raw.rating,
  });
  if (!normalized.ok) return fail(400, normalized.error, normalized.message);

  const access = await verifyPurchaseAccess({
    slug,
    buyerEmail: normalized.value.buyerEmail,
    orderNo: typeof raw.orderNo === "string" ? raw.orderNo.trim() : undefined,
  });
  if (!access.ok) return access;

  const review: SellerReview = {
    id: globalThis.crypto.randomUUID(),
    productSlug: slug,
    buyerName: access.buyerName || normalized.value.buyerName,
    buyerEmail: normalized.value.buyerEmail,
    rating: normalized.value.rating,
    body: normalized.value.body,
    verified: true,
    createdAt: new Date().toISOString(),
  };

  const repository = await getSellerRepository();
  try {
    const saved = await repository.createReview(review);
    if (saved.duplicate) return fail(409, "review_exists", "이미 이 상품에 후기를 남겼습니다.");
    const reviews = await repository.listReviews(slug);
    const product = await repository.findProductBySlug(slug);
    if (product) {
      const ratingSum = reviews.reduce((total, item) => total + item.rating, 0);
      await repository.updateProduct(product.id, {
        popularityScore: popularityScore({
          downloadCount: product.downloadCount,
          purchaseCount: product.purchaseCount,
          ratingSum,
          reviewCount: reviews.length,
        }),
        updatedAt: new Date().toISOString(),
      });
    }
    return { ok: true, value: { review } };
  } catch {
    return fail(503, "storage_unavailable", storageUnavailableMessage);
  }
}

/**
 * 무료 상품 다운로드. 로그인한 회원만 받을 수 있고, 외부로 나가지 않고
 * 비자이토가 서명한 저장소 주소로 연결한다.
 */
export async function issueSellerDownload(input: {
  slug: string;
}): Promise<ServiceResult<{ url: string; fileName: string }>> {
  const member = await getCurrentMemberAccess().catch(() => ({ status: "unauthenticated" as const }));
  if (member.status === "unauthenticated") {
    return fail(401, "login_required", "로그인 후 다운로드할 수 있습니다. 3초면 끝나요.");
  }
  const email = member.user.email?.trim().toLowerCase() ?? "";
  if (!email) return fail(401, "login_required", "로그인 후 다운로드할 수 있습니다.");

  const repository = await getSellerRepository();
  const product = await repository.findProductBySlug(input.slug).catch(() => null);
  if (!product) return fail(404, "product_not_found", "상품을 찾을 수 없습니다.");
  if (product.status !== "live") {
    return fail(409, "product_hidden", "숨김 처리된 상품은 다운로드할 수 없습니다.");
  }
  if (product.priceKrw > 0) {
    return fail(402, "payment_required", "유료 상품은 결제 후 받을 수 있습니다. 판매자에게 문의해 주세요.");
  }
  if (!product.fileUrl) {
    return fail(409, "no_file", "이 상품은 파일 다운로드가 아니라 서비스 URL로 제공됩니다.");
  }

  let url = product.fileUrl;
  if (!/^https?:\/\//.test(url)) {
    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const { data, error } = await createAdminClient()
        .storage.from("seller-assets")
        .createSignedUrl(url, 60 * 30);
      if (error || !data?.signedUrl) {
        return fail(503, "storage_unavailable", "다운로드 저장소에 연결할 수 없습니다. 판매자에게 문의해 주세요.");
      }
      url = data.signedUrl;
    } catch {
      return fail(503, "storage_unavailable", "다운로드 저장소에 연결할 수 없습니다. 판매자에게 문의해 주세요.");
    }
  }

  try {
    await repository.recordDownload({ buyerEmail: email, productSlug: product.slug });
    await repository.updateProduct(product.id, {
      downloadCount: product.downloadCount + 1,
      popularityScore: popularityScore({
        downloadCount: product.downloadCount + 1,
        purchaseCount: product.purchaseCount,
        ratingSum: 0,
        reviewCount: 0,
      }),
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // 다운로드 기록 실패가 파일 제공을 막지는 않는다.
  }

  return { ok: true, value: { url, fileName: product.fileName ?? `${product.slug}.pdf` } };
}

/* ─────────────────────────── 조회(화면용) ─────────────────────────── */

export async function listLiveSellerProducts(limit = 12): Promise<SellerProduct[]> {
  const repository = await getSellerRepository();
  return repository.listProducts({ status: "live", limit }).catch(() => []);
}

export async function findSellerProductSafe(slug: string): Promise<SellerProduct | null> {
  const repository = await getSellerRepository();
  return repository.findProductBySlug(slug).catch(() => null);
}

export async function listSellerReviewsSafe(slug: string): Promise<SellerReview[]> {
  const repository = await getSellerRepository();
  return repository.listReviews(slug).catch(() => []);
}

/** 스토어 목록 정렬용 후기 수·평점(실패하면 빈 값). */
export async function sellerReviewStats(slugs: readonly string[]) {
  const repository = await getSellerRepository();
  return repository.countReviews(slugs).catch(() => ({}) as Record<string, { count: number; ratingSum: number }>);
}

/** 신상품 뉴스 글에 쓰는 요약(해시태그 포함). */
export async function sellerProductNewsMeta(slug: string) {
  const product = await findSellerProductSafe(slug);
  if (!product || product.status !== "live") return null;
  return { product, hashtags: sellerProductHashtags(product) };
}

export function affiliateDisclosureLine(product: Pick<SellerProduct, "affiliateRate">) {
  return product.affiliateRate > 0
    ? `이 상품은 제휴 마케팅 요율 ${formatRate(product.affiliateRate)}로 판매됩니다. 추천 링크로 판매되면 마케터에게 수수료가 정산됩니다.`
    : `이 상품은 제휴 마케팅을 쓰지 않습니다(요율 0%).`;
}

export function platformFeeLabel() {
  return formatRate(affiliatePolicy.platformFeeRate);
}
