# BIZAITO AUTH LEGAL / PRIVACY / SECURITY GATE

## 1. 문서 지위와 현재 구현 분석

이 문서는 BIZAITO(비자이토) 가입을 Provider 인증과 분리된 Legal, Privacy 및 Security Gate로 정의한다. 최종 법률판단이나 Production 구현 승인이 아니며 Provider 연동 직전에 최신 공식 문서를 다시 확인한다.

현재 구현은 UI 골격 단계다.

- Email Form과 최소 8자 Password UI는 있으나 실제 `signUp`, Email Verification과 Account 활성화가 연결되지 않았다.
- Google, Kakao, Naver와 Apple 버튼은 미연결 상태이며 OAuth Callback Route가 없다.
- 이용약관·개인정보 필수 동의와 이메일·SMS 선택 동의는 Client state뿐이며 Versioned Consent 증빙이 없다.
- 이번 개선 전 “보기”는 존재하지 않는 Route를 가리켰고 광고수신 문구가 포괄적이었다. 현재는 `/legal`의 `LEGAL REVIEW REQUIRED` 초안 안내에 연결된다.
- Auth Foundation은 `profiles`, `roles`, `user_roles`만 제공하며 Identity 관리, Consent, 탈퇴 요청과 Security Audit Domain은 아직 없다.
- Supabase Auth의 동일 이메일 Automatic Linking 기본동작은 BIZAITO의 “이메일만으로 자동 병합 금지” 정책과 차이가 있으므로 Provider 활성화 전 별도 Configuration·위험 검토가 필요하다.

## 2. 공통 가입 상태와 Flow

Provider 인증 성공은 BIZAITO 가입 완료가 아니다. Provider Callback 이후 `CONSENT_REQUIRED`, `PROFILE_REQUIRED`, `ACTIVE` 같은 BIZAITO Account 상태를 서버에서 확인하고, `ACTIVE` 이전에는 허용된 가입완료 Flow 외 서비스 접근을 제한한다.

```text
EMAIL
Email + Password → Email Verification → BIZAITO Consent Gate
→ 최소 Profile → Account 활성화 → Onboarding

SOCIAL
Provider 인증 → OAuth Callback → Token/Provider 정보 검증
→ 기존 BIZAITO Account/Identity 확인 → BIZAITO Consent Gate
→ 부족한 최소정보 → 안전한 Link 또는 Account 생성·활성화 → Onboarding
```

중간 이탈, Consent 거부와 만료된 가입 시도의 정리·재개 정책이 필요하다. Client 화면만으로 활성화하지 않고 서버 상태와 Consent Version을 확인한다.

## 3. Identity와 Provider Adapter

```text
BIZAITO USER ID
  ├─ Email Identity
  ├─ Google Identity
  ├─ Kakao Identity
  ├─ Naver Identity
  └─ Apple Identity
```

BIZAITO User ID를 이메일과 동일시하지 않는다. Supabase `auth.users`와 `auth.identities`를 Identity 원본으로 우선 검토하고 애플리케이션 테이블에 Provider Token을 복제하지 않는다. 별도 업무 Metadata가 필요하면 `provider`, `provider_user_id` 또는 Identity 참조, verified email 상태, 제공 Attribute의 최소 Snapshot, 연결·마지막 로그인 시각, 연결상태만 검토한다.

Provider Access/Refresh Token은 로그인만을 위해 장기 보관하지 않는다. 외부 API 호출이라는 별도 승인 목적이 생기면 최소 Scope, 암호화 저장, 접근·Rotation·폐기와 철회 정책을 먼저 정의한다. Supabase도 Provider Token을 Project DB에 보관하지 않으며 Refresh를 대신 관리하지 않는다고 안내한다.

각 Provider Adapter는 Authorization 시작, Callback 검증, Claim 정규화, 오류 매핑, Link/Disconnect와 Provider별 삭제·철회 후속작업을 캡슐화한다. Consent는 Provider Adapter가 아니라 공통 Consent Domain이 관리한다.

## 4. Provider별 Flow

### Email

최소 8자 정책을 유지하고 대문자·특수문자를 강제하거나 허용 문자를 소문자·숫자로 제한하지 않는다. Password Manager와 강한 Password를 방해하지 않는다. Email Verification 후 현재 요구되는 문서 Version에 동의하고 최소 Profile을 확인해야 활성화한다. Password, Verification Code와 Reset Token을 애플리케이션 DB나 Audit에 저장하지 않는다.

### Google

Google/Supabase 공식 기준의 `openid`, email, profile 최소 Scope만 우선 검토한다. 가입 목적으로 Contacts, Drive, Calendar, Gmail 권한을 요청하지 않는다. Google의 email/name Claim을 BIZAITO가 실제 저장·사용하는 범위 및 개인정보 문서와 일치시킨다. Google 인증 뒤에도 BIZAITO Consent Gate를 통과해야 한다.

### Kakao

Kakao Provider와 OIDC 설정을 독립 관리하고 Developer Console의 동의항목과 실제 요청 Scope를 일치시킨다. 필요한 Profile/Email만 검토하며 편의를 이유로 추가 개인정보를 요청하지 않는다. Kakao 동의화면은 Kakao가 BIZAITO에 정보를 제공하는 동의이며 BIZAITO 이용약관·개인정보·광고수신 Consent를 대체하지 않는다.

### Naver

현재 Supabase Built-in Social Provider 목록에는 Naver가 없다. Naver 공식 OAuth/Profile API와 Supabase Custom OAuth/OIDC 적합성 또는 별도 Server Adapter를 검증한 뒤 방식을 확정한다. Naver Access Token과 Profile 응답을 서버에서 검증하고 최소 Attribute만 정규화한다. Provider 정보제공 동의와 BIZAITO Consent 기록을 분리한다.

### Apple

Apple Provider Identifier를 Identity 기준으로 삼고 relay email을 실제 이메일로 추정하거나 동일 이메일 병합 근거로 사용하지 않는다. Apple은 이름 등 사용자 객체를 최초 Authorization 때만 제공할 수 있으므로 필요한 최소값을 최초 Callback에서 안전하게 처리하고 이후 로그인에서 다시 제공될 것으로 가정하지 않는다.

Hide My Email 사용자는 정상 Account를 이용할 수 있어야 한다. Relay 발송이 필요하면 등록 Domain, SPF/DKIM 등 Apple 요구사항을 확인한다. Web OAuth Secret Rotation, Services ID, Callback와 nonce 검증을 운영 Checklist로 관리한다. Disconnect, BIZAITO 탈퇴와 Apple 측 연결 해제·알림 처리를 구분한다.

## 5. Account Linking과 Merge

같은 이메일만으로 Provider Identity를 BIZAITO 정책상 자동 병합하지 않는다. 기존 Account에 Provider를 Link하려면 로그인된 기존 Session의 재인증, 새 Provider 소유권 검증, CSRF/state·redirect 검증, Link 결과 안내와 Audit을 요구한다.

`Provider Link`는 한 BIZAITO Account에 로그인 수단을 추가하는 작업이고 `Account Merge`는 서로 다른 Account의 Profile·권한·거래·콘텐츠를 통합하는 고위험 작업이다. Merge는 별도 정책·관리자 검토·충돌 해결·Rollback 없이는 제공하지 않는다.

Supabase의 Automatic Linking 동작과 Manual Linking(beta) 조건을 실제 버전에서 검증하고 BIZAITO 정책을 만족하지 못하면 Provider 활성화를 중단하거나 별도 안전 경계를 설계한다. 마지막 로그인 수단을 해제해 Account 접근을 잃지 않도록 한다.

## 6. Consent Gate와 Versioning

필수 후보는 BIZAITO 이용약관과 개인정보 수집·이용 관련 필수 고지/동의다. 선택 항목은 `EMAIL_ADVERTISING`과 `SMS_ADVERTISING`처럼 광고성 정보 수신임을 채널별로 명확히 한다. 선택 거부로 가입을 막지 않는다.

전체 동의는 UI 편의기능일 뿐이며 개별 상태를 변경한다. 필수만 동의해도 진행되고 전체 해제 시 모든 Checkbox 상태가 반영되어야 한다. Social과 Email은 동일 Consent Engine을 사용한다.

Consent Evidence 후보:

```text
user_id            consent_type       document_id
document_version   agreed             agreed_at
withdrawn_at       channel            provider/context
consent_method     minimum audit metadata
```

문서는 Version, Effective Date, 이전 Version, Change Summary와 재동의 필요 여부를 가진다. 과거 Version을 덮어쓰지 않는다. 선택 광고수신은 MY BIZAITO 설정에서 가입만큼 쉽게 변경·철회하고 이력을 보존한다.

## 7. Data Minimization, Tax와 Labor

기본 가입은 Email/Provider Identity와 서비스에 필요한 최소 Profile만 수집한다. PRO 등록, 판매, 계약, 정산과 세무 목적이 발생할 때 별도 Flow로 추가정보를 요청한다.

일반 가입에서 주민등록번호, 사업자등록번호, 계좌와 세금정보를 요구하지 않는다. Settlement/Tax Onboarding은 필요성·법적 근거, 암호화·권한·보관·파기와 서류 처리주체가 확정된 뒤 구현한다.

일반 회원가입은 직원, 근로자, 프리랜서, 판매자, 강사 또는 Partner 계약을 성립시키지 않는다. 실제 업무관계에 별도 계약·정산·세무 Workflow와 문서 Version을 적용한다.

## 8. Minor / Age Policy

만 14세 미만 가입을 제한할지 법정대리인 동의 Flow를 만들지는 **OPEN LEGAL / BUSINESS DECISION**이다. 서비스 대상, 실제 수집정보와 대한민국 최신 법령을 전문가와 검토하기 전 생년월일을 임의 수집하거나 가입정책을 확정하지 않는다.

## 9. Account Deletion과 Social Disconnect

MY BIZAITO에 찾기 쉬운 탈퇴 경로, 영향 Preview, 재인증과 철회 가능기간 정책을 둔다. 탈퇴 시 삭제 가능한 Profile·개인정보, 비식별화 가능한 활동, 사용자 콘텐츠, 진행 중 계약과 법정 보존이 필요한 Order·Payment·Settlement·Tax 자료를 분류한다. 모든 자료를 무조건 즉시 삭제한다고 약속하지 않으며 목적 종료 후 파기 Schedule을 적용한다.

Provider Disconnect는 로그인 수단 제거이며 BIZAITO 탈퇴가 아니다. BIZAITO 탈퇴 시 각 Provider의 Token 철회, 연결 해제, Apple 등 Provider별 후속 API/Notification 요구를 검토한다. Provider를 해제해도 법적 보존 거래자료는 별도 정책을 따른다.

## 10. Auth Security와 오류

- OAuth state, PKCE와 Provider별 nonce 검증
- Callback Code 단일사용·만료와 엄격한 Redirect Allowlist
- CSRF 및 Session Fixation 방어
- Production HTTPS와 Secure, HttpOnly, SameSite Cookie 정책 검증
- 로그인·가입·Reset Rate Limit, Brute-force와 Credential Stuffing 방어
- 일반화된 사용자 오류와 내부 Security Log 분리
- Login Audit, 위험 로그인 탐지, Session 관리와 강제 로그아웃
- Secret 저장·Rotation, RLS, Backup·복구와 Incident Response

Supabase Auth/SSR가 제공하는 PKCE, Session Cookie와 Provider 검증 범위와 BIZAITO가 담당할 Redirect Allowlist, Account 상태 Gate, Consent, Audit, Rate-limit 보강과 운영 탐지를 구현 직전에 구분한다.

로그인 오류는 Account 존재, 가입 Provider와 verified 상태를 공격자에게 과도하게 노출하지 않는다. 사용자 지원이 필요하면 인증된 Account Recovery Flow 안에서 더 구체적인 안내를 제공한다.

## 11. Security / Consent Audit

가입 시도·완료, Consent 동의·철회, Provider Link·Disconnect, Password·Email 변경, 탈퇴 요청과 중요 권한 변경을 최소한으로 Audit한다. Password, Token, 인증코드, 상담 원문과 불필요한 개인정보를 복제하지 않는다. Event type, Actor/Subject 내부 ID, 결과, 기준시각, 필요한 Context와 보존기간·접근권한을 정의한다.

“동의하지 않았다”, “가입하지 않았다”, “광고수신에 동의하지 않았다”, “연결한 적 없다”는 분쟁에 당시 문서 Version과 Security Event를 연결해 확인하되 Audit 자체가 과도한 감시가 되지 않게 한다.

## 12. Third Party, Cookie와 Analytics

실제 사용 사업자만 `THIRD_PARTY_PROCESSOR_REGISTER.md`에서 목적, 항목, 역할, 계약, 데이터 위치, 보유·삭제, 정책 URL과 검토일을 관리한다. Provider UI 후보나 설치 Package만으로 개인정보처리방침에 사용 업체라고 확정하지 않는다.

회원가입은 모든 광고 Tracking 동의가 아니다. ESSENTIAL, ANALYTICS, PERSONALIZATION과 ADVERTISING을 분리하고 관련 Consent 전 비필수 Tracker를 실행하지 않는다. 마케팅 메시지 동의와 Cookie/Pixel 동의를 합치지 않는다.

## 13. Legal Center와 Policy Change

Footer와 가입 Flow에서 이용약관, 개인정보 처리방침, 광고성 정보 안내, 환불·취소, 판매자/PRO, MARKET, PROJECTS, 광고와 Community 정책으로 접근 가능한 Legal Center를 단계적으로 만든다. 실제 기능이 시작된 문서만 법률 검토·승인 후 Publish한다.

현재 `/legal`은 문서 경로가 실제 열리는지 확인하는 `DRAFT · LEGAL REVIEW REQUIRED` 안내이며 최종 약관이 아니다. Production에서는 승인된 Version, Effective Date, Previous Version, Change Summary와 재동의 여부를 제공한다.

## 14. Production Release Gate

| Gate | 검토 범위 |
| --- | --- |
| LEGAL | 이용약관, 개인정보, 전자상거래, 광고, Platform 정책 |
| TAX | 결제, 수수료, 판매자 정산, 세금계산서, 원천징수 등 실제 모델 |
| LABOR | PRO, 강사, Freelancer, Creator와 운영인력 계약관계 |
| SECURITY | Auth, OAuth, Session, Secret, RLS, Audit, Backup, Incident Response |

전문가 판단과 기술 검증을 구분해 Owner, Evidence, 검토일과 상태를 기록한다. 하나라도 `PASS`가 아니면 Release Checklist에 명시하고, 가입·결제·정산 등 해당 위험 기능은 Production에서 활성화하지 않는다.

## 15. 공식 기술 근거와 재검증

- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Identity Linking](https://supabase.com/docs/guides/auth/auth-identity-linking)
- [Supabase PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)
- [Supabase Google Login](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Supabase Kakao Login](https://supabase.com/docs/guides/auth/social-login/auth-kakao)
- [Supabase Apple Login](https://supabase.com/docs/guides/auth/social-login/auth-apple)
- [Google OAuth Scopes](https://developers.google.com/identity/protocols/oauth2/scopes)
- [Kakao Login](https://developers.kakao.com/docs/ko/kakaologin/common)
- [Naver Profile API](https://developers.naver.com/docs/login/profile/profile.md)
- [Apple Sign in Authentication](https://developer.apple.com/documentation/signinwithapple/authenticating-users-with-sign-in-with-apple)
- [Apple Private Email Relay](https://developer.apple.com/documentation/signinwithapple/communicating-using-the-private-email-relay-service)

Parameter, Scope, Callback와 Provider 요구사항은 구현 직전에 위 최신 공식 자료로 다시 확인한다.

## 16. 3-Second Signup + Progressive Trust

`3-Second Signup`은 실제 소요시간을 보장하는 광고 문구가 아니라 내부 Product/UX 목표명이다. 핵심 원칙은 **“가입은 최대한 빠르게, 서비스는 즉시 체험하게, 신뢰와 인증은 필요한 순간에 단계적으로 강화한다.”**이며, 요약 문장은 **“가입은 가볍게. 권한은 단계적으로. 돈·계약·정산은 철저하게.”**다.

### Social First와 최소 가입정보

가입화면은 Google, Kakao, Naver, Apple 순서의 Social Signup을 가장 먼저 제공하고 그 아래에 Email, Password, Password Confirm과 필수동의를 둔다. Social 인증에서 신뢰할 수 있게 확보한 정보를 목적 없이 다시 입력시키지 않는다. 이름, 전화번호, 주소, 회사명, 직업, 사업자등록번호, 관심분야, 경력, 계좌, 세금정보와 PRO 정보는 초기 가입조건이 아니다.

목표 Social Flow는 `Provider 인증 → BIZAITO 필수동의 → 가입완료 → HOME 또는 최소 Onboarding`이다. Provider 인증과 BIZAITO Account 활성화는 계속 분리하며 실제 OAuth가 연결되기 전에는 성공을 모사하지 않는다. Email 가입도 현재의 최소 입력 구조를 유지하고 Profile 항목을 추가하지 않는다.

### Progressive Trust Level

| Level | 상태 | 허용 범위와 추가 Gate |
| --- | --- | --- |
| 1 | BASIC MEMBER | 간편가입 후 콘텐츠 열람과 기본 서비스 이용 |
| 2 | PROFILED MEMBER | 선택 가능한 프로필·관심분야 입력 후 개인화 추천 |
| 3 | VERIFIED MEMBER | 신뢰 기능이 실제 필요한 시점의 본인확인 |
| 4 | PRO / SELLER | 경력·전문성·사업정보 검증 후 PROJECTS/MARKET 관련 권한 |
| 5 | TRANSACTION / SETTLEMENT | 계약·결제·정산·세무정보와 강한 인증 |

상위 Level의 정보를 하위 Level 가입조건으로 앞당겨 수집하지 않는다. 기능별 권한은 필요한 인증과 검증을 통과한 뒤 부여하며, 빠른 가입을 이유로 OAuth 검증, Session 보안, Account Linking, 필수 법적 동의, 계정 탈취 방지나 중요 권한 검증을 약화하지 않는다.

### Instant Access와 최소 Onboarding

가입완료 후 빈 Dashboard나 환영 문구만 보여주지 않는다. 현재 실제로 제공되는 `TOOLS`, `ACADEMY`, `PRO`, `PROJECTS` 탐색 중 하나를 첫 행동으로 제시하고, 존재하지 않는 기능을 작동하는 것처럼 표시하지 않는다. 관심분야·직업·사업단계 등 개인화 정보는 가입 후 Skip 가능한 단계에서 점진적으로 요청한다.

향후 MY BIZAITO에는 20/40/60/80/100%의 Profile Completion을 안내할 수 있으나 프로필 완성을 가입조건으로 사용하지 않는다. 추천 행동은 사용자가 얻는 가치와 필요한 정보의 목적을 설명해야 한다.

## 17. Social Signup Consent Flow

Social Signup의 공통 흐름은 `Provider 선택 → Provider 인증 → OAuth Callback 및 검증 → 기존 Account/Identity 확인 → BIZAITO Consent Gate → 필수동의 → Account 활성화 → 즉시 서비스 또는 최소 Onboarding`이다. 긴 약관 Checkbox를 Social 버튼 클릭 전에 요구하지 않으며 Provider 인증 성공만으로 BIZAITO 가입을 완료하지 않는다.

Consent Gate는 이용약관과 개인정보 관련 필수 고지/동의만 짧게 표시한다. 각 항목은 해당 Version 문서를 “보기”로 확인할 수 있어야 하며, 둘 중 하나라도 동의하지 않으면 활성 회원 권한을 부여하지 않는다. 이메일·SMS 광고성 정보 수신 등 선택동의는 이 Gate에서 제외하고 가입 후 MY BIZAITO 또는 Skip 가능한 Onboarding에서 별도로 제안한다.

### 상태와 재진입

논리 상태 후보는 다음과 같다. 이는 기존 `profiles.status` migration을 수정하는 확정 DB enum이 아니라 후속 Domain 설계를 위한 상태다.

```text
AUTH_REQUIRED
  → SOCIAL_AUTHENTICATED / CONSENT_PENDING
  → ACTIVE_MEMBER
```

Callback 직후 서버는 Provider identity와 BIZAITO Account를 조회하고 현재 필수 문서 Version의 동의 여부를 판단한다. Consent Gate에서 이탈하면 Identity 기준으로 미완료 상태를 다시 찾아 동일 Gate로 복귀시키며 새 Account를 중복 생성하지 않는다. Pending 상태에는 일반 회원 권한을 부여하지 않고 허용된 Consent/Recovery 경로만 접근시킨다.

이미 활성화된 회원이 현재 필수 Version에 동의했고 `reconsent_required`가 아니면 로그인마다 Gate를 반복하지 않는다. 문서 변경도 단순 문구 수정이 아니라 Legal 판단으로 재동의가 필요한 Version에만 Gate를 다시 적용한다. 판단에는 `document_type`, `document_version`, `effective_date`, `agreed_at`, `reconsent_required`가 필요하다.

Provider 추가 연결은 신규 가입과 구분한다. 기존 Account가 현재 필수동의를 충족하면 안전한 재인증 후 Provider Link만 수행하고 동일 문서를 반복 동의시키지 않는다. Email Signup도 `Email/Password → Email Verification → 동일 Consent Engine → Account 활성화` 순서를 사용한다.

### 현재 LESSON 07 구현 경계

`/signup/consent`에 짧은 필수동의 UI와 두 필수 Checkbox 검증을 제공한다. `resolveConsentFlowState`는 신규 가입, 기존 회원, 재동의와 Provider Link 판단 경계를 공통 모듈로 표현한다. 현재 OAuth Callback, server-side pending session, Consent DB와 Account 활성화가 없으므로 이 화면은 실제 가입 성공을 만들지 않는다. Query parameter는 UI 대상 Provider 표시용일 뿐 인증 증거로 신뢰하지 않으며, 후속 구현에서는 검증된 HttpOnly/서버 상태만 사용한다.

Google, Kakao, Naver와 Apple은 동일한 Consent Domain을 사용하며 Provider별 Consent Table을 만들지 않는다. 향후 기록은 `user_id`, `consent_type`, `document_version`, `agreed`, `agreed_at`, `withdrawn_at`, `signup_provider`, `context`를 최소 후보로 한다. 고급 Consent DB, ADMIN Version 관리와 선택 마케팅 설정은 승인된 후속 Phase로 분리한다.

### 시나리오 검증 기준

| 시나리오 | 기대 결과 |
| --- | --- |
| 신규 Google/Kakao/Naver/Apple | 검증된 Callback 후 `CONSENT_PENDING`, 필수동의 후에만 활성화 |
| 기존 회원·현재 Version 동의 완료 | Consent 반복 없이 정상 로그인 |
| 필수 미동의 | 가입완료 및 일반 회원 권한 부여 불가 |
| Consent 중간이탈 | 동일 Identity의 Pending 상태로 재개, 중복 Account 금지 |
| 기존 회원의 Provider 추가 | 신규 가입이 아닌 안전한 Link Flow, 불필요한 반복동의 금지 |
