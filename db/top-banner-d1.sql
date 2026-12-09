-- BIZAITO — 전 사이트 통합 상단 배너(TOP BANNER) D1 스키마
--
-- 적용(원격):
--   wrangler d1 execute bizaito-traffic --remote --file db/top-banner-d1.sql
-- 로컬:
--   wrangler d1 execute bizaito-traffic --local --file db/top-banner-d1.sql
--
-- 설계
-- - 슬롯은 한 줄뿐이다(`slot = 'top'`). 커맨드 센터가 이 한 줄을 읽고 쓴다.
-- - 앱은 처음 쓸 때 같은 표를 스스로 만든다(CREATE TABLE IF NOT EXISTS).
--   그래서 이 파일을 미리 적용하지 않아도 되고, 수동 점검·복구용으로 둔다.
-- - 저장된 줄이 없거나 D1이 연결되지 않으면 코드 기본값(니오라 전용몰)으로 동작한다.
-- - 외부 유료 스폰서는 sponsor_type = 'external' 로 두고, 화면에서 AD 표기를 붙인다.

CREATE TABLE IF NOT EXISTS top_banner_slots (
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
  sponsor_type TEXT NOT NULL DEFAULT 'self' CHECK (sponsor_type in ('self', 'external')),
  starts_at TEXT,
  ends_at TEXT,
  updated_at TEXT,
  updated_by TEXT
);
