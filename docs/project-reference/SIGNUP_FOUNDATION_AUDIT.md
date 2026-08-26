# BIZAITO SIGNUP FOUNDATION FINAL AUDIT

검사일: 2026-08-25

## 판정

`SIGNUP FOUNDATION PARTIAL`

UI, Provider adapter, Callback, Email confirmation, Consent Gate, 안전한 Return URL과 오류 경계는 준비됐다. 그러나 실제 Provider Credential이 없고 Versioned Consent SQL은 Proposal 상태이며 최종 Published 법률문서가 없어 실제 가입 완료 E2E를 수행할 수 없다.

## 가입과 Onboarding 경계

SIGNUP은 Email/Password 또는 Social Identity와 필수동의만 처리한다. 회사명, 직업, 주소, 전화번호, 관심분야, 경력, 사업자번호, 상품과 목표는 가입 필드가 아니다. 이 정보는 MY BIZAITO의 Progressive Profile과 향후 Onboarding에서 실제 필요 시 받는다.

## Email Flow

```text
Email + Password -> Supabase signUp -> Email confirmation
-> /auth/confirm -> authenticated session -> Consent Gate -> ACTIVE_MEMBER
```

SSR 확인 링크를 사용하려면 Supabase Confirm signup Template이 다음 개념으로 설정돼야 한다.

```html
<a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email">이메일 확인</a>
```

실제 Template은 배포 전 Dashboard와 Local Auth 양쪽에서 검증한다. 비밀번호 최소 길이는 현재 Supabase Local 설정과 UI 모두 8자다. Production Auth Dashboard의 실제 Password Policy와 일치 여부는 별도 확인이 필요하다.

## Social Flow

Google, Kakao, Naver와 Apple은 공통 Callback과 Consent Engine을 사용한다. Naver는 Supabase Custom OAuth Provider `custom:naver`가 필요하다. Provider 인증 성공만으로 `ACTIVE_MEMBER`가 되지 않는다.

## Consent

- 필수: BIZAITO 이용약관, 개인정보 관련 필수 동의/확인
- 선택 광고성 정보 수신동의: 가입 필수조건에서 제외
- 문서와 Consent DB: `LEGAL REVIEW REQUIRED`, SQL Proposal 미적용
- 재동의: Published 문서의 `reconsent_required`와 해당 Version 증적을 기준으로 판정
- 과거 동의: 새 Version으로 덮어쓰지 않음

## Signup Analytics 준비

Event taxonomy:

- `signup_view`
- `signup_method_select`
- `signup_started`
- `consent_view`
- `consent_complete`
- `signup_complete`
- `signup_error`

Provider dimension: `email`, `google`, `kakao`, `naver`, `apple`.

Funnel:

```text
Signup View -> Method Selected -> Signup Started -> Consent
-> Signup Complete -> First Business Action
```

향후 KPI는 Signup Completion Rate, Provider별 Conversion, Signup Drop-off, Consent Drop-off와 First Action Conversion이다. 승인된 Analytics Adapter가 없으므로 현재 Event를 전송하지 않는다.

## Abuse와 Security

- Supabase Auth Rate Limit을 기본 방어선으로 사용
- 실제 Abuse가 관측되기 전 CAPTCHA를 무조건 노출하지 않음
- OAuth PKCE/state와 Session Cookie는 Supabase Auth/SSR가 담당
- Callback Provider Identity, Consent 상태와 내부 Return URL은 BIZAITO가 검증
- 이메일 중복 여부를 상세히 노출하지 않는 일반화된 오류 메시지 사용
- Social 자동 Identity Linking 정책은 Account Management 보안 검토 후 확정

## 별도 후속 Module

- Password reset
- Social Provider Disconnect
- BIZAITO Account Deletion
- Marketing Consent 설정/철회
- 안전한 재인증 기반 Manual Identity Linking
- Signup/Consent Growth Dashboard
