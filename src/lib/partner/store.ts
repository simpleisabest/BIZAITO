import "server-only";

import { resolveD1, type D1Database } from "@/lib/d1/d1";

import type { PartnerApplicationInput, PartnerReferralRow } from "./domain";

/**
 * 파트너 프로그램 저장소 — Cloudflare D1(`DB` 바인딩).
 *
 * 왜 D1인가
 * - 이 사이트는 이미 Cloudflare Worker + D1로 돈다. 추가 비용 0원.
 * - 표는 처음 쓸 때 만든다(CREATE TABLE IF NOT EXISTS). `db/partner.sql`로 수동 적용도 가능하다.
 *
 * 원칙
 * - 신청서 저장에 실패하면 성공한 척하지 않는다. 라우트가 실패를 돌려주고 화면은 다시 시도하게 한다.
 * - 추천(판매) 기록은 **결제를 막지 않는다**. 기록 실패는 로그만 남기고 주문·다운로드는 그대로 진행한다.
 * - 개인정보는 신청·정산에 필요한 항목만 저장한다(이름·연락처·이메일·정산계좌·사업자 정보).
 *   IP·기기 지문은 남기지 않는다.
 */

export type PartnerApplicationRecord = PartnerApplicationInput & {
  id: string;
  createdAt: string;
};

const CREATE_SQL = [
  `CREATE TABLE IF NOT EXISTS store_partner_applications (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    account_bank TEXT NOT NULL,
    account_number TEXT NOT NULL,
    account_holder TEXT NOT NULL,
    ceo_name TEXT,
    business_number TEXT,
    mail_order_number TEXT,
    tax_email TEXT,
    consent_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS store_partner_applications_email_code_idx
     ON store_partner_applications (email, code)`,
  `CREATE TABLE IF NOT EXISTS store_partner_referrals (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL,
    order_no TEXT NOT NULL UNIQUE,
    product_slug TEXT,
    amount_krw INTEGER NOT NULL,
    reward_rate REAL NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    paid_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS store_partner_referrals_code_created_idx
     ON store_partner_referrals (code, created_at)`,
];

let schemaReady: Promise<boolean> | null = null;

async function database(): Promise<D1Database> {
  const db = await resolveD1();
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of CREATE_SQL) await db.prepare(statement).run();
      return true;
    })().catch(() => {
      schemaReady = null;
      return false;
    });
  }
  if (!(await schemaReady)) throw new Error("PARTNER_SCHEMA_UNAVAILABLE");
  return db;
}

/* ── 개발용 메모리 대체(운영에서는 쓰지 않는다) ─────────────────────── */

type MemoryState = {
  applications: PartnerApplicationRecord[];
  referrals: (PartnerReferralRow & { id: string; code: string })[];
};

type PartnerGlobal = typeof globalThis & { __bizaitoPartnerMemory?: MemoryState };

function memory(): MemoryState {
  const globalStore = globalThis as PartnerGlobal;
  if (!globalStore.__bizaitoPartnerMemory) {
    globalStore.__bizaitoPartnerMemory = { applications: [], referrals: [] };
  }
  return globalStore.__bizaitoPartnerMemory;
}

function allowMemoryFallback() {
  // 운영에서는 D1에만 쓴다. 로컬 검수에서 D1 바인딩이 없을 때만 PARTNER_STORE=memory로 연다.
  return process.env.NODE_ENV !== "production" || process.env.PARTNER_STORE === "memory";
}

function newId() {
  return globalThis.crypto.randomUUID();
}

export class PartnerCodeTakenError extends Error {
  constructor() {
    super("PARTNER_CODE_TAKEN");
    this.name = "PartnerCodeTakenError";
  }
}

export async function createPartnerApplication(input: PartnerApplicationInput): Promise<PartnerApplicationRecord> {
  const now = new Date().toISOString();
  const record: PartnerApplicationRecord = { ...input, createdAt: now, id: newId() };

  try {
    const db = await database();
    const existing = await db
      .prepare("SELECT id FROM store_partner_applications WHERE code = ?")
      .bind(record.code)
      .first<{ id: string }>();
    if (existing) throw new PartnerCodeTakenError();
    await db
      .prepare(
        `INSERT INTO store_partner_applications
          (id, kind, code, name, email, phone, account_bank, account_number, account_holder,
           ceo_name, business_number, mail_order_number, tax_email, consent_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        record.id,
        record.kind,
        record.code,
        record.name,
        record.email,
        record.phone,
        record.account.bank,
        record.account.number,
        record.account.holder,
        record.ceoName ?? null,
        record.businessNumber ?? null,
        record.mailOrderNumber ?? null,
        record.taxEmail ?? null,
        now,
        now,
      )
      .run();
    return record;
  } catch (error) {
    if (error instanceof PartnerCodeTakenError) throw error;
    if (!allowMemoryFallback()) throw error;
    const state = memory();
    if (state.applications.some((item) => item.code === record.code)) throw new PartnerCodeTakenError();
    state.applications.push(record);
    return record;
  }
}

/** 신청서 확인 — 이메일+코드가 모두 맞아야 한다(요약 조회의 본인 확인). */
export async function findPartnerApplication(email: string, code: string): Promise<PartnerApplicationRecord | null> {
  try {
    const db = await database();
    const row = await db
      .prepare(
        `SELECT id, kind, code, name, email, phone, account_bank, account_number, account_holder,
                ceo_name, business_number, mail_order_number, tax_email, created_at
           FROM store_partner_applications WHERE email = ? AND code = ? LIMIT 1`,
      )
      .bind(email, code)
      .first<Record<string, string | null>>();
    if (!row) return null;
    return {
      account: {
        bank: String(row.account_bank ?? ""),
        holder: String(row.account_holder ?? ""),
        number: String(row.account_number ?? ""),
      },
      businessNumber: row.business_number ?? undefined,
      ceoName: row.ceo_name ?? undefined,
      code: String(row.code ?? ""),
      consent: true,
      createdAt: String(row.created_at ?? ""),
      email: String(row.email ?? ""),
      id: String(row.id ?? ""),
      kind: row.kind === "seller" ? "seller" : "marketer",
      mailOrderNumber: row.mail_order_number ?? undefined,
      name: String(row.name ?? ""),
      phone: String(row.phone ?? ""),
      taxEmail: row.tax_email ?? undefined,
    };
  } catch {
    if (!allowMemoryFallback()) return null;
    const found = memory().applications.find((item) => item.email === email && item.code === code);
    return found ?? null;
  }
}

/**
 * 추천(판매) 기록. 결제·주문 흐름을 막지 않도록 실패를 삼킨다.
 * 같은 주문번호는 한 번만 기록한다.
 */
export async function recordPartnerReferral(input: {
  code: string;
  orderNo: string;
  productSlug: string | null;
  amountKrw: number;
  rewardRate: number;
}) {
  const now = new Date().toISOString();
  try {
    const db = await database();
    await db
      .prepare(
        `INSERT OR IGNORE INTO store_partner_referrals
          (id, code, order_no, product_slug, amount_krw, reward_rate, status, created_at, paid_at)
         VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?, NULL)`,
      )
      .bind(newId(), input.code, input.orderNo, input.productSlug, Math.round(input.amountKrw), input.rewardRate, now)
      .run();
    return true;
  } catch {
    if (!allowMemoryFallback()) return false;
    const state = memory();
    if (state.referrals.some((row) => row.orderNo === input.orderNo)) return true;
    state.referrals.push({
      amountKrw: Math.round(input.amountKrw),
      code: input.code,
      createdAt: now,
      id: newId(),
      orderNo: input.orderNo,
      paidAt: null,
      productSlug: input.productSlug,
      rewardRate: input.rewardRate,
      status: "PENDING",
    });
    return true;
  }
}

/** 결제 확인 시 정산 대상으로 표시한다. 이미 PAID면 그대로 둔다. */
export async function markPartnerReferralPaid(orderNo: string, paidAt: string) {
  try {
    const db = await database();
    await db
      .prepare(
        "UPDATE store_partner_referrals SET status = 'PAID', paid_at = ? WHERE (order_no = ? OR order_no LIKE ?) AND status = 'PENDING'",
      )
      .bind(paidAt, orderNo, `${orderNo}-%`)
      .run();
  } catch {
    if (!allowMemoryFallback()) return;
    for (const row of memory().referrals) {
      if ((row.orderNo === orderNo || row.orderNo.startsWith(`${orderNo}-`)) && row.status === "PENDING") {
        row.status = "PAID";
        row.paidAt = paidAt;
      }
    }
  }
}

/** 취소·환불이 확인되면 정산 대상에서 뺀다. */
export async function markPartnerReferralCancelled(orderNo: string) {
  try {
    const db = await database();
    await db
      .prepare("UPDATE store_partner_referrals SET status = 'CANCELLED' WHERE (order_no = ? OR order_no LIKE ?) AND status != 'CANCELLED'")
      .bind(orderNo, `${orderNo}-%`)
      .run();
  } catch {
    if (!allowMemoryFallback()) return;
    for (const row of memory().referrals) {
      if (row.orderNo === orderNo || row.orderNo.startsWith(`${orderNo}-`)) row.status = "CANCELLED";
    }
  }
}

/** 한 파트너 코드의 전체 추천 기록(최신 500건). 월 집계는 호출부에서 한다. */
export async function listPartnerReferrals(code: string, limit = 500): Promise<PartnerReferralRow[]> {
  try {
    const raw = await (await database())
      .prepare(
        `SELECT order_no, product_slug, amount_krw, reward_rate, status, paid_at, created_at
           FROM store_partner_referrals WHERE code = ? ORDER BY created_at DESC LIMIT ?`,
      )
      .bind(code, limit)
      .all<Record<string, unknown>>();
    return (raw.results ?? []).map((row) => ({
      amountKrw: Number(row.amount_krw ?? 0),
      createdAt: String(row.created_at ?? ""),
      orderNo: String(row.order_no ?? ""),
      paidAt: row.paid_at ? String(row.paid_at) : null,
      productSlug: row.product_slug ? String(row.product_slug) : null,
      rewardRate: Number(row.reward_rate ?? 0),
      status: row.status === "PAID" ? "PAID" : row.status === "CANCELLED" ? "CANCELLED" : "PENDING",
    }));
  } catch {
    if (!allowMemoryFallback()) return [];
    return memory()
      .referrals.filter((row) => row.code === code)
      .slice(0, limit)
      .map(({ amountKrw, createdAt, orderNo, paidAt, productSlug, rewardRate, status }) => ({
        amountKrw,
        createdAt,
        orderNo,
        paidAt,
        productSlug,
        rewardRate,
        status,
      }));
  }
}
