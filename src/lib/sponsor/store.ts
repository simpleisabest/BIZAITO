import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { createClient, type SupabaseClient as SupabaseJsClient } from "@supabase/supabase-js";

/**
 * 입찰 저장소는 서버에서만 쓴다.
 * 운영 환경변수 이름이 두 가지(SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY)로 갈려 있어 둘 다 받는다.
 * 비밀 키가 없으면 메모리 저장소로 뜨고, 그 상태에서는 실제 입찰 접수를 받지 않는다(입찰 유실 방지).
 */
export function sponsorAdminClient(): SupabaseJsClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(parsed.hostname)) return null;
  } catch {
    return null;
  }
  return createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
}
import type {
  SponsorAward,
  SponsorAwardStatus,
  SponsorBid,
  SponsorBidStatus,
  SponsorNotification,
  SponsorNotificationKind,
  SponsorScreening,
} from "./contracts";
import { sponsorSlots } from "./slots";

/**
 * 입찰 저장소.
 *
 * - 운영: Supabase 테이블 4개(sponsor_slot_settings / sponsor_bids / sponsor_awards / sponsor_notifications).
 *   테이블은 service role 만 읽고 쓸 수 있고, anon·authenticated 에는 권한을 주지 않는다.
 *   공개 화면은 항상 서버(route handler·server component)에서 service role 로 읽어 필요한 값만 내보낸다.
 * - 미리보기·로컬: SUPABASE_SERVICE_ROLE_KEY 가 없으면 프로세스 메모리 저장소를 쓴다.
 *   메모리 모드는 durable=false 이고, 이 상태에서는 실제 입찰 접수를 받지 않는다(엉뚱한 입찰이 사라지면 안 되므로).
 */

export type SlotSetting = Readonly<{ reservePriceKrw: number; enabled: boolean }>;

export type BidFilter = Readonly<{
  slotId?: string;
  month?: string;
  bidderKey?: string;
  statuses?: readonly SponsorBidStatus[];
  limit?: number;
}>;

export type AwardFilter = Readonly<{ slotId?: string; month?: string; statuses?: readonly SponsorAwardStatus[] }>;

export interface SponsorStore {
  readonly durable: boolean;
  listSlotSettings(): Promise<Readonly<Record<string, SlotSetting>>>;
  setSlotSetting(slotId: string, setting: SlotSetting): Promise<void>;
  listBids(filter: BidFilter): Promise<SponsorBid[]>;
  getBid(id: string): Promise<SponsorBid | null>;
  insertBid(bid: SponsorBid): Promise<void>;
  updateBidStatus(id: string, status: SponsorBidStatus): Promise<void>;
  getAward(slotId: string, month: string): Promise<SponsorAward | null>;
  saveAward(award: SponsorAward): Promise<void>;
  listAwards(filter: AwardFilter): Promise<SponsorAward[]>;
  insertNotification(notification: SponsorNotification): Promise<void>;
  updateNotification(id: string, patch: { delivery: SponsorNotification["delivery"]; sentAt: string | null }): Promise<void>;
  listNotifications(filter: { bidId?: string; month?: string; limit?: number }): Promise<SponsorNotification[]>;
}

type BidRow = {
  id: string;
  slot_id: string;
  site: string;
  target_month: string;
  amount_krw: number;
  business_name: string;
  manager_name: string;
  phone: string;
  email: string;
  landing_url: string;
  industry: string;
  screening_result: SponsorScreening["result"];
  screening_reason: string | null;
  screening_keywords: string[] | null;
  bidder_key: string;
  status: SponsorBidStatus;
  terms_version: string;
  first_ad_reward: boolean | null;
  created_at: string;
};

type AwardRow = {
  id: string;
  slot_id: string;
  target_month: string;
  bid_id: string;
  rank: number;
  status: SponsorAwardStatus;
  payment_due_at: string;
  created_at: string;
  updated_at: string;
  note: string;
};

type NotificationRow = {
  id: string;
  bid_id: string;
  slot_id: string;
  target_month: string;
  kind: SponsorNotificationKind;
  recipient: string;
  subject: string;
  body: string;
  created_at: string;
  sent_at: string | null;
  delivery: SponsorNotification["delivery"];
};

type SettingsRow = { slot_id: string; reserve_price_krw: number; enabled: boolean };

function toBid(row: BidRow): SponsorBid {
  return {
    id: row.id,
    slotId: row.slot_id,
    site: row.site,
    month: row.target_month.slice(0, 7),
    amountKrw: row.amount_krw,
    businessName: row.business_name,
    managerName: row.manager_name,
    phone: row.phone,
    email: row.email,
    landingUrl: row.landing_url,
    industry: row.industry,
    screening: { result: row.screening_result, reason: row.screening_reason, matchedKeywords: row.screening_keywords ?? [] },
    bidderKey: row.bidder_key,
    status: row.status,
    termsVersion: row.terms_version,
    firstAdReward: row.first_ad_reward === true,
    createdAt: row.created_at,
  };
}

function toAward(row: AwardRow): SponsorAward {
  return {
    id: row.id,
    slotId: row.slot_id,
    month: row.target_month.slice(0, 7),
    bidId: row.bid_id,
    rank: row.rank,
    status: row.status,
    paymentDueAt: row.payment_due_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    note: row.note,
  };
}

function toNotification(row: NotificationRow): SponsorNotification {
  return {
    id: row.id,
    bidId: row.bid_id,
    slotId: row.slot_id,
    month: row.target_month.slice(0, 7),
    kind: row.kind,
    to: row.recipient,
    subject: row.subject,
    body: row.body,
    createdAt: row.created_at,
    sentAt: row.sent_at,
    delivery: row.delivery,
  };
}

function fail(context: string, error: { message: string }): never {
  throw new Error(`Sponsor store: ${context} failed (${error.message})`);
}

export class SupabaseSponsorStore implements SponsorStore {
  readonly durable = true;
  constructor(private readonly client: SupabaseClient) {}

  async listSlotSettings(): Promise<Readonly<Record<string, SlotSetting>>> {
    const { data, error } = await this.client.from("sponsor_slot_settings").select("slot_id,reserve_price_krw,enabled");
    if (error) fail("listSlotSettings", error);
    const settings: Record<string, SlotSetting> = {};
    for (const row of (data ?? []) as SettingsRow[]) {
      settings[row.slot_id] = { reservePriceKrw: row.reserve_price_krw, enabled: row.enabled };
    }
    return settings;
  }

  async setSlotSetting(slotId: string, setting: SlotSetting): Promise<void> {
    const { error } = await this.client
      .from("sponsor_slot_settings")
      .upsert({ enabled: setting.enabled, reserve_price_krw: setting.reservePriceKrw, slot_id: slotId, updated_at: new Date().toISOString() }, { onConflict: "slot_id" });
    if (error) fail("setSlotSetting", error);
  }

  async listBids(filter: BidFilter): Promise<SponsorBid[]> {
    let query = this.client.from("sponsor_bids").select("*").order("created_at", { ascending: true }).limit(filter.limit ?? 500);
    if (filter.slotId) query = query.eq("slot_id", filter.slotId);
    if (filter.month) query = query.eq("target_month", `${filter.month}-01`);
    if (filter.bidderKey) query = query.eq("bidder_key", filter.bidderKey);
    if (filter.statuses?.length) query = query.in("status", filter.statuses);
    const { data, error } = await query;
    if (error) fail("listBids", error);
    return ((data ?? []) as BidRow[]).map(toBid);
  }

  async getBid(id: string): Promise<SponsorBid | null> {
    const { data, error } = await this.client.from("sponsor_bids").select("*").eq("id", id).maybeSingle();
    if (error) fail("getBid", error);
    return data ? toBid(data as BidRow) : null;
  }

  async insertBid(bid: SponsorBid): Promise<void> {
    // 같은 입찰자의 이전 입찰은 갈음 처리한다(순위 계산에서도 하나만 남지만, 관리자 화면 이력을 위해 남긴다).
    const { error: supersedeError } = await this.client
      .from("sponsor_bids")
      .update({ status: "SUPERSEDED" })
      .eq("slot_id", bid.slotId)
      .eq("target_month", `${bid.month}-01`)
      .eq("bidder_key", bid.bidderKey)
      .eq("status", "ACTIVE");
    if (supersedeError) fail("supersedeBid", supersedeError);

    const { error } = await this.client.from("sponsor_bids").insert({
      amount_krw: bid.amountKrw,
      bidder_key: bid.bidderKey,
      business_name: bid.businessName,
      created_at: bid.createdAt,
      email: bid.email,
      first_ad_reward: bid.firstAdReward,
      id: bid.id,
      industry: bid.industry,
      landing_url: bid.landingUrl,
      manager_name: bid.managerName,
      phone: bid.phone,
      screening_keywords: [...bid.screening.matchedKeywords],
      screening_reason: bid.screening.reason,
      screening_result: bid.screening.result,
      site: bid.site,
      slot_id: bid.slotId,
      status: bid.status,
      target_month: `${bid.month}-01`,
      terms_version: bid.termsVersion,
    });
    if (error) fail("insertBid", error);
  }

  async updateBidStatus(id: string, status: SponsorBidStatus): Promise<void> {
    const { error } = await this.client.from("sponsor_bids").update({ status }).eq("id", id);
    if (error) fail("updateBidStatus", error);
  }

  async getAward(slotId: string, month: string): Promise<SponsorAward | null> {
    const { data, error } = await this.client
      .from("sponsor_awards")
      .select("*")
      .eq("slot_id", slotId)
      .eq("target_month", `${month}-01`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) fail("getAward", error);
    return data ? toAward(data as AwardRow) : null;
  }

  async saveAward(award: SponsorAward): Promise<void> {
    const { error } = await this.client.from("sponsor_awards").upsert(
      {
        bid_id: award.bidId,
        created_at: award.createdAt,
        id: award.id,
        note: award.note,
        payment_due_at: award.paymentDueAt,
        rank: award.rank,
        slot_id: award.slotId,
        status: award.status,
        target_month: `${award.month}-01`,
        updated_at: award.updatedAt,
      },
      { onConflict: "id" },
    );
    if (error) fail("saveAward", error);
  }

  async listAwards(filter: AwardFilter): Promise<SponsorAward[]> {
    let query = this.client.from("sponsor_awards").select("*").order("created_at", { ascending: false }).limit(100);
    if (filter.slotId) query = query.eq("slot_id", filter.slotId);
    if (filter.month) query = query.eq("target_month", `${filter.month}-01`);
    if (filter.statuses?.length) query = query.in("status", filter.statuses);
    const { data, error } = await query;
    if (error) fail("listAwards", error);
    return ((data ?? []) as AwardRow[]).map(toAward);
  }

  async insertNotification(notification: SponsorNotification): Promise<void> {
    const { error } = await this.client.from("sponsor_notifications").insert({
      bid_id: notification.bidId,
      body: notification.body,
      created_at: notification.createdAt,
      delivery: notification.delivery,
      id: notification.id,
      kind: notification.kind,
      recipient: notification.to,
      sent_at: notification.sentAt,
      slot_id: notification.slotId,
      subject: notification.subject,
      target_month: `${notification.month}-01`,
    });
    if (error) fail("insertNotification", error);
  }

  async updateNotification(id: string, patch: { delivery: SponsorNotification["delivery"]; sentAt: string | null }): Promise<void> {
    const { error } = await this.client.from("sponsor_notifications").update({ delivery: patch.delivery, sent_at: patch.sentAt }).eq("id", id);
    if (error) fail("updateNotification", error);
  }

  async listNotifications(filter: { bidId?: string; month?: string; limit?: number }): Promise<SponsorNotification[]> {
    let query = this.client.from("sponsor_notifications").select("*").order("created_at", { ascending: false }).limit(filter.limit ?? 100);
    if (filter.bidId) query = query.eq("bid_id", filter.bidId);
    if (filter.month) query = query.eq("target_month", `${filter.month}-01`);
    const { data, error } = await query;
    if (error) fail("listNotifications", error);
    return ((data ?? []) as NotificationRow[]).map(toNotification);
  }
}

type MemoryState = {
  settings: Map<string, SlotSetting>;
  bids: SponsorBid[];
  awards: Map<string, SponsorAward>;
  notifications: SponsorNotification[];
};

const memoryKey = Symbol.for("bizaito.sponsor.memory-store.v1");

function memoryState(): MemoryState {
  const holder = globalThis as typeof globalThis & { [memoryKey]?: MemoryState };
  if (!holder[memoryKey]) {
    holder[memoryKey] = { awards: new Map(), bids: [], notifications: [], settings: new Map() };
  }
  return holder[memoryKey];
}

export class MemorySponsorStore implements SponsorStore {
  readonly durable = false;

  async listSlotSettings(): Promise<Readonly<Record<string, SlotSetting>>> {
    return Object.fromEntries(memoryState().settings);
  }

  async setSlotSetting(slotId: string, setting: SlotSetting): Promise<void> {
    const state = memoryState();
    state.settings.set(slotId, setting);
  }

  async listBids(filter: BidFilter): Promise<SponsorBid[]> {
    return memoryState()
      .bids.filter((bid) => (filter.slotId ? bid.slotId === filter.slotId : true))
      .filter((bid) => (filter.month ? bid.month === filter.month : true))
      .filter((bid) => (filter.bidderKey ? bid.bidderKey === filter.bidderKey : true))
      .filter((bid) => (filter.statuses?.length ? filter.statuses.includes(bid.status) : true))
      .slice(0, filter.limit ?? 500);
  }

  async getBid(id: string): Promise<SponsorBid | null> {
    return memoryState().bids.find((bid) => bid.id === id) ?? null;
  }

  async insertBid(bid: SponsorBid): Promise<void> {
    const state = memoryState();
    state.bids = state.bids.map((existing) =>
      existing.slotId === bid.slotId && existing.month === bid.month && existing.bidderKey === bid.bidderKey && existing.status === "ACTIVE"
        ? { ...existing, status: "SUPERSEDED" as const }
        : existing,
    );
    state.bids.push(bid);
  }

  async updateBidStatus(id: string, status: SponsorBidStatus): Promise<void> {
    const state = memoryState();
    state.bids = state.bids.map((bid) => (bid.id === id ? { ...bid, status } : bid));
  }

  async getAward(slotId: string, month: string): Promise<SponsorAward | null> {
    return memoryState().awards.get(`${slotId}:${month}`) ?? null;
  }

  async saveAward(award: SponsorAward): Promise<void> {
    memoryState().awards.set(`${award.slotId}:${award.month}`, award);
  }

  async listAwards(filter: AwardFilter): Promise<SponsorAward[]> {
    return [...memoryState().awards.values()]
      .filter((award) => (filter.slotId ? award.slotId === filter.slotId : true))
      .filter((award) => (filter.month ? award.month === filter.month : true))
      .filter((award) => (filter.statuses?.length ? filter.statuses.includes(award.status) : true));
  }

  async insertNotification(notification: SponsorNotification): Promise<void> {
    memoryState().notifications.push(notification);
  }

  async updateNotification(id: string, patch: { delivery: SponsorNotification["delivery"]; sentAt: string | null }): Promise<void> {
    const state = memoryState();
    state.notifications = state.notifications.map((notification) => (notification.id === id ? { ...notification, ...patch } : notification));
  }

  async listNotifications(filter: { bidId?: string; month?: string; limit?: number }): Promise<SponsorNotification[]> {
    return memoryState()
      .notifications.filter((notification) => (filter.bidId ? notification.bidId === filter.bidId : true))
      .filter((notification) => (filter.month ? notification.month === filter.month : true))
      .slice(0, filter.limit ?? 100);
  }
}

export type SponsorStorageMode = "supabase" | "memory";

export function sponsorStorageMode(): SponsorStorageMode {
  if (process.env.SPONSOR_STORE === "memory") return "memory";
  return sponsorAdminClient() ? "supabase" : "memory";
}

let cached: SponsorStore | null = null;

export function getSponsorStore(): SponsorStore {
  if (cached) return cached;
  const client = sponsorStorageMode() === "supabase" ? sponsorAdminClient() : null;
  cached = client ? new SupabaseSponsorStore(client) : new MemorySponsorStore();
  return cached;
}

/** 테스트가 저장소 상태를 갈아끼울 때만 쓴다. */
export function resetSponsorStoreForTests(store: SponsorStore | null = null): void {
  cached = store;
}

/** 설정값이 없는 슬롯은 config 기본 최저가로 채운다. */
export async function resolveSlotSettings(store: SponsorStore): Promise<Map<string, { slot: (typeof sponsorSlots)[number]; setting: SlotSetting }>> {
  const overrides = await store.listSlotSettings();
  return new Map(
    sponsorSlots.map((slot) => [
      slot.id,
      {
        setting: overrides[slot.id] ?? { enabled: slot.enabled, reservePriceKrw: slot.reservePriceKrw },
        slot,
      },
    ]),
  );
}
