import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(readFileSync(new URL("../.env", import.meta.url), "utf8")
  .split(/\r?\n/)
  .flatMap((line) => {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    return match ? [[match[1], match[2]]] : [];
  }));
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
assert.ok(url?.includes("gzmaxvukpgxkarenrdjy"), "Clean TEST URL required");
assert.ok(serviceKey, "Clean TEST service key required");
const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const valueFree = async (query) => { const { data, error } = await query; assert.ifError(error); return data ?? []; };
const ids = (rows, name = "id") => new Set(rows.map((row) => row[name]).filter(Boolean));
const count = (rows, predicate) => rows.reduce((total, row) => total + Number(predicate(row)), 0);
const tokenPattern = /(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?82[- .]?)?0?1[016789][- .]?[0-9]{3,4}[- .]?[0-9]{4}|\bBearer\s+|\bCookie\s*:|\b(?:access|refresh)[_ -]?token\b|\beyJ[A-Za-z0-9_-]{10,})/i;
const allowedActor = new Set(["ANONYMOUS", "MEMBER"]);
const allowedAuthority = new Set(["BROWSER", "SERVER", "DOMAIN"]);
const allowedAttribution = new Set(["MARKETING", "PARTNER", "REFERRAL", "CENTER", "ORGANIZATION"]);
const allowedLeadStatus = new Set(["new", "contacted", "qualified", "unqualified", "won", "lost"]);

const [definitions, sessions, events, touchpoints, links, customers, leads, activities, profiles] = await Promise.all([
  valueFree(service.from("data_event_definitions").select("event_name,version,owner_domain,consent_purpose,authority_class,allowed_metadata_keys,max_payload_bytes,active")),
  valueFree(service.from("data_analytics_sessions").select("id,anonymous_id,user_id,created_at,last_seen_at,expires_at,rate_window_started_at,rate_window_count")),
  valueFree(service.from("data_events").select("id,event_id,event_name,event_version,session_id,anonymous_id,user_id,actor_type,authority_class,occurred_at,received_at,route_path,locale,entity_type,entity_id,metadata")),
  valueFree(service.from("data_attribution_touchpoints").select("id,event_id,session_id,attribution_class,source,medium,campaign,content,partner_id,referral_id,center_id,organization_id,occurred_at")),
  valueFree(service.from("data_identity_links").select("id,anonymous_id,user_id,purpose,status")),
  valueFree(service.from("crm_customers").select("id,user_id")),
  valueFree(service.from("crm_leads").select("id,user_id,customer_id,qualification_status")),
  valueFree(service.from("sales_activities").select("id,user_id,customer_id,lead_id")),
  valueFree(service.from("profiles").select("id")),
]);
const definitionNames = ids(definitions, "event_name");
const sessionIds = ids(sessions);
const eventIds = ids(events, "event_id");
const customerIds = ids(customers);
const leadIds = ids(leads);
const profileIds = ids(profiles);
const sessionOrphans = count(events, (row) => !sessionIds.has(row.session_id)) + count(touchpoints, (row) => !sessionIds.has(row.session_id));
const eventOrphans = count(touchpoints, (row) => !eventIds.has(row.event_id));
const crmOrphans = count(leads, (row) => !customerIds.has(row.customer_id) || !profileIds.has(row.user_id))
  + count(customers, (row) => !profileIds.has(row.user_id))
  + count(activities, (row) => !profileIds.has(row.user_id) || (row.customer_id && !customerIds.has(row.customer_id)) || (row.lead_id && !leadIds.has(row.lead_id)));
const invalidEnums = count(events, (row) => !allowedActor.has(row.actor_type) || !allowedAuthority.has(row.authority_class))
  + count(touchpoints, (row) => !allowedAttribution.has(row.attribution_class))
  + count(leads, (row) => row.qualification_status && !allowedLeadStatus.has(row.qualification_status))
  + count(links, (row) => row.status !== "DISABLED");
const unexpectedNulls = count(definitions, (row) => !row.event_name || !row.owner_domain || !row.consent_purpose || !row.authority_class || !Array.isArray(row.allowed_metadata_keys) || !row.max_payload_bytes)
  + count(sessions, (row) => !row.id || !row.anonymous_id || !row.created_at || !row.last_seen_at || !row.expires_at || row.rate_window_count === null)
  + count(events, (row) => !row.id || !row.event_id || !row.event_name || !row.session_id || !row.anonymous_id || !row.occurred_at || !row.received_at || row.metadata === null)
  + count(touchpoints, (row) => !row.id || !row.event_id || !row.session_id || !row.attribution_class || !row.occurred_at);
const unknownEvents = count(events, (row) => !definitionNames.has(row.event_name));
const duplicateEventIds = events.length - ids(events, "event_id").size;
const oversized = count(events, (row) => new TextEncoder().encode(JSON.stringify(row.metadata)).byteLength > 4096)
  + count(events, (row) => (row.route_path?.length ?? 0) > 500)
  + count(touchpoints, (row) => [row.source, row.medium].some((value) => (value?.length ?? 0) > 120) || [row.campaign, row.content].some((value) => (value?.length ?? 0) > 160));
const malformedAttribution = count(touchpoints, (row) => {
  const scoped = [row.partner_id, row.referral_id, row.center_id, row.organization_id].filter(Boolean);
  if (row.attribution_class === "MARKETING") return scoped.length !== 0;
  const expected = { PARTNER: row.partner_id, REFERRAL: row.referral_id, CENTER: row.center_id, ORGANIZATION: row.organization_id }[row.attribution_class];
  return !expected || scoped.length !== 1;
});
const piiTokenResidue = count(events, (row) => tokenPattern.test(JSON.stringify({ route_path: row.route_path, metadata: row.metadata })))
  + count(touchpoints, (row) => tokenPattern.test(JSON.stringify(row)));
const duplicateSessions = sessions.length - ids(sessions).size;
const result = {
  target: "PASS",
  orphans: sessionOrphans + eventOrphans + crmOrphans,
  invalidEnums,
  unexpectedRequiredNulls: unexpectedNulls,
  unknownEvents,
  disallowedDuplicates: duplicateEventIds + duplicateSessions,
  oversized,
  malformedAttribution,
  invalidSessionRelations: sessionOrphans,
  brokenCrmRelations: crmOrphans,
  piiTokenResidue,
  identityLinks: links.length,
};
for (const [name, value] of Object.entries(result)) if (name !== "target") assert.equal(value, 0, `${name} must be 0`);
console.log(JSON.stringify(result));
