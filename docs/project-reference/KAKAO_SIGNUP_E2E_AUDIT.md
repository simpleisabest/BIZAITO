# Kakao Signup / Login E2E Audit

검사 기준: BIZAITO SAFE DEVELOPMENT PROTOCOL v1.0. 검사일: 2026-08-26.

## 초기 분류

| 항목 | 초기 상태 | 근거 |
|---|---|---|
| Kakao 버튼 | IMPLEMENTED | `SocialAuthButtons`에 `kakao` 버튼·아이콘·Provider별 오류 경계 존재 |
| OAuth 시작 | IMPLEMENTED | 공통 `startSocialOAuth`, Supabase Provider `kakao` 사용 |
| Auth 방식 | IMPLEMENTED | Supabase 내장 Provider 설정 블록 `[auth.external.kakao]`; custom OAuth/별도 Route 아님 |
| Callback | IMPLEMENTED | `/auth/callback`에서 `provider=kakao`, code exchange, identity 검증 |
| 신규회원 판별 | IMPLEMENTED | `begin_signup('kakao')`가 `auth.identities.provider='kakao'` 확인 후 `consent_pending` Profile 생성 |
| 기존회원 로그인 | IMPLEMENTED | 현재 필수 Consent가 유효하면 Callback이 Consent Gate를 건너뛰고 안전한 next path로 이동 |
| Consent | IMPLEMENTED | Google과 동일한 `begin_signup`/`get_required_consent_state`/`complete_signup` 재사용 |
| 선택동의 | IMPLEMENTED | 동일 `complete_signup('kakao', email, sms)` 구조. false도 저장 가능 |
| Profile 생성 | IMPLEMENTED | 공통 Profile Foundation과 활성화 RPC 사용 |
| Email 미제공 | BLOCKED | 현재 Kakao Console 동의항목과 실제 응답을 확인할 설정/Identity가 없음. 이를 임의 이메일로 대체하지 않음 |
| Session / Logout | IMPLEMENTED | Supabase SSR Session과 공통 `/auth/logout` 사용 |
| Account Deletion | IMPLEMENTED | 기존 본인 계정 삭제 Foundation 재사용 |
| 탈퇴 후 재가입 | BLOCKED | LOCAL Auth User/Identity가 0건이어서 실제 Provider E2E 불가 |
| 동일 이메일 Linking | PARTIAL | 자동 병합하지 않음. 명시적 안전 Linking UI/재인증은 미구현 |
| Mobile | PARTIAL | 반응형 버튼·Consent UI 코드 확인. 실제 기기 테스트는 미실행 |

## 실제 연결 구조

`Kakao 버튼 → Supabase kakao Provider → Supabase Auth callback → BIZAITO /auth/callback?provider=kakao → begin_signup → Consent Gate 또는 기존회원 로그인 → complete_signup → Profile active → MY BIZAITO`.

Google Login의 Scope나 Callback을 Kakao 때문에 수정하지 않는다. Kakao Provider 인증 동의는 BIZAITO 이용약관·개인정보·광고수신 Consent를 대체하지 않는다.

## Kakao Developers / Supabase 설정 체크리스트

프로젝트 코드가 사용하는 환경변수 이름은 다음과 같다. 값은 문서나 로그에 기록하지 않는다.

- `SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_ID`: Kakao Developers REST API Key를 Supabase Kakao Provider Client ID로 등록
- `SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_SECRET`: 프로젝트가 Supabase 설정에서 요구하는 Kakao Client Secret
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: BIZAITO 공통 Supabase 연결
- Supabase Auth Redirect Allowlist: `http://localhost:3000/auth/callback` (현재 config의 추가 Redirect URL)
- Kakao Developers Redirect URI: 사용하는 Supabase Auth external URL의 `/auth/v1/callback` 정확한 주소(로컬/운영 주소를 각각 등록)
- Kakao Web Domain: 실제 BIZAITO 로컬/운영 도메인만 등록
- Kakao Login 활성화 및 동의항목: 실제 회원가입에 필요한 Profile/Email만 검토·활성화. 친구목록, 성별, 생일, 전화번호, 주소는 요청하지 않음
- Client Secret 사용 여부, 사업자/앱 상태, 검수·동의항목 정책은 Kakao Developers와 Supabase Dashboard에서 확인

공식 문서: [Supabase Kakao Login](https://supabase.com/docs/guides/auth/social-login/auth-kakao), [Kakao Login 공통 가이드](https://developers.kakao.com/docs/ko/kakaologin/common), [Supabase Identity Linking](https://supabase.com/docs/guides/auth/auth-identity-linking).

## Environment 상태 (값 비공개)

검사 시:

- `SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_ID = MISSING`
- `SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_SECRET = MISSING`
- `NEXT_PUBLIC_SUPABASE_URL = PRESENT`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = PRESENT`
- `NEXT_PUBLIC_SITE_URL = MISSING` (개발에서는 요청 Origin fallback, 운영에서는 필수)
- `supabase/config.toml [auth.external.kakao].enabled = false`

## 보안 / 오류 경계

- Provider 이름은 Callback의 검증된 Query와 Auth Identity가 모두 Kakao인지 확인한다.
- OAuth code exchange, session verification, provider mismatch, cancelled, missing code를 사용자 친화적인 공통 오류로 매핑한다.
- Kakao 설정 오류는 Kakao 버튼/Callback 결과에만 영향을 주며 Google·Email·Apple·Naver 상태를 Kakao 오류로 표시하지 않는다.
- Query `next`는 `getSafeNextPath`로 검증한다.
- Kakao Token/Secret은 Client 코드에 직접 저장하지 않는다. Supabase Auth가 Provider Token 교환을 담당한다.
- 동일 이메일만으로 Google/Email/Kakao Account를 자동 병합하지 않는다.

## E2E Test Matrix

실계정과 Kakao Console 설정을 준비한 후에만 실행한다.

1. 신규 Kakao → Callback → Consent Gate 표시
2. 필수 Consent 미동의 → 가입 불가
3. 필수 동의 + 선택 Email/SMS 각 4조합 → Profile active, Consent Record 확인
4. 기존 Kakao + 최신 필수 Consent → Gate 반복 없이 MY BIZAITO
5. Kakao Logout → Session 종료 → Protected Route 차단
6. Kakao Account Deletion → Session 종료 → 동일 Kakao 재가입
7. Kakao가 Email을 제공하지 않는 설정에서 안전한 결과 확인(임의 Email 생성 금지)
8. 같은 Email의 Google/Kakao 교차 로그인에서 자동 병합 없음
9. Desktop/Tablet/iPhone/Android Consent 및 오류 UI

## 현재 결론

Kakao 코드 경로는 공통 Auth/Consent 구조로 **CODE COMPLETE에 가까운 PARTIAL**이다. 실제 `KAKAO AUTH PASS`는 외부 설정과 실계정 E2E가 완료되기 전에는 선언하지 않는다.

남은 핵심은 Kakao Developers/Supabase Provider 설정, Email 제공 정책 확인, 실제 Kakao Identity 기반 Local E2E 및 동일 이메일 Linking 정책 결정이다.
