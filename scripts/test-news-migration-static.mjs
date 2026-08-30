import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const file = 'supabase/migrations/20260830120000_news_reporter_reward_audit_foundation.sql';
const sql = fs.readFileSync(file, 'utf8');
const lower = sql.toLowerCase();
const tables = ['reporters','news_articles','article_sources','article_reviews','article_translations','article_corrections','article_metrics','reporter_performance','reporter_reward_attributions','news_audit_events'];

test('migration is local and non-destructive', () => {
  assert.match(sql, /NOT APPLIED/);
  for (const token of ['drop table','truncate','delete from','reset','grant all']) assert.equal(lower.includes(token), false, token);
});
test('all required tables use RLS', () => tables.forEach(t => {
  assert.match(lower, new RegExp(`create table if not exists public\\.${t}`));
  assert.match(lower, new RegExp(`alter table public\\.${t} enable row level security`));
}));
test('publication and translation gates are explicit', () => {
  assert.match(lower, /content_status = 'published'/);
  assert.match(lower, /translation_status = 'published'/);
  assert.match(lower, /source_version = \(select source_version/);
});
test('reporter and financial writes are least privilege', () => {
  assert.match(lower, /news_reporter_insert/);
  assert.match(lower, /revoke insert, update, delete on public\.article_metrics,[\s\S]*public\.reporter_reward_attributions/);
  assert.match(lower, /calculated_reward_minor/);
  assert.match(lower, /approved_reward_minor/);
  assert.match(lower, /paid_reward_minor/);
});
test('audit is append-only for normal clients', () => {
  assert.match(lower, /revoke update, delete on public\.article_corrections, public\.news_audit_events/);
  assert.match(lower, /revoke all on table public\.reporters/);
});
test('sensitive authorization reuses server helper', () => assert.match(sql, /public\.has_admin_permission\('content\.moderate'\)/));
test('supported locales and workflow states are constrained', () => {
  for (const locale of ['ko','en','ja','zh-CN','es','de','fr','vi']) assert.match(sql, new RegExp(`'${locale}'`));
  for (const state of ['REPORTER_DRAFT','SOURCE_CHECK','FACT_CHECK','EDITOR_REVIEW','ORIGINAL_PUBLISHED','GLOBAL_PUBLISHED','CORRECTION_REQUIRED','ARCHIVED']) assert.match(sql, new RegExp(state));
});
