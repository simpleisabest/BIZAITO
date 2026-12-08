import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";

import type { StoreDownload, StoreOrder, StoreOrderEvent, StoreOrderItem, StoreOrderStatus } from "./domain";
import type { StoreOrderPatch, StoreRepository } from "./repository";

type OrderRow = {
  id: string;
  order_no: string;
  items: StoreOrderItem[];
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string | null;
  amount_krw: number;
  status: StoreOrderStatus;
  pg_provider: string | null;
  pg_payment_id: string | null;
  paid_at: string | null;
  refund_reason: string | null;
  consent_marketing: boolean;
  consent_withdrawal_limited: boolean;
  consent_privacy: boolean;
  is_test: boolean;
  created_at: string;
  updated_at: string;
};

type DownloadRow = {
  id: string;
  order_id: string;
  token_hash: string;
  expires_at: string;
  max_uses: number;
  used_count: number;
  last_ip: string | null;
  created_at: string;
};

type EventRow = {
  order_id: string;
  event: string;
  payload: Record<string, unknown> | null;
  created_at: string;
};

function toOrder(row: OrderRow): StoreOrder {
  return {
    id: row.id,
    orderNo: row.order_no,
    items: row.items ?? [],
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    buyerPhone: row.buyer_phone,
    amountKrw: row.amount_krw,
    status: row.status,
    pgProvider: row.pg_provider === "portone" ? "portone" : null,
    pgPaymentId: row.pg_payment_id,
    paidAt: row.paid_at,
    refundReason: row.refund_reason,
    consentMarketing: row.consent_marketing,
    consentWithdrawalLimited: row.consent_withdrawal_limited,
    consentPrivacy: row.consent_privacy ?? true,
    isTest: row.is_test,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toDownload(row: DownloadRow): StoreDownload {
  return {
    id: row.id,
    orderId: row.order_id,
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    maxUses: row.max_uses,
    usedCount: row.used_count,
    lastIp: row.last_ip,
    createdAt: row.created_at,
  };
}

export class SupabaseStoreRepository implements StoreRepository {
  private client: SupabaseClient | null = null;

  private db() {
    if (!this.client) this.client = createAdminClient();
    return this.client;
  }

  async createOrder(order: StoreOrder) {
    const { data, error } = await this.db()
      .from("store_orders")
      .insert({
        id: order.id,
        order_no: order.orderNo,
        items: order.items,
        buyer_name: order.buyerName,
        buyer_email: order.buyerEmail,
        buyer_phone: order.buyerPhone,
        amount_krw: order.amountKrw,
        status: order.status,
        pg_provider: order.pgProvider,
        pg_payment_id: order.pgPaymentId,
        paid_at: order.paidAt,
        refund_reason: order.refundReason,
        consent_marketing: order.consentMarketing,
        consent_withdrawal_limited: order.consentWithdrawalLimited,
        consent_privacy: order.consentPrivacy,
        is_test: order.isTest,
        created_at: order.createdAt,
        updated_at: order.updatedAt,
      })
      .select("*")
      .single<OrderRow>();
    if (error) throw new Error(`store_order_insert_failed: ${error.message}`);
    return toOrder(data);
  }

  async findOrderById(id: string) {
    const { data, error } = await this.db()
      .from("store_orders")
      .select("*")
      .eq("id", id)
      .maybeSingle<OrderRow>();
    if (error) throw new Error(`store_order_read_failed: ${error.message}`);
    return data ? toOrder(data) : null;
  }

  async findOrderByNo(orderNo: string) {
    const { data, error } = await this.db()
      .from("store_orders")
      .select("*")
      .eq("order_no", orderNo)
      .maybeSingle<OrderRow>();
    if (error) throw new Error(`store_order_read_failed: ${error.message}`);
    return data ? toOrder(data) : null;
  }

  async findOrderByPaymentId(paymentId: string) {
    const { data, error } = await this.db()
      .from("store_orders")
      .select("*")
      .eq("pg_payment_id", paymentId)
      .maybeSingle<OrderRow>();
    if (error) throw new Error(`store_order_read_failed: ${error.message}`);
    return data ? toOrder(data) : null;
  }

  async updateOrder(id: string, patch: StoreOrderPatch) {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.pgProvider !== undefined) row.pg_provider = patch.pgProvider;
    if (patch.pgPaymentId !== undefined) row.pg_payment_id = patch.pgPaymentId;
    if (patch.paidAt !== undefined) row.paid_at = patch.paidAt;
    if (patch.refundReason !== undefined) row.refund_reason = patch.refundReason;
    if (patch.isTest !== undefined) row.is_test = patch.isTest;
    if (patch.updatedAt !== undefined) row.updated_at = patch.updatedAt;

    const { data, error } = await this.db()
      .from("store_orders")
      .update(row)
      .eq("id", id)
      .select("*")
      .single<OrderRow>();
    if (error) throw new Error(`store_order_update_failed: ${error.message}`);
    return toOrder(data);
  }

  async addEvent(event: StoreOrderEvent) {
    const { error } = await this.db().from("store_order_events").insert({
      order_id: event.orderId,
      event: event.event,
      payload: event.payload,
      created_at: event.createdAt,
    });
    if (error) throw new Error(`store_event_insert_failed: ${error.message}`);
  }

  async listEvents(orderId: string) {
    const { data, error } = await this.db()
      .from("store_order_events")
      .select("order_id, event, payload, created_at")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true })
      .returns<EventRow[]>();
    if (error) throw new Error(`store_event_read_failed: ${error.message}`);
    return (data ?? []).map((row) => ({
      orderId: row.order_id,
      event: row.event,
      payload: row.payload ?? {},
      createdAt: row.created_at,
    }));
  }

  async createDownload(download: StoreDownload) {
    const { data, error } = await this.db()
      .from("store_downloads")
      .insert({
        id: download.id,
        order_id: download.orderId,
        token_hash: download.tokenHash,
        expires_at: download.expiresAt,
        max_uses: download.maxUses,
        used_count: download.usedCount,
        last_ip: download.lastIp,
        created_at: download.createdAt,
      })
      .select("*")
      .single<DownloadRow>();
    if (error) throw new Error(`store_download_insert_failed: ${error.message}`);
    return toDownload(data);
  }

  async findDownloadByHash(tokenHash: string) {
    const { data, error } = await this.db()
      .from("store_downloads")
      .select("*")
      .eq("token_hash", tokenHash)
      .maybeSingle<DownloadRow>();
    if (error) throw new Error(`store_download_read_failed: ${error.message}`);
    return data ? toDownload(data) : null;
  }

  async listDownloadsByOrder(orderId: string) {
    const { data, error } = await this.db()
      .from("store_downloads")
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true })
      .returns<DownloadRow[]>();
    if (error) throw new Error(`store_download_read_failed: ${error.message}`);
    return (data ?? []).map(toDownload);
  }

  async incrementDownloadUse(id: string, ip: string | null) {
    const { data: current, error: readError } = await this.db()
      .from("store_downloads")
      .select("*")
      .eq("id", id)
      .maybeSingle<DownloadRow>();
    if (readError) throw new Error(`store_download_read_failed: ${readError.message}`);
    if (!current || current.used_count >= current.max_uses) return null;

    const { data, error } = await this.db()
      .from("store_downloads")
      .update({ used_count: current.used_count + 1, last_ip: ip })
      .eq("id", id)
      .eq("used_count", current.used_count)
      .select("*")
      .maybeSingle<DownloadRow>();
    if (error) throw new Error(`store_download_update_failed: ${error.message}`);
    return data ? toDownload(data) : null;
  }
}
