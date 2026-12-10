-- 온라인 세일즈맨 365 — 무료 가이드·상담 신청 DB (Cloudflare D1 `DB`)
-- 적용: wrangler d1 execute bizaito-traffic --file db/salesman365-leads.sql --remote
-- 앱은 첫 신청 때 같은 표를 스스로 만들지만(IF NOT EXISTS), 운영에서 미리 만들어 두면
-- 첫 신청이 스키마 생성 지연을 기다리지 않는다.
--
-- 개인정보 최소 수집: 이름·이메일·연락처·관심 업종·선택 동의만 남긴다. IP·지문은 저장하지 않는다.

CREATE TABLE IF NOT EXISTS salesman365_leads (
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
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS salesman365_leads_created_idx ON salesman365_leads (created_at);
CREATE INDEX IF NOT EXISTS salesman365_leads_email_idx ON salesman365_leads (email);
