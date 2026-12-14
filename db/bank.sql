-- 비밀 프롬프트 뱅크 — Cloudflare D1 스키마
--
-- 앱은 첫 요청에서 같은 표를 자동으로 만든다(CREATE TABLE IF NOT EXISTS).
-- 이 파일은 수동 적용·점검용이다.
--   wrangler d1 execute bizaito-traffic --file db/bank.sql --remote
--
-- 개인정보: 이름·이메일·비밀번호 해시(PBKDF2)·광고 동의·입금 확인용 연락처만 저장한다.
-- IP·기기 지문은 저장하지 않는다.

CREATE TABLE IF NOT EXISTS bank_members (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bank_sessions (
  token TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS bank_sessions_member_idx ON bank_sessions (member_id);

CREATE TABLE IF NOT EXISTS bank_keys (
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
);

CREATE INDEX IF NOT EXISTS bank_keys_member_idx ON bank_keys (member_email);

CREATE TABLE IF NOT EXISTS bank_orders (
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
);

CREATE INDEX IF NOT EXISTS bank_orders_status_idx ON bank_orders (status, created_at);
