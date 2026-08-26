# BIZAITO STABLE CHECKPOINT — BEFORE NAVER AUTH

기록일: 2026-08-26 (Asia/Seoul)

## 복구 기준

- Branch: `master`
- Checkpoint commit: `c16e49ed86a43e6296cf743a5a11344d9df0cf75`
- Tag: `checkpoint-before-naver-auth`
- Commit message: `checkpoint: stable before naver auth`
- Remote push/Production 배포: 없음

## 보호 범위

- Source/UI/Auth/Profile/Share/Referral/Settings/Mobile 변경분과 migration 20개를 commit에 포함했다.
- `.env`, `.env.local`, `.codex/checkpoints`, `node_modules`, `.next`, 로그·캐시는 Git에서 제외했다.
- `.env.example`에는 변수명과 빈 placeholder만 있으며 실제 Secret은 없다.
- 환경변수 원문, OAuth credential, token은 문서·commit·백업에 저장하지 않았다.

## Local DB 백업

- 파일: `.codex/checkpoints/before-naver-auth/public-schema-data.sql`
- 범위: Local Postgres `public` schema 및 개발 데이터
- 제외: `public.calendar_connections` 테이블 데이터(토큰 저장 가능성 때문에 제외)
- 백업 생성은 Docker의 `supabase_db_bizaito` 컨테이너에서 수행했다.
- 복구 예시(현재 DB를 덮어쓸 수 있으므로 실행 전 승인 필요):
  `docker exec -i supabase_db_bizaito psql -U postgres -d postgres < .codex/checkpoints/before-naver-auth/public-schema-data.sql`
- DB reset/drop은 수행하지 않았다.

## Readiness 판정

- CODE RECOVERY: **READY** — tag/commit 기준으로 코드 복구 가능
- DATABASE SCHEMA RECOVERY: **READY** — migration 파일이 commit에 포함되고 public schema dump가 존재
- DATABASE DATA RECOVERY: **PARTIAL** — public 개발 데이터는 백업했으나 auth/token 영역은 의도적으로 제외
- OAUTH CONFIG RECOVERY: **DOCUMENTED** — Google/Kakao 설정 상태만 기록, credential 원문 없음
- ENV RECOVERY: **DOCUMENTED** — 필요한 변수명과 PRESENT 상태만 기록, 값은 사용자 관리

## 복구 절차

1. 작업 트리를 보존한 별도 위치에서 `git switch --detach checkpoint-before-naver-auth`로 코드 기준점을 확인한다.
2. 현재 변경을 잃을 수 있는 `reset --hard`는 승인 없이 실행하지 않는다.
3. DB 복구가 필요하면 Local Supabase가 중지된 별도 복구 창에서 백업 SQL을 검토 후 승인된 방식으로 적용한다.
4. 복구 후 TypeScript, ESLint, Production Build, `git diff --check` 및 Auth 회귀를 다시 실행한다.

