import { createDbClient, resolveD1 } from "../d1/d1";

import { defaultRotation, defaultSlot, TOP_BANNER_SLOT, topBannerLabels } from "./defaults";
import { inputToBanner, localizeBanner, resolveBanner } from "./resolve";
import type {
  TopBannerInput,
  TopBannerLocale,
  TopBannerPayload,
  TopBannerSlot,
  TopBannerSponsorType,
} from "./types";

/**
 * 상단 배너 저장소 — Cloudflare D1(`DB`).
 *
 * 왜 D1인가
 * - 이미 커맨드 센터·접속 통계가 쓰는 바인딩이라 새 서비스·새 비용이 0원이다.
 * - 저장한 값이 없거나 D1이 연결되지 않은 환경(로컬 next dev)에서는 코드 기본값으로
 *   그대로 동작한다. 그래서 패밀리 사이트 상단이 비는 일이 없다.
 * - 표는 처음 쓸 때 만든다(`CREATE TABLE IF NOT EXISTS`). 배포 전 별도 마이그레이션을
 *   기다리지 않아도 되고, db/top-banner-d1.sql 로 수동 적용도 가능하다.
 */

type SlotRow = {
  slot: string;
  enabled: number | boolean;
  rotation_enabled: number | boolean;
  badge: string | null;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  href: string;
  bg_color: string;
  text_color: string;
  sponsor_type: string;
  starts_at: string | null;
  ends_at: string | null;
  updated_at: string | null;
  updated_by: string | null;
};

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS top_banner_slots (
  slot TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 1,
  rotation_enabled INTEGER NOT NULL DEFAULT 1,
  badge TEXT,
  title TEXT NOT NULL,
  subtitle TEXT,
  cta_label TEXT,
  href TEXT NOT NULL,
  bg_color TEXT NOT NULL DEFAULT '#101B3C',
  text_color TEXT NOT NULL DEFAULT '#FFFFFF',
  sponsor_type TEXT NOT NULL DEFAULT 'self',
  starts_at TEXT,
  ends_at TEXT,
  updated_at TEXT,
  updated_by TEXT
)`;

let schemaReady: Promise<boolean> | null = null;

async function client() {
  const db = await resolveD1();
  if (!schemaReady) {
    schemaReady = db
      .prepare(CREATE_SQL)
      .run()
      .then(() => true)
      .catch(() => false);
  }
  if (!(await schemaReady)) throw new Error("TOP_BANNER_SCHEMA");
  return createDbClient(db);
}

const truthy = (value: unknown): boolean => value === true || value === 1 || value === "1";

function rowToSlot(row: SlotRow): TopBannerSlot {
  return {
    slot: row.slot,
    enabled: truthy(row.enabled),
    rotationEnabled: truthy(row.rotation_enabled),
    banner: {
      id: "custom",
      active: true,
      badge: row.badge ?? "",
      title: row.title,
      subtitle: row.subtitle ?? "",
      ctaLabel: row.cta_label ?? "",
      href: row.href,
      bgColor: row.bg_color,
      textColor: row.text_color,
      sponsorType: (row.sponsor_type === "external" ? "external" : "self") as TopBannerSponsorType,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
    },
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

export async function readTopBannerSlot(): Promise<{
  slot: TopBannerSlot;
  source: "d1" | "default";
}> {
  try {
    const { from } = await client();
    const { data, error } = await from<SlotRow>("top_banner_slots")
      .select("*")
      .eq("slot", TOP_BANNER_SLOT)
      .maybeSingle();
    if (error || !data) return { slot: defaultSlot, source: "default" };
    return { slot: rowToSlot(data), source: "d1" };
  } catch {
    // D1 미연결(로컬)·일시 장애: 기본값으로 계속 서비스한다.
    return { slot: defaultSlot, source: "default" };
  }
}

export async function saveTopBannerSlot(
  input: TopBannerInput,
  actor: string | null,
): Promise<TopBannerSlot> {
  const updatedAt = new Date().toISOString();
  const { from } = await client();
  const row = {
    slot: TOP_BANNER_SLOT,
    enabled: input.enabled,
    rotation_enabled: input.rotationEnabled,
    badge: input.badge,
    title: input.title,
    subtitle: input.subtitle,
    cta_label: input.ctaLabel,
    href: input.href,
    bg_color: input.bgColor,
    text_color: input.textColor,
    sponsor_type: input.sponsorType,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    updated_at: updatedAt,
    updated_by: actor,
  };
  const { error } = await from("top_banner_slots").upsert(row, { onConflict: "slot" });
  if (error) throw error;
  return {
    slot: TOP_BANNER_SLOT,
    enabled: input.enabled,
    rotationEnabled: input.rotationEnabled,
    banner: inputToBanner(input),
    updatedAt,
    updatedBy: actor,
  };
}

/** 공개 API 응답. 지금 띄울 배너까지 계산해서 내려 준다. */
export async function getTopBannerPayload(
  options: { lang?: TopBannerLocale; now?: Date } = {},
): Promise<TopBannerPayload> {
  const now = options.now ?? new Date();
  const lang = options.lang ?? "ko";
  const { slot, source } = await readTopBannerSlot();
  const { active, rotationIndex } = resolveBanner(slot, defaultRotation, now, lang);
  return {
    ok: true,
    slotLabel: "TOP_BANNER",
    generatedAt: now.toISOString(),
    source,
    lang,
    active,
    rotation: defaultRotation.map((item) => localizeBanner(item, lang)),
    rotationIndex,
    labels: topBannerLabels[lang],
  };
}
