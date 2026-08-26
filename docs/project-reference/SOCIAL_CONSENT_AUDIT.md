# BIZAITO SOCIAL CONSENT FULL AUDIT

검사일: 2026-08-25  
범위: Google, Kakao, Naver, Apple OAuth와 BIZAITO 필수동의 경계  
법률 상태: `LEGAL REVIEW REQUIRED`

## 1. 핵심 판정

Provider 인증 성공은 BIZAITO 회원 활성화를 의미하지 않는다. 공통 흐름은 다음 세 상태를 사용한다.

```text
SOCIAL_AUTHENTICATED -> CONSENT_PENDING -> ACTIVE_MEMBER
```

Callback은 실제 `auth.identities`의 Provider를 확인하고, Versioned 필수문서와 Consent Evidence를 조회한다. 신규회원 또는 재동의 대상은 Consent Gate로 이동한다. 공식 Published 문서나 Consent 저장소를 확인하지 못하면 세션을 종료하고 fail closed 한다.

## 2. Provider별 구현 상태

| 항목 | Google | Kakao | Naver | Apple |
| --- | --- | --- | --- | --- |
| OAuth 시작 코드 | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED |
| Provider Credential/Console | PARTIAL | NOT IMPLEMENTED | NOT IMPLEMENTED | NOT IMPLEMENTED |
| 공통 Callback/PKCE code exchange | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED |
| Provider identity 검증 | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED (`custom:naver`) | IMPLEMENTED |
| 신규/기존회원 판별 | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| Consent Gate | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| 필수동의 서버 검증 | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| Version/시각/Provider 저장 | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| 중간이탈 후 재진입 | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| 최신동의 기존회원 Gate 생략 | PARTIAL | PARTIAL | PARTIAL | PARTIAL |
| App 자체 이메일 자동병합 | IMPLEMENTED (없음) | IMPLEMENTED (없음) | IMPLEMENTED (없음) | IMPLEMENTED (없음) |
| Supabase 자동 Identity Linking 차단 | NOT IMPLEMENTED | NOT IMPLEMENTED | NOT IMPLEMENTED | NOT IMPLEMENTED |
| Logout Route | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED | IMPLEMENTED |

`PARTIAL`은 코드와 제안 migration은 준비됐지만 migration이 DB에 적용되지 않았거나, 법률 검토가 끝난 Published 문서 또는 Provider Credential이 없어 실제 E2E를 완료할 수 없다는 뜻이다.

## 3. Provider 차이

- Google: Supabase built-in provider. Scope는 `openid email profile`만 요청한다.
- Kakao: Supabase built-in provider. Kakao Provider 동의는 BIZAITO 자체 약관 동의를 대체하지 않는다. 추가 개인정보 Scope는 코드에서 요청하지 않는다.
- Naver: 현재 Supabase built-in Provider가 아니므로 Supabase Custom OAuth Provider `custom:naver`가 필요하다. 공식 endpoint, Scope, UserInfo mapping과 약관을 Dashboard에서 검증해야 한다.
- Apple: Supabase built-in provider. `auth.identities`의 Apple provider identifier를 기준으로 검증하며 relay email로 임의 계정 병합하지 않는다. 이름은 최초 인증에서만 올 수 있으므로 필수 Profile 데이터로 사용하지 않는다.

## 4. Consent Evidence와 Versioning

제안 migration은 다음을 추가한다.

- `legal_documents`: `document_type`, `version`, `effective_date`, `reconsent_required`, `status`, `public_path`
- `consent_records`: `user_id`, `consent_type`, `document_id`, `document_version`, `required_or_optional`, `agreed`, `agreed_at`, `withdrawn_at`, `signup_provider`, `context`
- `profiles.account_status`: `consent_pending` 추가
- 서버 전용 RPC: OAuth Identity 확인, Pending 초기화, 최신동의 판정, 원자적 동의 기록과 활성화

과거 Consent는 덮어쓰지 않는다. 현재 Published 문서가 없거나 두 필수문서가 모두 준비되지 않으면 가입 활성화를 거부한다.

## 5. 재동의

기존 Active 회원은 동의한 문서가 유효하면 Gate를 반복하지 않는다. 새 Published 문서의 `reconsent_required`가 참이고 해당 Version 동의가 없을 때만 Gate로 이동한다. 신규회원은 항상 현재 Published 필수문서 두 종류에 동의해야 한다.

## 6. 선택 동의

Social Consent Gate에는 이메일/SMS 광고성 정보 수신 동의를 포함하지 않는다. 선택 동의는 가입 후 별도 설정에서 수집·변경·철회해야 하며, 현재 설정 UI와 철회 Flow는 미구현이다.

## 7. Account Linking 및 탈퇴

BIZAITO 코드에는 이메일 기준 병합 코드나 `linkIdentity()` 호출이 없다. 다만 Supabase Auth는 검증된 동일 이메일 Identity를 자동 연결할 수 있으므로, BIZAITO 요구정책과 충돌 여부를 Production Provider 활성화 전에 보안 검토해야 한다. Apple relay email은 일반 이메일과 같은 것으로 추정해 병합하지 않는다.

`POST /auth/logout`은 현재 브라우저 세션을 종료한다. Provider Disconnect와 BIZAITO Account Deletion은 별도 기능이며 둘 다 아직 구현하지 않았다.

## 8. 적용 전 Gate

1. 이용약관과 개인정보 필수문서의 최종 법률 검토
2. `legal_documents`에 실제 Version을 Published 상태로 등록하는 승인 절차
3. migration Local 적용 및 RLS/RPC 테스트
4. Google/Kakao/Naver/Apple Console과 Supabase Dashboard Credential 설정
5. 신규·기존·중간이탈·취소·실패·Logout·동일 이메일 Provider E2E 테스트
6. Supabase 자동 Identity Linking 정책에 대한 Account Takeover 검토

Production DB에는 이 감사 과정에서 어떠한 migration도 적용하지 않는다.
