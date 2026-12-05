import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import type {
  SellerInquiryMessage,
  SellerInquiryThread,
  SellerProduct,
  SellerProductStatus,
  SellerReview,
} from "./domain";
import type { SellerRepository } from "./repository";

type ProductRow = {
  id: string;
  slug: string;
  seller_name: string;
  seller_email: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  service_url: string | null;
  file_url: string | null;
  file_name: string | null;
  logo_url: string | null;
  thumbnail_url: string | null;
  detail_images: string[] | null;
  price_krw: number;
  affiliate_rate: number | string;
  affiliate_rate_updated_at: string | null;
  affiliate_rate_changes: { rate: number; at: string }[] | null;
  status: string;
  hidden_reason: string | null;
  report_count: number;
  download_count: number;
  purchase_count: number;
  popularity_score: number;
  created_at: string;
  updated_at: string;
};

function toProduct(row: ProductRow): SellerProduct {
  return {
    id: row.id,
    slug: row.slug,
    sellerName: row.seller_name,
    sellerEmail: row.seller_email,
    title: row.title,
    category: row.category as SellerProduct["category"],
    tagline: row.tagline,
    description: row.description,
    serviceUrl: row.service_url,
    fileUrl: row.file_url,
    fileName: row.file_name,
    logoUrl: row.logo_url,
    thumbnailUrl: row.thumbnail_url,
    detailImages: row.detail_images ?? [],
    priceKrw: row.price_krw,
    affiliateRate: Number(row.affiliate_rate ?? 0),
    affiliateRateUpdatedAt: row.affiliate_rate_updated_at,
    affiliateRateChanges: row.affiliate_rate_changes ?? [],
    status: row.status === "hidden" ? "hidden" : "live",
    hiddenReason: row.hidden_reason,
    reportCount: row.report_count,
    downloadCount: row.download_count,
    purchaseCount: row.purchase_count,
    popularityScore: row.popularity_score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toProductRow(product: Partial<SellerProduct>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (product.id !== undefined) row.id = product.id;
  if (product.slug !== undefined) row.slug = product.slug;
  if (product.sellerName !== undefined) row.seller_name = product.sellerName;
  if (product.sellerEmail !== undefined) row.seller_email = product.sellerEmail;
  if (product.title !== undefined) row.title = product.title;
  if (product.category !== undefined) row.category = product.category;
  if (product.tagline !== undefined) row.tagline = product.tagline;
  if (product.description !== undefined) row.description = product.description;
  if (product.serviceUrl !== undefined) row.service_url = product.serviceUrl;
  if (product.fileUrl !== undefined) row.file_url = product.fileUrl;
  if (product.fileName !== undefined) row.file_name = product.fileName;
  if (product.logoUrl !== undefined) row.logo_url = product.logoUrl;
  if (product.thumbnailUrl !== undefined) row.thumbnail_url = product.thumbnailUrl;
  if (product.detailImages !== undefined) row.detail_images = product.detailImages;
  if (product.priceKrw !== undefined) row.price_krw = product.priceKrw;
  if (product.affiliateRate !== undefined) row.affiliate_rate = product.affiliateRate;
  if (product.affiliateRateUpdatedAt !== undefined) row.affiliate_rate_updated_at = product.affiliateRateUpdatedAt;
  if (product.affiliateRateChanges !== undefined) row.affiliate_rate_changes = product.affiliateRateChanges;
  if (product.status !== undefined) row.status = product.status;
  if (product.hiddenReason !== undefined) row.hidden_reason = product.hiddenReason;
  if (product.reportCount !== undefined) row.report_count = product.reportCount;
  if (product.downloadCount !== undefined) row.download_count = product.downloadCount;
  if (product.purchaseCount !== undefined) row.purchase_count = product.purchaseCount;
  if (product.popularityScore !== undefined) row.popularity_score = product.popularityScore;
  if (product.createdAt !== undefined) row.created_at = product.createdAt;
  if (product.updatedAt !== undefined) row.updated_at = product.updatedAt;
  return row;
}

type ThreadRow = {
  id: string;
  product_slug: string;
  product_title: string;
  seller_email: string;
  buyer_name: string;
  buyer_email: string;
  status: string;
  created_at: string;
  updated_at: string;
};

function toThread(row: ThreadRow): SellerInquiryThread {
  return {
    id: row.id,
    productSlug: row.product_slug,
    productTitle: row.product_title,
    sellerEmail: row.seller_email,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    status: row.status === "closed" ? "closed" : "open",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

type MessageRow = {
  id: string;
  thread_id: string;
  role: string;
  body: string;
  masked: string[] | null;
  created_at: string;
};

function toMessage(row: MessageRow): SellerInquiryMessage {
  return {
    id: row.id,
    threadId: row.thread_id,
    role: row.role === "seller" ? "seller" : "buyer",
    body: row.body,
    masked: (row.masked ?? []) as SellerInquiryMessage["masked"],
    createdAt: row.created_at,
  };
}

type ReviewRow = {
  id: string;
  product_slug: string;
  buyer_name: string;
  buyer_email: string;
  rating: number;
  body: string;
  verified: boolean;
  created_at: string;
};

function toReview(row: ReviewRow): SellerReview {
  return {
    id: row.id,
    productSlug: row.product_slug,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    rating: row.rating,
    body: row.body,
    verified: true,
    createdAt: row.created_at,
  };
}

export class SupabaseSellerRepository implements SellerRepository {
  private client() {
    return createAdminClient();
  }

  async createProduct(product: SellerProduct) {
    const { data, error } = await this.client()
      .from("seller_products")
      .insert(toProductRow(product))
      .select("*")
      .single();
    if (error) throw new Error(`seller_products_insert_failed: ${error.message}`);
    return toProduct(data as ProductRow);
  }

  async findProductBySlug(slug: string) {
    const { data, error } = await this.client().from("seller_products").select("*").eq("slug", slug).maybeSingle();
    if (error) throw new Error(`seller_products_select_failed: ${error.message}`);
    return data ? toProduct(data as ProductRow) : null;
  }

  async listProducts(options: { status?: SellerProductStatus; limit?: number } = {}) {
    let query = this.client().from("seller_products").select("*").order("created_at", { ascending: false });
    if (options.status) query = query.eq("status", options.status);
    if (options.limit) query = query.limit(options.limit);
    const { data, error } = await query;
    if (error) throw new Error(`seller_products_select_failed: ${error.message}`);
    return (data as ProductRow[]).map(toProduct);
  }

  async listProductsBySeller(email: string) {
    const { data, error } = await this.client()
      .from("seller_products")
      .select("*")
      .eq("seller_email", email.trim().toLowerCase())
      .order("created_at", { ascending: false });
    if (error) throw new Error(`seller_products_select_failed: ${error.message}`);
    return (data as ProductRow[]).map(toProduct);
  }

  async updateProduct(id: string, patch: Partial<SellerProduct>) {
    const { data, error } = await this.client()
      .from("seller_products")
      .update({ ...toProductRow(patch), updated_at: patch.updatedAt ?? new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(`seller_products_update_failed: ${error.message}`);
    return toProduct(data as ProductRow);
  }

  async countSellerProducts(email: string) {
    const items = await this.listProductsBySeller(email);
    return { free: items.filter((product) => product.priceKrw === 0).length, total: items.length };
  }

  async addReport(input: { productSlug: string; reason: string; reporterHash: string }) {
    const client = this.client();
    const { error } = await client.from("seller_product_reports").upsert(
      {
        product_slug: input.productSlug,
        reason: input.reason,
        reporter_hash: input.reporterHash,
      },
      { onConflict: "product_slug,reporter_hash", ignoreDuplicates: true },
    );
    if (error) throw new Error(`seller_reports_insert_failed: ${error.message}`);
    const { count, error: countError } = await client
      .from("seller_product_reports")
      .select("id", { count: "exact", head: true })
      .eq("product_slug", input.productSlug);
    if (countError) throw new Error(`seller_reports_count_failed: ${countError.message}`);
    return count ?? 0;
  }

  async recordDownload(input: { productSlug: string; buyerEmail: string }) {
    const { error } = await this.client().from("seller_downloads").insert({
      product_slug: input.productSlug,
      buyer_email: input.buyerEmail.trim().toLowerCase(),
    });
    if (error) throw new Error(`seller_downloads_insert_failed: ${error.message}`);
  }

  async hasDownloaded(productSlug: string, buyerEmail: string) {
    const { count, error } = await this.client()
      .from("seller_downloads")
      .select("id", { count: "exact", head: true })
      .eq("product_slug", productSlug)
      .eq("buyer_email", buyerEmail.trim().toLowerCase());
    if (error) throw new Error(`seller_downloads_select_failed: ${error.message}`);
    return (count ?? 0) > 0;
  }

  async createThread(thread: SellerInquiryThread) {
    const { data, error } = await this.client()
      .from("seller_inquiry_threads")
      .insert({
        id: thread.id,
        product_slug: thread.productSlug,
        product_title: thread.productTitle,
        seller_email: thread.sellerEmail,
        buyer_name: thread.buyerName,
        buyer_email: thread.buyerEmail,
        status: thread.status,
        created_at: thread.createdAt,
        updated_at: thread.updatedAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(`seller_threads_insert_failed: ${error.message}`);
    return toThread(data as ThreadRow);
  }

  async findThread(id: string) {
    const { data, error } = await this.client().from("seller_inquiry_threads").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`seller_threads_select_failed: ${error.message}`);
    return data ? toThread(data as ThreadRow) : null;
  }

  async listThreads(input: {
    productSlug?: string;
    buyerEmail?: string;
    sellerEmail?: string;
    limit?: number;
  }) {
    let query = this.client().from("seller_inquiry_threads").select("*").order("updated_at", { ascending: false });
    if (input.productSlug) query = query.eq("product_slug", input.productSlug);
    if (input.buyerEmail) query = query.eq("buyer_email", input.buyerEmail.trim().toLowerCase());
    if (input.sellerEmail) query = query.eq("seller_email", input.sellerEmail.trim().toLowerCase());
    if (input.limit) query = query.limit(input.limit);
    const { data, error } = await query;
    if (error) throw new Error(`seller_threads_select_failed: ${error.message}`);
    return (data as ThreadRow[]).map(toThread);
  }

  async updateThread(id: string, patch: Partial<Pick<SellerInquiryThread, "status" | "updatedAt">>) {
    const row: Record<string, unknown> = {};
    if (patch.status) row.status = patch.status;
    if (patch.updatedAt) row.updated_at = patch.updatedAt;
    if (Object.keys(row).length === 0) return;
    const { error } = await this.client().from("seller_inquiry_threads").update(row).eq("id", id);
    if (error) throw new Error(`seller_threads_update_failed: ${error.message}`);
  }

  async addMessage(message: SellerInquiryMessage) {
    const { data, error } = await this.client()
      .from("seller_inquiry_messages")
      .insert({
        id: message.id,
        thread_id: message.threadId,
        role: message.role,
        body: message.body,
        masked: message.masked,
        created_at: message.createdAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(`seller_messages_insert_failed: ${error.message}`);
    return toMessage(data as MessageRow);
  }

  async listMessages(threadId: string) {
    const { data, error } = await this.client()
      .from("seller_inquiry_messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(`seller_messages_select_failed: ${error.message}`);
    return (data as MessageRow[]).map(toMessage);
  }

  async createReview(review: SellerReview) {
    const { data, error } = await this.client()
      .from("seller_reviews")
      .upsert(
        {
          id: review.id,
          product_slug: review.productSlug,
          buyer_name: review.buyerName,
          buyer_email: review.buyerEmail,
          rating: review.rating,
          body: review.body,
          verified: true,
          created_at: review.createdAt,
        },
        { onConflict: "product_slug,buyer_email", ignoreDuplicates: true },
      )
      .select("*");
    if (error) throw new Error(`seller_reviews_insert_failed: ${error.message}`);
    return { review, duplicate: (data?.length ?? 0) === 0 };
  }

  async listReviews(productSlug: string) {
    const { data, error } = await this.client()
      .from("seller_reviews")
      .select("*")
      .eq("product_slug", productSlug)
      .order("created_at", { ascending: false });
    if (error) throw new Error(`seller_reviews_select_failed: ${error.message}`);
    return (data as ReviewRow[]).map(toReview);
  }

  async countReviews(productSlugs: readonly string[]) {
    const result: Record<string, { count: number; ratingSum: number }> = {};
    if (productSlugs.length === 0) return result;
    const { data, error } = await this.client()
      .from("seller_reviews")
      .select("product_slug, rating")
      .in("product_slug", [...productSlugs]);
    if (error) throw new Error(`seller_reviews_select_failed: ${error.message}`);
    for (const row of data as { product_slug: string; rating: number }[]) {
      const current = result[row.product_slug] ?? { count: 0, ratingSum: 0 };
      result[row.product_slug] = { count: current.count + 1, ratingSum: current.ratingSum + row.rating };
    }
    return result;
  }
}
