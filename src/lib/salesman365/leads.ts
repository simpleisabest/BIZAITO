/**
 * 온라인 세일즈맨 365 — 무료 가이드·상담 신청 DB 저장소.
 *
 * 왜 D1인가
 * - 커맨드 센터·접속 통계가 쓰는 Cloudflare D1(`DB`) 바인딩을 그대로 쓴다. 추가 비용 0원.
 * - 표는 처음 쓸 때 만든다(`CREATE TABLE IF NOT EXISTS`). db/salesman365-leads.sql로 수동 적용도 가능.
 * - 저장에 실패하면 성공한 척하지 않는다. 라우트가 실패를 돌려주고, 화면은 이메일·문자로
 *   보내는 길을 함께 안내한다(신청이 사라지는 것보다 낫다).
 *
 * 개인정보
 * - 이름·이메일·연락처·관심 업종만 저장한다. IP·브라우저 지문은 남기지 않는다.
 * - 광고성 정보 수신 동의는 선택이며, 동의한 경우에만 `marketing_consent = 1`로 남긴다.
 */
import { createDbClient, resolveD1 } from "@/lib/d1/d1";

export type Salesman365LeadInput = {
  name: string;
  email: string;
  phone?: string;
  industry?: string;
  buildPlan?: string;
  blogPlan?: string;
  shortsPlan?: string;
  estimateBuildKrw?: number;
  estimateMonthlyKrw?: number;
  locale?: string;
  memo?: string;
  marketingConsent?: boolean;
  referrer?: string;
  /** 어느 화면에서 들어온 신청인지 — `salesman365`, `seo-audit` … */
  source?: string;
  /** 무료 진단에서 받은 홈페이지 주소. */
  siteUrl?: string;
  /** 문의 종류 — 예: `무료 HTML·SEO 진단`. */
  inquiryType?: string;
  /** 진단 점수(0~100). 진단 신청이 아니면 비운다. */
  auditScore?: number;
  /**
   * 신청 화면이 함께 보내는 세부 항목(JSON). 2026-12-12 `/apply-1218` 사전 약정서가 처음 쓴다.
   * 업종·직함·희망 도메인처럼 표 컬럼으로 만들기엔 화면마다 다른 항목을 한 칸에 구조화해 둔다.
   * 키·값은 호출하는 라우트가 정리해서 넘긴다.
   */
  details?: Record<string, string>;
};

/**
 * 저장된 신청 한 건.
 * `details`만 입력(객체)과 다르게 저장된 JSON 문자열이다(표 컬럼 `details TEXT`).
 */
export type Salesman365Lead = Omit<Salesman365LeadInput, "details"> & {
  id: string;
  /** 저장된 세부 항목(JSON 문자열). 없으면 undefined. */
  details?: string;
  createdAt: string;
};

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS salesman365_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  industry TEXT,
  build_plan TEXT,
  blog_plan TEXT,
  shorts_plan TEXT,
  estimate_build_krw INTEGER,
  estimate_monthly_krw INTEGER,
  locale TEXT,
  memo TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  referrer TEXT,
  source TEXT,
  site_url TEXT,
  inquiry_type TEXT,
  audit_score INTEGER,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
)`;

/**
 * 2026-12-10: 무료 HTML·SEO 진단(/seo-audit)이 같은 표에 쌓이면서 컬럼 네 개가 늘었다.
 * 이미 만들어진 표에는 위 CREATE 문이 적용되지 않으므로, 없는 컬럼만 조용히 더한다.
 * (SQLite는 ADD COLUMN IF NOT EXISTS를 지원하지 않아 실패를 무시한다.)
 */
const ADD_COLUMN_SQL = [
  "ALTER TABLE salesman365_leads ADD COLUMN source TEXT",
  "ALTER TABLE salesman365_leads ADD COLUMN site_url TEXT",
  "ALTER TABLE salesman365_leads ADD COLUMN inquiry_type TEXT",
  "ALTER TABLE salesman365_leads ADD COLUMN audit_score INTEGER",
  "ALTER TABLE salesman365_leads ADD COLUMN details TEXT",
] as const;

const CREATE_INDEX_SQL = [
  "CREATE INDEX IF NOT EXISTS salesman365_leads_created_idx ON salesman365_leads (created_at)",
  "CREATE INDEX IF NOT EXISTS salesman365_leads_email_idx ON salesman365_leads (email)",
];

let schemaReady: Promise<boolean> | null = null;

async function client() {
  const db = await resolveD1();
  if (!schemaReady) {
    schemaReady = (async () => {
      await db.prepare(CREATE_SQL).run();
      for (const statement of ADD_COLUMN_SQL) {
        await db.prepare(statement).run().catch(() => undefined);
      }
      for (const statement of CREATE_INDEX_SQL) {
        await db.prepare(statement).run().catch(() => undefined);
      }
      return true;
    })().catch(() => false);
  }
  if (!(await schemaReady)) throw new Error("SALESMAN365_LEAD_SCHEMA");
  return createDbClient(db);
}

/** 표를 미리 준비한다(통계 API가 첫 호출에서 스키마를 기다리지 않도록). */
export async function ensureSalesman365LeadTable(): Promise<boolean> {
  try {
    await client();
    return true;
  } catch {
    return false;
  }
}

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value);
}

function cleanText(value: unknown, max = 120): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return undefined;
  return trimmed.slice(0, max);
}

function cleanAmount(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return undefined;
  return Math.min(Math.round(value), 1_000_000_000);
}

function cleanScore(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return undefined;
  return Math.min(Math.round(value), 100);
}

function newId(): string {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type SaveLeadResult =
  | { ok: true; lead: Salesman365Lead }
  | { ok: false; error: "invalid_name" | "invalid_email" | "storage_failed" };

export async function saveSalesman365Lead(input: Salesman365LeadInput): Promise<SaveLeadResult> {
  const name = cleanText(input.name, 60);
  if (!name) return { ok: false, error: "invalid_name" };
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };

  const lead: Salesman365Lead = {
    id: newId(),
    name,
    email,
    phone: cleanText(input.phone, 30),
    industry: cleanText(input.industry, 40),
    buildPlan: cleanText(input.buildPlan, 60),
    blogPlan: cleanText(input.blogPlan, 60),
    shortsPlan: cleanText(input.shortsPlan, 60),
    estimateBuildKrw: cleanAmount(input.estimateBuildKrw),
    estimateMonthlyKrw: cleanAmount(input.estimateMonthlyKrw),
    locale: cleanText(input.locale, 20),
    memo: cleanText(input.memo, 400),
    marketingConsent: input.marketingConsent === true,
    referrer: cleanText(input.referrer, 300),
    source: cleanText(input.source, 40),
    siteUrl: cleanText(input.siteUrl, 300),
    inquiryType: cleanText(input.inquiryType, 60),
    auditScore: cleanScore(input.auditScore),
    details: input.details ? JSON.stringify(input.details).slice(0, 4000) : undefined,
    createdAt: new Date().toISOString(),
  };

  const baseRow = {
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone ?? null,
    industry: lead.industry ?? null,
    build_plan: lead.buildPlan ?? null,
    blog_plan: lead.blogPlan ?? null,
    shorts_plan: lead.shortsPlan ?? null,
    estimate_build_krw: lead.estimateBuildKrw ?? null,
    estimate_monthly_krw: lead.estimateMonthlyKrw ?? null,
    locale: lead.locale ?? null,
    memo: lead.memo ?? null,
    marketing_consent: lead.marketingConsent ? 1 : 0,
    referrer: lead.referrer ?? null,
    created_at: lead.createdAt,
  };

  try {
    const { from } = await client();
    const { error } = await from("salesman365_leads").insert({
      ...baseRow,
      source: lead.source ?? null,
      site_url: lead.siteUrl ?? null,
      inquiry_type: lead.inquiryType ?? null,
      audit_score: lead.auditScore ?? null,
      details: lead.details ?? null,
    });
    if (!error) return { ok: true, lead };

    // 옛 표에 컬럼이 없어 실패하면, 신청 자체를 잃지 않도록 기본 컬럼만으로 다시 넣는다.
    // 진단 정보는 memo에 한 줄로 접어 둔다(관리 화면에서 그대로 읽힌다).
    const folded = [
      lead.source ? `[유입] ${lead.source}` : "",
      lead.siteUrl ? `[진단 주소] ${lead.siteUrl}` : "",
      lead.inquiryType ? `[문의] ${lead.inquiryType}` : "",
      typeof lead.auditScore === "number" ? `[진단 점수] ${lead.auditScore}점` : "",
      lead.memo ?? "",
    ]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 400);
    const retry = await from("salesman365_leads").insert({ ...baseRow, memo: folded || null });
    if (retry.error) return { ok: false, error: "storage_failed" };
    return { ok: true, lead };
  } catch {
    return { ok: false, error: "storage_failed" };
  }
}

export async function listSalesman365Leads(limit = 200): Promise<Salesman365Lead[]> {
  try {
    const { from } = await client();
    const { data, error } = await from("salesman365_leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    const rows = (Array.isArray(data) ? data : [data]) as Record<string, unknown>[];
    return rows.map((row) => ({
      id: String(row.id ?? ""),
      name: String(row.name ?? ""),
      email: String(row.email ?? ""),
      phone: (row.phone as string | null) ?? undefined,
      industry: (row.industry as string | null) ?? undefined,
      buildPlan: (row.build_plan as string | null) ?? undefined,
      blogPlan: (row.blog_plan as string | null) ?? undefined,
      shortsPlan: (row.shorts_plan as string | null) ?? undefined,
      estimateBuildKrw: (row.estimate_build_krw as number | null) ?? undefined,
      estimateMonthlyKrw: (row.estimate_monthly_krw as number | null) ?? undefined,
      locale: (row.locale as string | null) ?? undefined,
      memo: (row.memo as string | null) ?? undefined,
      marketingConsent: Number(row.marketing_consent ?? 0) === 1,
      referrer: (row.referrer as string | null) ?? undefined,
      source: (row.source as string | null) ?? undefined,
      siteUrl: (row.site_url as string | null) ?? undefined,
      inquiryType: (row.inquiry_type as string | null) ?? undefined,
      auditScore: (row.audit_score as number | null) ?? undefined,
      details: (row.details as string | null) ?? undefined,
      createdAt: String(row.created_at ?? ""),
    }));
  } catch {
    return [];
  }
}
