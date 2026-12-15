import "server-only";

import { createDbClient, resolveD1, type D1Database } from "@/lib/d1/d1";

import { generateAccessKey, hashPassword, newOrderNo, normalizeAccessKey, randomToken, verifyPassword } from "./crypto";

/**
 * 비밀 프롬프트 뱅크 — Cloudflare D1 저장소.
 *
 * 왜 D1인가
 * - 이 사이트는 이미 Cloudflare Worker + D1(`DB` 바인딩)로 돈다. 추가 비용 0원.
 * - 표는 처음 쓸 때 만든다(CREATE TABLE IF NOT EXISTS). `db/bank.sql`로 수동 적용도 가능하다.
 * - 저장에 실패하면 성공한 척하지 않는다. 라우트가 실패를 돌려주고 화면은 다시 시도하게 한다.
 *
 * 개인정보
 * - 회원은 이름·이메일·비밀번호 해시·광고 수신 동의만 저장한다. IP·기기 지문은 남기지 않는다.
 * - 주문은 입금 확인에 필요한 이름·이메일·연락처만 저장한다.
 * - Access Key는 자료실 입장용 공용 코드다. 비밀번호가 아니므로 관리자 화면에서 확인·전달할 수 있다.
 */

export type BankMember = {
  id: string;
  email: string;
  name: string;
  marketingConsent: boolean;
  createdAt: string;
};

export type BankKeyRecord = {
  code: string;
  packId: string;
  memberEmail: string | null;
  orderId: string | null;
  kind: "free" | "paid" | "vip";
  status: "active" | "revoked";
  createdAt: string;
  lastUsedAt: string | null;
  useCount: number;
};

export type BankOrder = {
  id: string;
  orderNo: string;
  memberId: string | null;
  email: string;
  name: string;
  phone: string;
  packId: string;
  packTitle: string;
  amountKrw: number;
  status: "pending" | "confirmed" | "canceled";
  memo: string;
  createdAt: string;
  confirmedAt: string | null;
  keyCode: string | null;
};

export type BankStats = {
  members: number;
  orders: number;
  pendingOrders: number;
  keys: number;
  revenueKrw: number;
};

const CREATE_SQL = [
  `CREATE TABLE IF NOT EXISTS bank_members (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    marketing_consent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS bank_sessions (
    token TEXT PRIMARY KEY,
    member_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS bank_keys (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    pack_id TEXT NOT NULL,
    member_email TEXT,
    order_id TEXT,
    kind TEXT NOT NULL DEFAULT 'free',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL,
    last_used_at TEXT,
    use_count INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS bank_orders (
    id TEXT PRIMARY KEY,
    order_no TEXT NOT NULL UNIQUE,
    member_id TEXT,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    pack_id TEXT NOT NULL,
    pack_title TEXT NOT NULL,
    amount_krw INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    memo TEXT,
    created_at TEXT NOT NULL,
    confirmed_at TEXT,
    key_code TEXT
  )`,
];

const CREATE_INDEX_SQL = [
  "CREATE INDEX IF NOT EXISTS bank_members_created_idx ON bank_members (created_at)",
  "CREATE INDEX IF NOT EXISTS bank_keys_member_idx ON bank_keys (member_email)",
  "CREATE INDEX IF NOT EXISTS bank_orders_status_idx ON bank_orders (status, created_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS bank_sessions_member_idx ON bank_sessions (member_id)",
];

let schemaReady: Promise<boolean> | null = null;

async function database(): Promise<D1Database> {
  const db = await resolveD1();
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of CREATE_SQL) await db.prepare(statement).run();
      for (const statement of CREATE_INDEX_SQL) await db.prepare(statement).run().catch(() => undefined);
      return true;
    })().catch(() => {
      schemaReady = null;
      return false;
    });
  }
  if (!(await schemaReady)) throw new Error("BANK_SCHEMA_UNAVAILABLE");
  return db;
}

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value);
}

function newId(): string {
  return randomToken(12);
}

function cleanText(value: unknown, max = 80): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

type MemberRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  marketing_consent: number;
  created_at: string;
};

function toMember(row: MemberRow): BankMember {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    marketingConsent: row.marketing_consent === 1,
    createdAt: row.created_at,
  };
}

export async function ensureBankSchema(): Promise<boolean> {
  try {
    await database();
    return true;
  } catch {
    return false;
  }
}

/* ── 회원 ─────────────────────────────────────────────────────────── */

export type CreateMemberResult =
  | { ok: true; member: BankMember }
  | { ok: false; error: "invalid_name" | "invalid_email" | "weak_password" | "email_taken" | "storage_failed" };

export async function createMember(input: {
  name: string;
  email: string;
  password: string;
  marketingConsent?: boolean;
}): Promise<CreateMemberResult> {
  const name = cleanText(input.name, 40);
  if (name.length < 1) return { ok: false, error: "invalid_name" };
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
  if (typeof input.password !== "string" || input.password.length < 8) return { ok: false, error: "weak_password" };

  try {
    const db = await database();
    const existing = await db.prepare("SELECT id FROM bank_members WHERE email = ?").bind(email).first();
    if (existing) return { ok: false, error: "email_taken" };

    const { from } = createDbClient(db);
    const row = {
      id: newId(),
      email,
      name,
      password_hash: await hashPassword(input.password),
      marketing_consent: input.marketingConsent === true ? 1 : 0,
      created_at: new Date().toISOString(),
    };
    const { error } = await from("bank_members").insert(row);
    if (error) throw error;
    return {
      ok: true,
      member: {
        id: row.id,
        email: row.email,
        name: row.name,
        marketingConsent: row.marketing_consent === 1,
        createdAt: row.created_at,
      },
    };
  } catch {
    return { ok: false, error: "storage_failed" };
  }
}

export async function authenticateMember(emailInput: unknown, password: unknown): Promise<BankMember | null> {
  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email) || typeof password !== "string" || !password) return null;
  try {
    const db = await database();
    const row = await db.prepare("SELECT * FROM bank_members WHERE email = ?").bind(email).first<MemberRow>();
    if (!row) return null;
    const valid = await verifyPassword(password, row.password_hash);
    return valid ? toMember(row) : null;
  } catch {
    return null;
  }
}

export async function findMemberById(id: string): Promise<BankMember | null> {
  try {
    const db = await database();
    const row = await db.prepare("SELECT * FROM bank_members WHERE id = ?").bind(id).first<MemberRow>();
    return row ? toMember(row) : null;
  } catch {
    return null;
  }
}

/** 회원 세션. 한 회원에게 하나만 유지한다(다른 기기 로그인 시 이전 세션 폐기). */
export async function createSession(memberId: string): Promise<string | null> {
  try {
    const db = await database();
    const token = randomToken(24);
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 24 * 60 * 60_000);
    await db.prepare("DELETE FROM bank_sessions WHERE member_id = ?").bind(memberId).run();
    await db
      .prepare("INSERT INTO bank_sessions (token, member_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
      .bind(token, memberId, now.toISOString(), expires.toISOString())
      .run();
    return token;
  } catch {
    return null;
  }
}

export async function findSessionMember(token: unknown): Promise<BankMember | null> {
  if (typeof token !== "string" || token.length < 16) return null;
  try {
    const db = await database();
    const row = await db
      .prepare("SELECT member_id, expires_at FROM bank_sessions WHERE token = ?")
      .bind(token)
      .first<{ member_id: string; expires_at: string }>();
    if (!row) return null;
    if (Date.parse(row.expires_at) < Date.now()) {
      await db.prepare("DELETE FROM bank_sessions WHERE token = ?").bind(token).run();
      return null;
    }
    return findMemberById(row.member_id);
  } catch {
    return null;
  }
}

export async function deleteSession(token: unknown): Promise<void> {
  if (typeof token !== "string") return;
  try {
    const db = await database();
    await db.prepare("DELETE FROM bank_sessions WHERE token = ?").bind(token).run();
  } catch {
    // 로그아웃 실패는 사용자에게 알리지 않는다(쿠키는 라우트가 지운다).
  }
}

/* ── Access Key ───────────────────────────────────────────────────── */

type KeyRow = {
  id: string;
  code: string;
  pack_id: string;
  member_email: string | null;
  order_id: string | null;
  kind: BankKeyRecord["kind"];
  status: BankKeyRecord["status"];
  created_at: string;
  last_used_at: string | null;
  use_count: number;
};

function toKey(row: KeyRow): BankKeyRecord {
  return {
    code: row.code,
    packId: row.pack_id,
    memberEmail: row.member_email,
    orderId: row.order_id,
    kind: row.kind,
    status: row.status,
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
    useCount: row.use_count,
  };
}

export async function issueKey(input: {
  packId: string;
  memberEmail?: string | null;
  orderId?: string | null;
  kind?: BankKeyRecord["kind"];
}): Promise<BankKeyRecord | null> {
  try {
    const db = await database();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateAccessKey();
      const row: KeyRow = {
        id: newId(),
        code,
        pack_id: input.packId,
        member_email: input.memberEmail ?? null,
        order_id: input.orderId ?? null,
        kind: input.kind ?? "free",
        status: "active",
        created_at: new Date().toISOString(),
        last_used_at: null,
        use_count: 0,
      };
      try {
        await db
          .prepare(
            "INSERT INTO bank_keys (id, code, pack_id, member_email, order_id, kind, status, created_at, use_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)",
          )
          .bind(row.id, row.code, row.pack_id, row.member_email, row.order_id, row.kind, row.status, row.created_at)
          .run();
        return toKey(row);
      } catch (error) {
        // 코드 충돌(UNIQUE)만 재시도한다.
        const message = error instanceof Error ? error.message : String(error);
        if (!/UNIQUE|constraint/i.test(message)) return null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export type KeyCheck =
  | { ok: true; key: BankKeyRecord }
  | { ok: false; reason: "invalid" | "revoked" | "storage" };

export async function checkAccessKey(input: unknown): Promise<KeyCheck> {
  const code = normalizeAccessKey(input);
  if (!code.startsWith("BIZ-") || code.length !== 16) return { ok: false, reason: "invalid" };
  try {
    const db = await database();
    const row = await db.prepare("SELECT * FROM bank_keys WHERE code = ?").bind(code).first<KeyRow>();
    if (!row) return { ok: false, reason: "invalid" };
    if (row.status !== "active") return { ok: false, reason: "revoked" };
    await db
      .prepare("UPDATE bank_keys SET last_used_at = ?, use_count = use_count + 1 WHERE id = ?")
      .bind(new Date().toISOString(), row.id)
      .run()
      .catch(() => undefined);
    return { ok: true, key: toKey({ ...row, use_count: row.use_count + 1 }) };
  } catch {
    return { ok: false, reason: "storage" };
  }
}

export async function listKeysByEmail(emailInput: string): Promise<BankKeyRecord[]> {
  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) return [];
  try {
    const db = await database();
    const result = await db
      .prepare("SELECT * FROM bank_keys WHERE member_email = ? ORDER BY created_at DESC LIMIT 50")
      .bind(email)
      .all<KeyRow>();
    return result.results.map(toKey);
  } catch {
    return [];
  }
}

export async function revokeKey(code: string): Promise<boolean> {
  try {
    const db = await database();
    const normalized = normalizeAccessKey(code);
    const result = await db.prepare("UPDATE bank_keys SET status = 'revoked' WHERE code = ?").bind(normalized).run();
    return (result.meta.changes ?? 0) > 0;
  } catch {
    return false;
  }
}

/* ── 주문 ─────────────────────────────────────────────────────────── */

type OrderRow = {
  id: string;
  order_no: string;
  member_id: string | null;
  email: string;
  name: string;
  phone: string;
  pack_id: string;
  pack_title: string;
  amount_krw: number;
  status: BankOrder["status"];
  memo: string | null;
  created_at: string;
  confirmed_at: string | null;
  key_code: string | null;
};

function toOrder(row: OrderRow): BankOrder {
  return {
    id: row.id,
    orderNo: row.order_no,
    memberId: row.member_id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    packId: row.pack_id,
    packTitle: row.pack_title,
    amountKrw: row.amount_krw,
    status: row.status,
    memo: row.memo ?? "",
    createdAt: row.created_at,
    confirmedAt: row.confirmed_at,
    keyCode: row.key_code,
  };
}

export type CreateOrderResult =
  | { ok: true; order: BankOrder }
  | { ok: false; error: "invalid_name" | "invalid_email" | "invalid_phone" | "invalid_pack" | "storage_failed" };

export async function createOrder(input: {
  name: string;
  email: string;
  phone: string;
  packId: string;
  packTitle: string;
  amountKrw: number;
  memo?: string;
  memberId?: string | null;
}): Promise<CreateOrderResult> {
  const name = cleanText(input.name, 40);
  if (!name) return { ok: false, error: "invalid_name" };
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };
  const phone = cleanText(input.phone, 20).replace(/[^0-9]/g, "");
  if (phone.length < 9 || phone.length > 11) return { ok: false, error: "invalid_phone" };
  if (!Number.isInteger(input.amountKrw) || input.amountKrw <= 0) return { ok: false, error: "invalid_pack" };

  try {
    const db = await database();
    const order: OrderRow = {
      id: newId(),
      order_no: newOrderNo(),
      member_id: input.memberId ?? null,
      email,
      name,
      phone,
      pack_id: input.packId,
      pack_title: input.packTitle,
      amount_krw: input.amountKrw,
      status: "pending",
      memo: cleanText(input.memo, 200) || null,
      created_at: new Date().toISOString(),
      confirmed_at: null,
      key_code: null,
    };
    await db
      .prepare(
        "INSERT INTO bank_orders (id, order_no, member_id, email, name, phone, pack_id, pack_title, amount_krw, status, memo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)",
      )
      .bind(
        order.id,
        order.order_no,
        order.member_id,
        order.email,
        order.name,
        order.phone,
        order.pack_id,
        order.pack_title,
        order.amount_krw,
        order.memo,
        order.created_at,
      )
      .run();
    return { ok: true, order: toOrder(order) };
  } catch {
    return { ok: false, error: "storage_failed" };
  }
}

export async function findOrderByNo(orderNo: string): Promise<BankOrder | null> {
  const value = cleanText(orderNo, 40).toUpperCase();
  if (!value) return null;
  try {
    const db = await database();
    const row = await db.prepare("SELECT * FROM bank_orders WHERE order_no = ?").bind(value).first<OrderRow>();
    return row ? toOrder(row) : null;
  } catch {
    return null;
  }
}

export async function findOrderById(id: string): Promise<BankOrder | null> {
  const value = cleanText(id, 40);
  if (!value) return null;
  try {
    const db = await database();
    const row = await db.prepare("SELECT * FROM bank_orders WHERE id = ?").bind(value).first<OrderRow>();
    return row ? toOrder(row) : null;
  } catch {
    return null;
  }
}

export async function listOrdersByEmail(emailInput: string): Promise<BankOrder[]> {
  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) return [];
  try {
    const db = await database();
    const result = await db
      .prepare("SELECT * FROM bank_orders WHERE email = ? ORDER BY created_at DESC LIMIT 50")
      .bind(email)
      .all<OrderRow>();
    return result.results.map(toOrder);
  } catch {
    return [];
  }
}

export async function listOrders(limit = 100): Promise<BankOrder[]> {
  try {
    const db = await database();
    const result = await db
      .prepare("SELECT * FROM bank_orders ORDER BY created_at DESC LIMIT ?")
      .bind(Math.min(Math.max(limit, 1), 300))
      .all<OrderRow>();
    return result.results.map(toOrder);
  } catch {
    return [];
  }
}

/**
 * 입금 확인 → 전용 Access Key 즉시 발급.
 * 이미 확인된 주문은 기존 키를 그대로 돌려준다(두 번 눌러도 키가 늘지 않는다).
 */
export async function confirmOrder(
  orderId: string,
): Promise<{ ok: true; order: BankOrder; key: BankKeyRecord } | { ok: false; error: "not_found" | "storage" }> {
  try {
    const db = await database();
    const row = await db.prepare("SELECT * FROM bank_orders WHERE id = ?").bind(orderId).first<OrderRow>();
    if (!row) return { ok: false, error: "not_found" };

    if (row.status === "confirmed" && row.key_code) {
      const existing = await db.prepare("SELECT * FROM bank_keys WHERE code = ?").bind(row.key_code).first<KeyRow>();
      if (existing) return { ok: true, order: toOrder(row), key: toKey(existing) };
    }

    const key = await issueKey({ packId: row.pack_id, memberEmail: row.email, orderId: row.id, kind: "paid" });
    if (!key) return { ok: false, error: "storage" };

    const confirmedAt = new Date().toISOString();
    await db
      .prepare("UPDATE bank_orders SET status = 'confirmed', confirmed_at = ?, key_code = ? WHERE id = ?")
      .bind(confirmedAt, key.code, row.id)
      .run();

    return { ok: true, order: toOrder({ ...row, status: "confirmed", confirmed_at: confirmedAt, key_code: key.code }), key };
  } catch {
    return { ok: false, error: "storage" };
  }
}

export async function cancelOrder(orderId: string): Promise<boolean> {
  try {
    const db = await database();
    const result = await db
      .prepare("UPDATE bank_orders SET status = 'canceled' WHERE id = ? AND status = 'pending'")
      .bind(orderId)
      .run();
    return (result.meta.changes ?? 0) > 0;
  } catch {
    return false;
  }
}

/* ── 통계 ─────────────────────────────────────────────────────────── */

export async function bankStats(): Promise<BankStats> {
  try {
    const db = await database();
    const row = await db
      .prepare(
        `SELECT
          (SELECT COUNT(*) FROM bank_members) AS members,
          (SELECT COUNT(*) FROM bank_orders) AS orders,
          (SELECT COUNT(*) FROM bank_orders WHERE status = 'pending') AS pending_orders,
          (SELECT COUNT(*) FROM bank_keys WHERE status = 'active') AS keys,
          (SELECT COALESCE(SUM(amount_krw), 0) FROM bank_orders WHERE status = 'confirmed') AS revenue
        `,
      )
      .first<{ members: number; orders: number; pending_orders: number; keys: number; revenue: number }>();
    return {
      members: row?.members ?? 0,
      orders: row?.orders ?? 0,
      pendingOrders: row?.pending_orders ?? 0,
      keys: row?.keys ?? 0,
      revenueKrw: row?.revenue ?? 0,
    };
  } catch {
    return { members: 0, orders: 0, pendingOrders: 0, keys: 0, revenueKrw: 0 };
  }
}
