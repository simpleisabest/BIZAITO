# BIZAITO 개인정보처리방침 — 운영용 초안

> STATUS: DRAFT · LEGAL REVIEW REQUIRED · NOT FOR PRODUCTION  
> VERSION: MISSING  
> EFFECTIVE DATE: MISSING  
> PUBLIC POLICY DOCUMENT — NO CURRENT DB DOCUMENT TYPE  
> PROPOSED PUBLIC PATH: `/legal#privacy-policy`

`[운영 사업자명]`(이하 “운영자”)은 실제 처리현황을 확인하고 다음 구조의 개인정보처리방침을 확정해야 한다. `MISSING`과 `CURRENTLY NOT VERIFIED` 항목은 운영 게시 전에 반드시 사실관계에 맞게 확정해야 한다.

## 1. 개인정보 처리 목적

현재 코드에서 확인된 목적:

- Email 또는 Social Provider 회원가입·로그인
- 인증 session 유지 및 계정 보안
- BIZAITO Profile 생성과 회원 상태 관리
- 필수·선택 동의의 문서 버전별 증빙
- 회원이 입력한 공개 Profile 정보 관리

향후 CRM, 결제, 정산, 거래, 광고 발송 및 AI 기능의 실제 개인정보 처리 목적은 `CURRENTLY NOT VERIFIED`이다.

## 2. 처리하는 개인정보 항목

### 회원가입·인증

- Email 가입: 이메일 주소, 비밀번호 인증정보
- Social 가입: Provider 종류, Provider user identity 및 Provider가 허용한 범위의 이메일·기본 profile 정보
- 인증·보안: Auth user ID, session 및 인증에 필요한 기술정보

비밀번호와 session/token은 Supabase Auth가 처리하며 BIZAITO public profile 또는 consent table에 저장하지 않는다.

### BIZAITO Profile

- display name, username, avatar path, bio
- account status, Profile 생성·수정 시각

Profile 항목은 가입 필수가 아니며 이후 사용자가 입력할 수 있다.

### Consent evidence

- user ID, 문서 ID·유형·버전
- 필수/선택 구분, 동의 여부·시각
- 가입 Provider, signup/reconsent/settings/withdrawal context

### Provider metadata

Naver callback은 provider user ID, display name, nickname, avatar URL을 Auth metadata에 저장할 수 있다. Google/Kakao/Apple의 운영별 실제 반환·저장 항목은 `CURRENTLY NOT VERIFIED`이다.

## 3. 개인정보 처리 및 보유기간

- Auth 계정정보: `MISSING`
- Profile: `MISSING`
- Consent evidence: `MISSING`
- 보안·접속기록: `CURRENTLY NOT VERIFIED`
- 탈퇴 후 분리보관 및 법정 보존정보: `CURRENTLY NOT VERIFIED`

목적 달성, 회원탈퇴와 관계 법령의 보존의무를 구분해 기간을 확정해야 한다.

## 4. 개인정보 제3자 제공

`CURRENTLY NOT VERIFIED`

운영 중인 제3자 제공 대상·목적·항목·기간은 확인되지 않았다. 제공이 발생하면 제공받는 자, 목적, 항목, 보유기간과 적법 근거를 확정해 공개한다.

## 5. 개인정보 처리위탁

`CURRENTLY NOT VERIFIED`

Supabase는 Auth·DB·Storage 기술 제공 후보로 사용되지만 운영 계약주체, 처리범위, 재위탁, 보유·삭제 및 DPA 상태는 확인되지 않았다. Email/SMS 사업자와 기타 수탁자도 미확정이다.

## 6. 개인정보 국외이전

`CURRENTLY NOT VERIFIED`

Supabase와 Social Provider의 운영 Region, 이전 국가, 시점·방법, 항목, 목적, 보유기간 및 거부 방법을 운영 설정과 계약에서 확인해야 한다.

## 7. 개인정보 파기 절차 및 방법

1. 보유기간 경과 또는 목적 달성 시 법적 보존 필요성을 확인한 뒤 파기한다.
2. 전자 파일은 복구가 어렵도록 안전하게 삭제하고 종이 문서는 실제 사용 시 분쇄·소각 등 적절한 방법을 적용한다.
3. 법령상 보존이 필요한 정보는 다른 개인정보와 분리한다.
4. 운영 DB backup, Auth 삭제, Provider token 철회와 보존 일정은 `CURRENTLY NOT VERIFIED`이다.

## 8. 정보주체 권리 및 행사방법

이용자는 열람, 정정·삭제, 처리정지, 동의 철회와 탈퇴를 요청할 수 있다. 신청 경로, 본인확인, 법정대리인 절차 및 처리기간은 `MISSING`이다.

- 이메일: `[고객센터 이메일]`
- 전화: `[고객센터 전화번호]`

## 9. 개인정보 보호책임자

- 성명/직책: `[개인정보 보호책임자]`
- 이메일: `[개인정보 보호책임자 이메일]`
- 전화번호: `[개인정보 보호책임자 전화번호]`

## 10. 안전성 확보조치

현재 코드·migration에서 확인된 조치:

- Supabase Auth를 인증 원본으로 사용
- RLS 및 `auth.uid()` 기반 본인 데이터 제한
- Provider identity 검증
- SECURITY DEFINER RPC의 public 권한 회수와 authenticated 권한 부여
- 비밀번호와 Provider token을 public Profile/Consent table에 저장하지 않음

내부관리계획, 접근권한 검토, 접속기록, 암호화, 취약점 관리, backup·복구와 침해사고 대응은 `CURRENTLY NOT VERIFIED`이다.

## 11. 자동수집 장치 및 Cookie

확인된 사용:

- Supabase Auth/SSR session Cookie
- `bizaito_referral` Cookie: 30일, HttpOnly, SameSite=Lax, production에서 Secure
- 화면 설정 localStorage `bizaito-settings`

정확한 Cookie 명칭, 제공자, 목적, 기간, 필수 여부와 거부 방법은 운영 환경에서 확인해야 한다. Analytics·광고 Cookie는 `CURRENTLY NOT VERIFIED`이다.

## 12. 행태정보 처리 여부

`CURRENTLY NOT VERIFIED`

문서에는 Analytics, Pixel과 Retargeting 후보가 있으나 승인된 운영 tracker는 확인되지 않았다. 도입 전 수집항목, 목적, 기간, 제공·국외이전과 거부 방법을 공개해야 한다.

## 13. AI 서비스 관련 개인정보 처리

`CURRENTLY NOT VERIFIED`

회원 개인정보나 대화내용을 외부 AI Provider에 전송하거나 학습에 사용하는 운영 흐름은 확인되지 않았다. 도입 시 Provider, 목적, 항목, 보유·학습 여부, 국외이전과 이용자 통제를 확정한다.

## 14. 민원 및 권익침해 구제

내부 문의처:

- `[운영 사업자명]`
- `[고객센터 이메일]`
- `[고객센터 전화번호]`

외부 구제기관의 명칭·연락처·URL은 운영 게시 시점의 공식 정보를 확인해 기재한다.

## 15. 처리방침 변경

변경 시 주요 내용, 공고일과 시행일을 공개하고 이전 버전을 열람할 수 있게 관리한다. 재동의 필요 여부는 별도 법률 검토로 결정한다.

## 부칙: 시행일

- 방침 버전: `MISSING`
- 공고일: `MISSING`
- 시행일: `MISSING`
- 운영 사업자명: `[운영 사업자명]`
- 정식 서비스 도메인: `[정식 서비스 도메인]`

