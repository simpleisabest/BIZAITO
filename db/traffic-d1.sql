-- BIZAITO — 접속 통계 (1차 트래킹) D1 스키마
--
-- 적용(원격):
--   wrangler d1 execute bizaito-traffic --remote --file db/traffic-d1.sql
-- 로컬:
--   wrangler d1 execute bizaito-traffic --local --file db/traffic-d1.sql
--
-- 설계
-- - traffic_daily_views    : (사이트, 날짜, 경로)별 페이지뷰 합계. 화면 이동 1회 = 1.
-- - traffic_daily_visitors : (사이트, 날짜, 방문자 해시)당 1행. 그날 처음 온 사람만 센다.
--   방문자 해시는 `날짜|사이트|브라우저 난수`의 SHA-256이라 다른 날과 이어 붙일 수 없다.
-- - 개인정보(IP·User-Agent·이메일·전화) 컬럼은 만들지 않는다. 개인정보를 담을 자리를 두지 않는 것이 원칙이다.
-- - 날짜(day)는 한국 시간(Asia/Seoul) 기준 `YYYY-MM-DD` 문자열이다.

CREATE TABLE IF NOT EXISTS traffic_daily_views (
  site TEXT NOT NULL,
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (site, day, path)
);

CREATE INDEX IF NOT EXISTS traffic_daily_views_day_idx ON traffic_daily_views (day);
CREATE INDEX IF NOT EXISTS traffic_daily_views_site_day_idx ON traffic_daily_views (site, day);

CREATE TABLE IF NOT EXISTS traffic_daily_visitors (
  site TEXT NOT NULL,
  day TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  first_path TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (site, day, visitor_hash)
);

CREATE INDEX IF NOT EXISTS traffic_daily_visitors_day_idx ON traffic_daily_visitors (day);
CREATE INDEX IF NOT EXISTS traffic_daily_visitors_site_day_idx ON traffic_daily_visitors (site, day);
