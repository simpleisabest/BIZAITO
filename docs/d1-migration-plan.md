# BIZAITO — Supabase → Cloudflare D1 이전 계획

작성: 2026-12-06 · 대상 Supabase 프로젝트: `gzmaxvukpgxkarenrdjy` (nano, Pro 플랜)

## 1. 지금 Supabase에 묶여 있는 것

| 영역 | 사용량 | D1 이전 |
|---|---|---|
| 데이터베이스 | 테이블 **77개**, 인덱스 55개, 마이그레이션 31개 | `db/d1-schema.sql`로 변환 완료 |
| SQL 함수(RPC) | **56개** (가입 완료·크레딧·CRM·캘린더·스토어·뉴스·스폰서) | TypeScript/SQL로 포팅 필요 |
| RLS 정책 | **77개** | 앱 계층 권한 검사로 대체 |
| DB 트리거 | 32개 | updated_at 외 삭제·검증 트리거는 앱에서 처리 |
| 코드 호출 | `.from()` **93회**, `.rpc()` **36회**, `auth.*` **55회** | 래퍼 + 수작업 |
| **Auth** | 이메일/비밀번호, 매직링크, Google·카카오·네이버 소셜 로그인, 세션 갱신, 비밀번호 재설정, 계정 삭제 | **자체 세션으로 교체 필요** |
| **Storage** | `profile-avatars`, `seller-assets` 버킷 | **Cloudflare R2로 교체 필요** |

## 2. 이번 PR에 포함된 것 (런타임 무변경)

- `db/d1-schema.sql` — 77개 테이블 + 인덱스 + 시드 12건. SQLite에서 오류 0으로 생성·실행 검증.
- `db/d1-schema-notes.md` — 옮기지 못한 것 전부(함수 56, 정책 77, 트리거 32, CHECK 70건).
- `src/lib/d1/` — D1 클라이언트(Workers 바인딩 + HTTP API)와 Supabase 유사 쿼리 빌더(`from().select().eq()...`).
- `docs/d1-migration-plan.md` — 이 문서.

기존 `src/lib/supabase/*`는 그대로다. 환경변수만으로 동작이 바뀌지 않는다.

## 3. 남은 작업 (권장 순서)

### 3-1. Auth 대체 — 가장 큰 관문

Supabase Auth가 사라지면 로그인·세션·소셜 로그인·비밀번호 재설정·계정 삭제를 직접 구현해야 한다.

| 항목 | 대체 방법 | 참고 |
|---|---|---|
| 세션 | `sessions` 테이블 + HttpOnly 서명 쿠키(또는 JWT) | 기존 `user_sessions` 유사 구조 재사용 |
| 비밀번호 | `scrypt`(Node 내장) + 사용자별 salt | 외부 의존성 없음 |
| 이메일 인증·재설정 | 기존 Resend 연동 + 일회용 토큰 테이블 | 토큰 해시만 저장 |
| 소셜 로그인 | Google/Kakao/Naver OAuth 콜백 직접 구현 | provider별 `oauth_accounts` 테이블 |
| 계정 삭제 | `delete_own_account_local()` 로직을 TS로 포팅 | 기존 RPC가 이미 로컬 삭제 방식 |
| 회원가입 동의 | `begin_signup`/`complete_signup` RPC를 TS로 포팅 | 법적 증빙(consent_records) 유지 필수 |

필요 스키마 추가: `auth_credentials`, `sessions`, `oauth_accounts`, `email_tokens` (기존 `profiles`는 유지).

### 3-2. 데이터 계층

1. `src/lib/supabase/{client,server,admin,proxy}.ts` → `src/lib/d1/*` 로 교체.
2. `.from()` 93곳: 대부분 단순 조회/삽입이라 `createDbClient(db).from("table")`로 기계적 치환 가능.
   - embedded select 8곳(`pipeline_stage:..., event_type:...`)은 2차 쿼리로 분리.
3. `.rpc()` 36곳: 도메인별로 묶어 SQL/TS로 포팅.
   - 회원·동의(6): begin_signup, complete_signup, get_required_consent_state, set_optional_consent, delete_own_account_local, record_member_activity
   - 크레딧·추천(4): ensure_member_financial_foundation, get_credit_balance, claim_direct_referral, get_public_profile_by_referral
   - CRM·영업(5): create/update_sales_activity, create_crm_customer, create_customer_group, link_external_event_customer
   - 커뮤니케이션(5): create_communication_template/campaign/automation, record_communication_delivery, notify_communication_schedule
   - 캘린더(9): store/get/disconnect connection, replace_external_calendars, set_external_calendar_selected, import_google_calendar_event, get_calendar_connection_statuses, set_calendar_connection_status, enable_external_event_reminder
   - 권한·센터(4): get_current_admin_context, get_current_center_context, get_accessible_centers, has_admin_permission
4. RLS 77개 → 서버 코드의 소유권 검사로 대체. **권한 누락이 곧 개인정보 노출**이므로 표로 하나씩 체크한다.

### 3-3. Storage → R2

- 버킷 2개를 R2에 만들고 업로드/서명 URL을 기존 API 라우트에서 발급.
- 기존 파일은 R2로 복사 후 URL 매핑. (Supabase Storage 공개 URL을 DB에 저장하고 있다면 치환 스크립트 필요)

### 3-4. 실데이터 이관

1. `pg_dump --data-only`(또는 테이블별 CSV) → SQLite INSERT 변환.
2. `auth.users` → 새 `auth_credentials`/`profiles` 매핑. 비밀번호 해시(`$2a$` bcrypt)는 그대로 쓸 수 없다면 **전 사용자 비밀번호 재설정 메일**이 필요하다(법적·운영 결정).
3. 금액(`store_orders.amount_krw`)·크레딧은 이관 후 합계 대조.

### 3-5. 배포

D1 바인딩은 Cloudflare Workers에서만 직접 쓸 수 있다. 현재 bizaito.com은 Vercel이므로
`☁️ Cloudflare 2단계 이전` 핸드오프에서 Workers 배포를 마친 뒤 D1을 연결한다.
그 전에는 HTTP API(`CLOUDFLARE_ACCOUNT_ID`·`D1_DATABASE_ID`·`CLOUDFLARE_D1_TOKEN`)로도 동작한다.

## 4. 위험과 안전장치

- **결제 구간**: 포트원 결제·다운로드 토큰은 절대 깨지면 안 된다. 이관 중 `store_orders` 쓰기를 잠그고 읽기 전용 점검 모드로 검증한다.
- **개인정보**: RLS를 앱으로 옮기므로 권한 표를 코드리뷰 체크리스트로 만든다.
- **롤백**: `DATABASE_URL`/Supabase 환경변수를 지우지 않고 유지 → 문제 시 즉시 원복.
- **비밀번호**: 해시 형식이 호환되지 않으면 재설정 캠페인이 필요하므로 사전에 대표님 결정을 받는다.

## 5. 예상 규모

집중 작업 기준 **5~7일**(Auth 2일, 데이터 계층 2일, R2 0.5일, 이관·검증 1.5일, 결제 검증 별도).
이 기간 동안 Supabase Pro를 유지하고, 컷오버 확인 후 해지한다.

## 6. 필요한 것

- Supabase DB 비밀번호 또는 Management API PAT (데이터 덤프)
- Cloudflare API 토큰(D1 Edit, Workers Scripts Edit) 또는 `wrangler login`
- 비밀번호 해시 호환 여부 결정(불가 시 재설정 메일 발송 승인)
