import assert from "node:assert/strict";
import test from "node:test";

import { adminTrafficSites, isKnownTrafficHost } from "../src/config/admin/traffic-sites.ts";
import {
  hashTrafficVisitor,
  isTrafficDayKey,
  isTrafficVisitorId,
  normalizeTrafficHost,
  normalizeTrafficPath,
  summarizeTraffic,
  sumTraffic,
  trafficDayKey,
  trafficDayKeys,
} from "../src/lib/traffic/stats.ts";
import { readTrafficOverview, recordTraffic, unavailableTrafficOverview } from "../src/lib/traffic/store.ts";

/* ── 가짜 D1: 테스트에 쓰는 표 두 개만 흉내 낸다 ─────────────────────── */

function createFakeD1() {
  const views = new Map(); // key -> { site, day, path, views }
  const visitors = new Map(); // key -> { site, day, visitor_hash }

  const statement = (sql, params) => {
    const normalized = sql.replace(/\s+/g, " ").trim();
    return {
      sql: normalized,
      params,
      bind: (...next) => statement(normalized, next),
      async run() {
        if (normalized.startsWith("INSERT INTO traffic_daily_views")) {
          const [site, day, path] = params;
          const key = `${site}|${day}|${path}`;
          const existing = views.get(key);
          views.set(key, { site, day, path, views: (existing?.views ?? 0) + 1 });
          return { success: true, meta: { changes: 1 } };
        }
        if (normalized.startsWith("INSERT OR IGNORE INTO traffic_daily_visitors")) {
          const [site, day, visitorHash] = params;
          const key = `${site}|${day}|${visitorHash}`;
          if (!visitors.has(key)) visitors.set(key, { site, day, visitor_hash: visitorHash });
          return { success: true, meta: { changes: 1 } };
        }
        throw new Error(`가짜 D1이 모르는 쓰기: ${normalized}`);
      },
      async all() {
        if (normalized.includes("FROM traffic_daily_views")) {
          const grouped = new Map();
          for (const row of views.values()) {
            const key = `${row.site}|${row.day}`;
            grouped.set(key, (grouped.get(key) ?? 0) + row.views);
          }
          return {
            success: true,
            meta: {},
            results: [...grouped.entries()].map(([key, total]) => {
              const [site, day] = key.split("|");
              return { site, day, views: total };
            }),
          };
        }
        if (normalized.includes("FROM traffic_daily_visitors")) {
          const grouped = new Map();
          for (const row of visitors.values()) {
            const key = `${row.site}|${row.day}`;
            grouped.set(key, (grouped.get(key) ?? 0) + 1);
          }
          return {
            success: true,
            meta: {},
            results: [...grouped.entries()].map(([key, total]) => {
              const [site, day] = key.split("|");
              return { site, day, visitors: total };
            }),
          };
        }
        throw new Error(`가짜 D1이 모르는 읽기: ${normalized}`);
      },
      async first() {
        const result = await this.all();
        return result.results[0] ?? null;
      },
    };
  };

  return {
    prepare: (sql) => statement(sql, []),
    async batch(statements) {
      const results = [];
      for (const item of statements) results.push(await item.run());
      return results;
    },
    async exec() {
      return { count: 0 };
    },
  };
}

const DAY = new Date("2026-12-08T03:00:00.000Z"); // 한국 시간 2026-12-08 12:00

test("하루의 경계는 한국 시간이다", () => {
  assert.equal(trafficDayKey(new Date("2026-12-08T14:59:59.000Z")), "2026-12-08");
  assert.equal(trafficDayKey(new Date("2026-12-08T15:00:00.000Z")), "2026-12-09");
  assert.deepEqual(trafficDayKeys(DAY, 7), [
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
    "2026-12-05",
    "2026-12-06",
    "2026-12-07",
    "2026-12-08",
  ]);
  assert.equal(isTrafficDayKey("2026-12-08"), true);
  assert.equal(isTrafficDayKey("2026-13-01"), false);
  assert.equal(isTrafficDayKey("2026-12-8"), false);
});

test("호스트·경로·방문자 ID는 필요한 형태만 통과한다", () => {
  assert.equal(normalizeTrafficHost("WWW.BIZAITO.COM"), "bizaito.com");
  assert.equal(normalizeTrafficHost("www.dbtalk.biz:443"), "dbtalk.biz");
  assert.equal(normalizeTrafficHost("not a host"), null);
  assert.equal(normalizeTrafficHost(""), null);

  assert.equal(normalizeTrafficPath("/store?utm=1#top"), "/store");
  assert.equal(normalizeTrafficPath(""), "/");
  assert.equal(normalizeTrafficPath("/a//b"), null);
  assert.equal(normalizeTrafficPath("/a\\b"), null);
  assert.equal(normalizeTrafficPath("store"), null);
  assert.equal(normalizeTrafficPath(`/${"가".repeat(400)}`).length, 200);

  assert.equal(isTrafficVisitorId("abcdefgh"), true);
  assert.equal(isTrafficVisitorId("short"), false);
  assert.equal(isTrafficVisitorId("has space inside"), false);
});

test("우리 사이트 호스트만 집계 대상이다", () => {
  assert.equal(isKnownTrafficHost("www.bizaito.com"), true);
  assert.equal(isKnownTrafficHost("neora.bizaito.com"), true);
  assert.equal(isKnownTrafficHost("play.bizaito.com"), true);
  assert.equal(isKnownTrafficHost("dbtalk.biz"), true);
  assert.equal(isKnownTrafficHost("evil.example.com"), false);
  assert.equal(isKnownTrafficHost("bizaito.com.evil.example"), false);
  assert.ok(adminTrafficSites.some((site) => site.host === "neora.bizaito.com"));
  assert.equal(
    adminTrafficSites.filter((site) => site.host === "bizaito.com").length,
    1,
    "같은 호스트가 두 번 들어가면 숫자가 두 줄로 갈라진다",
  );
});

test("일별 행을 오늘·7일·누적으로 접는다", () => {
  const summaries = summarizeTraffic(
    [
      { site: "bizaito.com", day: "2026-12-08", views: 12 },
      { site: "bizaito.com", day: "2026-12-07", views: 30 },
      { site: "bizaito.com", day: "2026-11-01", views: 5 },
      { site: "dbtalk.biz", day: "2026-12-08", views: 3 },
      { site: "bizaito.com", day: "2026-12-08", views: 0 },
    ],
    [
      { site: "bizaito.com", day: "2026-12-08", visitors: 4 },
      { site: "bizaito.com", day: "2026-12-07", visitors: 9 },
      { site: "bizaito.com", day: "2026-11-01", visitors: 2 },
    ],
    DAY,
  );

  const bizaito = summaries.find((summary) => summary.site === "bizaito.com");
  assert.ok(bizaito);
  assert.deepEqual(bizaito.today, { views: 12, visitors: 4 });
  assert.deepEqual(bizaito.week, { views: 42, visitors: 13 });
  assert.deepEqual(bizaito.total, { views: 47, visitors: 15 });
  assert.equal(bizaito.firstDay, "2026-11-01");
  assert.equal(bizaito.lastDay, "2026-12-08");

  const totals = sumTraffic(summaries);
  assert.deepEqual(totals.total, { views: 50, visitors: 15 });
});

test("방문자 해시는 날짜가 바뀌면 다른 값이 된다", async () => {
  const monday = await hashTrafficVisitor("visitor-0001", "2026-12-07", "bizaito.com");
  const tuesday = await hashTrafficVisitor("visitor-0001", "2026-12-08", "bizaito.com");
  const sameAgain = await hashTrafficVisitor("visitor-0001", "2026-12-08", "bizaito.com");
  assert.notEqual(monday, tuesday);
  assert.equal(tuesday, sameAgain);
  assert.match(tuesday, /^[0-9a-f]{64}$/);
});

test("기록은 D1에 남고, 같은 날 같은 사람은 방문자로 한 번만 센다", async () => {
  const db = createFakeD1();

  const first = await recordTraffic({ host: "www.bizaito.com", path: "/store?a=1", visitorId: "visitor-0001", at: DAY }, { db });
  const second = await recordTraffic({ host: "bizaito.com", path: "/store", visitorId: "visitor-0001", at: DAY }, { db });
  const third = await recordTraffic({ host: "bizaito.com", path: "/news", visitorId: "visitor-0002", at: DAY }, { db });
  assert.deepEqual(first, { ok: true, persisted: true, reason: "recorded" });
  assert.equal(second.persisted, true);
  assert.equal(third.persisted, true);

  const overview = await readTrafficOverview({ db, now: DAY });
  assert.equal(overview.available, true);
  assert.equal(overview.reason, "ok");
  assert.equal(overview.trackingSince, "2026-12-08");
  assert.deepEqual(overview.totals.today, { views: 3, visitors: 2 });

  const bizaito = overview.sites.find((site) => site.host === "bizaito.com");
  assert.ok(bizaito);
  assert.equal(bizaito.connected, true);
  assert.deepEqual(bizaito.today, { views: 3, visitors: 2 });

  const untouched = overview.sites.find((site) => site.host === "neostools.com");
  assert.ok(untouched);
  assert.equal(untouched.connected, false);
  assert.deepEqual(untouched.today, { views: 0, visitors: 0 });
});

test("등록되지 않은 호스트는 기록을 거부한다", async () => {
  const db = createFakeD1();
  const rejected = await recordTraffic({ host: "evil.example.com", path: "/", visitorId: "visitor-0001", at: DAY }, { db });
  assert.deepEqual(rejected, { ok: false, persisted: false, reason: "invalid" });
  const badPath = await recordTraffic({ host: "bizaito.com", path: "https://evil.example.com", visitorId: "visitor-0001", at: DAY }, { db });
  assert.equal(badPath.persisted, false);
});

test("저장소가 없는 환경은 숫자를 만들지 않고 연동 대기로 돌려준다", async () => {
  const overview = await readTrafficOverview({ now: DAY });
  assert.equal(overview.available, false);
  assert.equal(overview.reason, "not-configured");
  assert.equal(overview.trackingSince, null);
  assert.deepEqual(overview.totals.total, { views: 0, visitors: 0 });
  assert.ok(overview.sites.length > 0);
  assert.ok(overview.sites.every((site) => !site.connected));

  const placeholder = unavailableTrafficOverview("query-failed", "2026-12-08T03:00:00.000Z");
  assert.equal(placeholder.reason, "query-failed");
  assert.equal(placeholder.generatedAt, "2026-12-08T03:00:00.000Z");
});
