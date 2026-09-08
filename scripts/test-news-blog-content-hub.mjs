import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const sql = fs.readFileSync("supabase/proposals/20260902100000_expand_news_content_hub_blog_mvp.sql", "utf8");
const rollback = fs.readFileSync("supabase/proposals/20260902100000_expand_news_content_hub_blog_mvp.rollback.sql", "utf8");
const standard = fs.readFileSync("docs/project-reference/BIZAITO_NEWS_BLOG_CONTENT_HUB_STANDARD.md", "utf8");

test("one content core extends news_articles instead of creating a second blog engine", () => {
  assert.match(sql, /alter table public\.news_articles/);
  assert.doesNotMatch(sql, /create table (?:public\.)?blogs\b/i);
  assert.match(sql, /content_type in \('NEWS','BLOG','COLUMN','GUIDE','CASE_STUDY','INTERVIEW','REVIEW','INSIGHT'\)/);
});

test("NEWS reporter identity remains required while BLOG uses profile grants", () => {
  assert.match(sql, /content_type = 'NEWS' and reporter_id is not null/);
  assert.match(sql, /content_author_grants/);
  assert.match(sql, /profile_id = \(select auth\.uid\(\)\)/);
  assert.match(sql, /unique nulls not distinct/);
  assert.match(standard, /reporters\.verification_status = 'verified'/);
});

test("self publish and direct mutations fail closed", () => {
  assert.match(sql, /can_self_publish boolean not null default false check \(can_self_publish = false\)/);
  assert.match(sql, /revoke insert, update, delete/);
  assert.match(sql, /Direct table writes remain unavailable/);
  assert.doesNotMatch(sql, /grant (?:insert|update|delete)/i);
});

test("RLS, locked search path, audit and SEO foundations are explicit", () => {
  assert.match(sql, /enable row level security/g);
  assert.match(sql, /security definer set search_path = ''/);
  assert.match(sql, /content_author_grant_audit_events/);
  for (const field of ["seo_title", "meta_description", "canonical_url", "og_image_url"]) assert.match(sql, new RegExp(field));
});

test("content views never become Customer or Lead facts", () => {
  assert.match(standard, /Content view alone never creates a Lead, CRM Actor, Customer or Customer 365 fact/);
  assert.doesNotMatch(sql, /insert into public\.(crm_|customers|customer_)/i);
});

test("rollback is explicit and warns about the reporter constraint", () => {
  assert.match(rollback, /alter column reporter_id set not null/);
  assert.match(rollback, /drop table if exists public\.content_author_grants/);
  assert.match(standard, /proposal never means Remote Applied/i);
});

test("Global Category V1 has exactly 12 approved values including travel", () => {
  const taxonomy = fs.readFileSync("src/lib/news/content-hub-taxonomy.ts", "utf8");
  const codes = ["BUSINESS","AI","MARKETING","EDUCATION","REAL_ESTATE","AUTOMOTIVE","STARTUP","FINANCE","TRAVEL","LIFE","LOCAL","OTHER"];
  for (const code of codes) assert.match(sql, new RegExp(`'${code}'`));
  assert.equal((taxonomy.match(/\{ code:/g) ?? []).length, 12);
  assert.match(standard, /TRAVEL CATEGORY: INCLUDED/);
});

test("classification remains global, personal and tag based", () => {
  assert.match(sql, /global_category_code/);
  assert.match(sql, /create table public\.content_personal_categories/);
  assert.match(sql, /personal_category_id/);
  assert.match(standard, /GLOBAL CATEGORY → PERSONAL CATEGORY → TAGS/);
});

test("video is external allowlisted architecture without owned storage", () => {
  const taxonomy = fs.readFileSync("src/lib/news/content-hub-taxonomy.ts", "utf8");
  assert.match(sql, /external_video_provider/);
  assert.match(sql, /external_video_url/);
  assert.match(taxonomy, /YOUTUBE/);
  assert.match(taxonomy, /VIMEO/);
  assert.match(standard, /EXTERNAL STREAMING ONLY/);
  assert.doesNotMatch(sql, /storage\.buckets|create table .*video/i);
});
