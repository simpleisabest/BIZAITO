# AUTH / CONSENT DATA MIGRATION PROPOSAL

## 2026-08-25 Shared Signup Consent 보완안

상세 SQL 후보는 `supabase/proposals/20260825190000_create_versioned_consent_engine.sql`에 작성했다. 이 파일은 **PROPOSAL / LOCAL VALIDATION ONLY**이며 자동 migration 대상이 아니고 Production에 적용하지 않았다.

영향 범위:

- `profiles.account_status`에 `consent_pending` 추가
- `legal_documents`, `consent_records` 추가
- 본인 Consent 조회 RLS와 Published 문서 조회 RLS 추가
- Provider Identity 검증, Pending 초기화, Consent 상태 판정, 원자적 활성화 RPC 추가
- 과거 동의는 갱신하지 않고 문서 Version별 Evidence를 추가
- 이용약관, 가입 개인정보 필수동의와 향후 이메일/SMS 광고성 정보 선택동의를 문서 유형별로 분리
- 선택동의 철회 시 기존 Evidence를 삭제하지 않고 `withdrawn_at`을 남긴 뒤 향후 재동의 Evidence를 추가할 수 있는 구조

필수 선행조건:

1. 최종 이용약관/개인정보 문서와 Version의 법률 승인
2. Published 문서 등록 권한과 운영 절차 확정
3. Local DB에서 RLS/RPC 및 rollback 검증
4. 기존 `active` Profile의 Legacy Consent 전환 정책 확정
5. Production 백업·점검창·관측·rollback 승인

Rollback은 신규 RPC 권한 회수 및 함수 제거, Policy 제거, 신규 Table 제거, `profiles_account_status_check` 원복 순서로 별도 검증 SQL을 준비해야 한다. 적용 전에는 기존 `active` 회원의 상태 전환과 Backfill 영향을 확인한다. Consent Evidence가 생성된 뒤에는 감사기록 보존 의무를 검토하지 않고 단순 삭제해서는 안 된다.

## 상태

`PROPOSAL ONLY — NOT APPROVED / NOT EXECUTED`

기존 Auth Foundation migration을 수정하지 않는다. 아래 구조는 법률·개인정보·보안·Supabase Identity Linking 정책과 보존기간 확정 후 별도 migration으로 검토한다.

## Domain 후보

| Domain | 목적 | 핵심 고려사항 |
| --- | --- | --- |
| `legal_documents` | 문서 유형·Version·상태·시행일 | Published Version 불변, 과거 재현 |
| `consent_records` | 사용자별 동의·철회 증빙 | 필수/선택, 채널, Context, 최소 Audit |
| `account_lifecycle` 또는 Profile 상태 확장 | Consent/Profile/Active/탈퇴 상태 | Auth 성공과 서비스 활성화 분리 |
| `account_deletion_requests` | 탈퇴 요청·처리 단계 | 삭제·익명화·법정보존 분류 |
| `security_audit_events` | Link·Disconnect·변경·탈퇴 Audit | Token/Password/민감정보 금지 |
| `processor_register` | 외부사업자 Governance | 실제 사용 관계만 Published |

Provider Identity는 Supabase `auth.identities`를 원본으로 우선 사용한다. 중복 `provider_user_id` 테이블을 만들기 전에 조회권한, Manual Linking, Provider Metadata, 탈퇴·Disconnect 요구와 필요한 업무 필드를 검증한다.

## 공통 제약·RLS 후보

- 문서의 `(document_type, version)` 고유성
- 한 Consent Evidence의 문서 Version 외래키
- 사용자 본인 조회와 선택 동의 변경 범위 제한
- Client 직접 insert/update/delete는 허용하지 않고 검증된 `security definer` RPC만 쓰기 허용
- Published 문서와 과거 Consent의 수정·삭제 제한
- ADMIN 작성, Legal 승인과 Publish 권한 분리
- Security Audit append-only와 최소 관리자 접근
- 탈퇴 후 법정보존·삭제 Schedule 및 익명화 상태
- 재시도에도 중복 Consent·Audit이 생기지 않는 Idempotency

## 선행 결정

1. 서비스 대상 연령과 만 14세 미만 정책
2. 필수 개인정보 항목·목적·보유기간
3. 약관 Version 및 재동의 기준
4. Supabase Automatic/Manual Identity Linking 정책
5. Account 활성화 전 권한 제한 방법
6. 탈퇴, 거래·세무 보존과 콘텐츠 처리정책
7. Audit 보존기간·접근권한·IP/Device Metadata 필요성
8. Production 사용 Third Party와 국외 이전·위탁 검토

선행 결정과 전문가 검토 없이 SQL을 작성하거나 Local/Production DB에 적용하지 않는다.
