import assert from "node:assert/strict";
import test from "node:test";

import {
  neoraVisitWindows,
  normalizeNeoraPartnersApi,
  readNeoraPartners,
  unavailableNeoraPartnersOverview,
} from "../src/lib/neora/partners.ts";

/* ── 가짜 D1: partners · partner_visits 두 표만 흉내 낸다 ─────────────── */

function createFakeNeoraD1({ partners = [], visits = [], fail = false } = {}) {
  return {
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, " ").trim();
      let params = [];
      const build = () => ({
        sql: normalized,
        bind: (...next) => {
          params = next;
          return build();
        },
        async all() {
          if (fail) throw new Error("D1 오류");
          if (normalized.includes("FROM partners")) {
            return { success: true, meta: {}, results: partners };
          }
          if (normalized.includes("FROM partner_visits")) {
            const [todayStart, weekStart] = params;
            const grouped = new Map();
            for (const visit of visits) {
              const row = grouped.get(visit.partner_id) ?? {
                partner_id: visit.partner_id,
                today_views: 0,
                week_views: 0,
                total_views: 0,
                today_sessions: new Set(),
                week_sessions: new Set(),
                total_sessions: new Set(),
                last_at: null,
              };
              row.total_views += 1;
              row.total_sessions.add(visit.session_id);
              if (visit.created_at >= weekStart) {
                row.week_views += 1;
                row.week_sessions.add(visit.session_id);
              }
              if (visit.created_at >= todayStart) {
                row.today_views += 1;
                row.today_sessions.add(visit.session_id);
              }
              if (!row.last_at || visit.created_at > row.last_at) row.last_at = visit.created_at;
              grouped.set(visit.partner_id, row);
            }
            return {
              success: true,
              meta: {},
              results: [...grouped.values()].map((row) => ({
                partner_id: row.partner_id,
                today_views: row.today_views,
                week_views: row.week_views,
                total_views: row.total_views,
                today_sessions: row.today_sessions.size,
                week_sessions: row.week_sessions.size,
                total_sessions: row.total_sessions.size,
                last_at: row.last_at,
              })),
            };
          }
          throw new Error(`가짜 D1이 모르는 읽기: ${normalized}`);
        },
        async first() {
          const result = await this.all();
          return result.results[0] ?? null;
        },
      });
      return build();
    },
    async batch() {
      return [];
    },
    async exec() {
      return { count: 0 };
    },
  };
}

const NOW = new Date("2026-12-08T03:00:00.000Z"); // KST 2026-12-08 12:00

test("방문 집계 구간은 KST 자정 기준이다", () => {
  const windows = neoraVisitWindows(NOW);
  assert.equal(windows.todayKey, "2026-12-08");
  assert.equal(windows.todayStart, "2026-12-07T15:00:00.000Z");
  assert.equal(windows.weekStart, "2026-12-01T15:00:00.000Z");
});

test("사업자 명단과 접속 통계를 D1에서 읽어 합친다", async () => {
  const db = createFakeNeoraD1({
    partners: [
      { id: "neora01", display_name: "김사업", phone: "010-1111-2222", email: "a@example.com", referral_id: "REF01", created_at: "2026-12-01T00:00:00.000Z", last_login_at: "2026-12-07T00:00:00.000Z" },
      { id: "neora02", display_name: "", phone: "", email: "", referral_id: "", created_at: "2026-12-02T00:00:00.000Z", last_login_at: "" },
    ],
    visits: [
      { partner_id: "neora01", session_id: "s1", created_at: "2026-12-08T01:00:00.000Z" },
      { partner_id: "neora01", session_id: "s1", created_at: "2026-12-08T02:00:00.000Z" },
      { partner_id: "neora01", session_id: "s2", created_at: "2026-12-08T02:30:00.000Z" },
      { partner_id: "neora01", session_id: "s3", created_at: "2026-12-03T00:00:00.000Z" },
    ],
  });

  const overview = await readNeoraPartners({ db, now: NOW });
  assert.equal(overview.available, true);
  assert.equal(overview.source, "d1");
  assert.equal(overview.partners.length, 2);

  const first = overview.partners.find((partner) => partner.id === "neora01");
  assert.ok(first);
  assert.equal(first.name, "김사업");
  assert.equal(first.domain, "neora01.bizaito.com");
  assert.equal(first.domainUrl, "https://neora01.bizaito.com");
  assert.deepEqual(first.today, { views: 3, sessions: 2 });
  assert.deepEqual(first.week, { views: 4, sessions: 3 });
  assert.deepEqual(first.total, { views: 4, sessions: 3 });

  const second = overview.partners.find((partner) => partner.id === "neora02");
  assert.ok(second);
  assert.deepEqual(second.today, { views: 0, sessions: 0 });
  assert.equal(second.lastVisitAt, null);

  assert.equal(overview.totals.partners, 2);
  assert.deepEqual(overview.totals.today, { views: 3, sessions: 2 });
});

test("바인딩이 없으면 연동 대기로 돌려준다(숫자를 만들지 않는다)", async () => {
  const overview = await readNeoraPartners({ now: NOW });
  assert.equal(overview.available, false);
  assert.equal(overview.reason, "not-configured");
  assert.deepEqual(overview.partners, []);
  assert.equal(overview.totals.partners, 0);
});

test("D1 조회가 실패해도 빈 명단과 실패 이유만 돌려준다", async () => {
  const db = createFakeNeoraD1({ fail: true });
  const overview = await readNeoraPartners({ db, now: NOW });
  assert.equal(overview.available, false);
  assert.equal(overview.reason, "query-failed");
  assert.deepEqual(overview.partners, []);
});

test("보호된 관리 API 응답도 같은 모양으로 받는다", async () => {
  const overview = await readNeoraPartners({
    now: NOW,
    apiUrl: "https://neora.bizaito.com/api/admin/partners",
    apiSecret: "test-secret",
    fetchImpl: async (url, init) => {
      assert.equal(url, "https://neora.bizaito.com/api/admin/partners");
      assert.equal(init?.headers?.authorization, "Bearer test-secret");
      return new Response(
        JSON.stringify({
          ok: true,
          partners: [
            {
              id: "neora09",
              name: "이사업",
              phone: "010-9999-8888",
              email: "b@example.com",
              referralId: "REF09",
              visits: { today: { views: 5, sessions: 3 }, week: { views: 20, sessions: 11 }, total: { views: 90, sessions: 40 } },
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    },
  });

  assert.equal(overview.available, true);
  assert.equal(overview.source, "api");
  assert.equal(overview.partners[0].id, "neora09");
  assert.equal(overview.partners[0].domain, "neora09.bizaito.com");
  assert.deepEqual(overview.partners[0].total, { views: 90, sessions: 40 });
  assert.deepEqual(overview.totals.total, { views: 90, sessions: 40 });
});

test("관리 API가 실패하면 연동 대기로 표시한다", async () => {
  const overview = await readNeoraPartners({
    now: NOW,
    apiUrl: "https://neora.bizaito.com/api/admin/partners",
    apiSecret: "test-secret",
    fetchImpl: async () => new Response("nope", { status: 403 }),
  });
  assert.equal(overview.available, false);
  assert.equal(overview.reason, "api-failed");
});

test("API 응답 모양이 다르면 null 로 돌려준다", () => {
  assert.equal(normalizeNeoraPartnersApi(null, "2026-12-08T00:00:00.000Z"), null);
  assert.equal(normalizeNeoraPartnersApi({ ok: false, partners: [] }, "2026-12-08T00:00:00.000Z"), null);
  assert.equal(normalizeNeoraPartnersApi({ ok: true, partners: "nope" }, "2026-12-08T00:00:00.000Z"), null);
  const empty = unavailableNeoraPartnersOverview("not-configured", "2026-12-08T00:00:00.000Z");
  assert.equal(empty.source, "none");
  assert.equal(empty.generatedAt, "2026-12-08T00:00:00.000Z");
});
