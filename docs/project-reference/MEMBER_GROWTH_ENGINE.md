# BIZAITO MEMBER GROWTH ENGINE

## 문서 지위와 범위

이 문서는 BIZAITO Referral System의 공식 향후 요구사항과 구현 계획이다. `PROJECT_PLAN.md`, `MEMBER_ENGAGEMENT_ENGINE.md`, `SEO_GEO_AEO.md`와 `COMPLIANCE_CHECKLIST.md`의 보안·개인정보·콘텐츠·법무 원칙을 함께 적용한다.

현재 LESSON 07 Auth 범위를 확대하지 않는다. 이번 설계는 Route, DB schema, Attribution Window, Social API 또는 Reward 정책을 확정하거나 구현하지 않는다. 해당 항목은 후속 Phase에서 별도 승인한다.

## 1. Growth Loop

Referral은 다음 순환을 목표로 한다.

```text
회원 → Social Share → Context Landing → 신규 방문자 → Sign Up
  → Email Verification → Onboarding → Opportunity
  → PRO / TOOLS / NEWS / ACADEMY / PROJECTS / MARKET
  → 활동·거래 → 새로운 Share
```

- Growth Engine은 공유, Landing, 가입 전환과 신규 회원 유입을 담당한다.
- Engagement Engine은 가입 이후 개인화, Opportunity, 활동, 성과와 재방문을 담당한다.
- 두 Engine은 이벤트와 명시적 Context 계약으로 연결하되 각각 독립적으로 수정, 중단 및 복구할 수 있어야 한다.

## 2. 회원별 Referral Link

향후 회원마다 추측하기 어렵고 회전·폐기할 수 있는 고유 추천코드 또는 추천링크를 발급할 수 있게 설계한다.

- 후보 예시는 `bizaito.com/r/{referral_code}`이며 실제 URL은 기존 공개 Route 및 충돌 여부를 검토한 뒤 확정한다.
- 이메일, 회원 ID, 이름, 전화번호 등 개인정보나 내부 식별자를 URL에 직접 노출하지 않는다.
- 추천코드는 표시용 비식별 토큰으로 사용하고 서버에서 referrer와 연결한다.
- 링크의 목적과 수명, 비활성화, 재발급 및 유출 대응 정책을 둔다.

추적 Context 후보:

- referrer
- campaign
- share_channel
- landing_type 및 대상 식별자
- created_at
- first_visit
- signup
- verified_signup
- conversion

이 값들은 URL query에 모두 노출하는 것을 전제로 하지 않는다. 필요한 경우 서버에 저장된 Referral Context를 비식별 코드로 조회한다.

## 3. Social Share

지원 후보는 카카오톡, 문자/SMS, 이메일, Facebook, X, LinkedIn, 기타 지원 가능한 소셜·메신저와 링크 복사다.

- 플랫폼별 공식 공유 방식, SDK/API, 심사, 표시 및 추적 정책을 구현 시점에 재확인한다.
- 특정 앱이 없거나 API를 사용할 수 없는 환경에서는 안전한 Web Share 또는 링크 복사로 대체할 수 있게 한다.
- 공유 전에 대상, 공개 범위와 Preview를 사용자가 확인할 수 있게 한다.
- 연락처 무단 업로드, 자동 메시지 발송과 스팸성 반복 공유를 금지한다.
- share_channel은 실제 선택 채널과 전송 성공을 구분하여 기록한다. Share UI 클릭을 실제 공유 완료로 과장하지 않는다.

### Official BIZAITO Invitation

단순 URL뿐 아니라 BIZAITO 공식 초대카드, 추천자의 허용된 표시명·프로필 정보, 공유 콘텐츠, BIZAITO 브랜드와 공식 도메인, 피추천인 Benefit, CTA와 Context Landing을 조합할 수 있게 한다. 추천자는 공유 전에 공개될 정보를 확인할 수 있어야 하며 비공개 프로필 정보는 사용하지 않는다.

## 4. 목적별 Landing Page

모든 Referral을 HOME으로 보내지 않고 공유 목적과 콘텐츠 Context에 맞는 Landing으로 연결한다.

| 공유 목적 | Landing 후보 | 기본 다음 행동 |
|---|---|---|
| BIZAITO 소개 | 회원가입 중심 소개 Landing | 무료 회원가입 |
| ACADEMY | 해당 과정 | 과정 확인·찜·가입 |
| PRO | 해당 전문가 Profile | 프로필 확인·팔로우·문의 |
| MARKET | 해당 상품 | 상품 확인·찜·구매 |
| PROJECTS | 해당 프로젝트 | 상세 확인·관심등록·지원 |
| NEWS | 해당 기사 | 기사 확인·저장·관련 기회 탐색 |
| TOOLS | 해당 Tool | 도구 확인·저장·관련 활용 탐색 |
| Campaign | 승인된 Campaign Landing | Campaign별 명시적 CTA |

Referral 전용 Landing은 추천받은 이유, BIZAITO 소개, 사용자 Benefit, 실제 가능한 활동, 신뢰 요소와 무료 회원가입 CTA를 간결하게 제공한다. 가입 입력은 짧게 유지한다.

추천자 또는 추천 경로는 허용된 표시 범위 안에서만 안내하고 피추천인이 받을 Benefit, 적용 조건, 유효기간과 제외 조건을 명확하게 고지한다. 과장된 수익 보장이나 확정되지 않은 Reward 표현은 사용하지 않는다.

실제 콘텐츠 Route가 존재하면 그 canonical 상세 URL을 우선 재사용하고 Referral Context만 안전하게 연결할 수 있다. 별도 Landing이 필요할 때만 독립 Route를 검토한다.

## 5. Dynamic Landing과 Context 복귀

공유 Context는 다음 흐름에서 유지할 수 있어야 한다.

```text
Social Share → Context Landing → Sign Up → Email Verification
  → 안전한 Context 복원 → 원래 콘텐츠 → 행동 또는 구매
```

- 원래 Context는 서버가 검증할 수 있는 Referral 식별자와 허용된 내부 목적지로 저장한다.
- 임의 외부 URL을 복귀 주소로 받지 않으며 open redirect를 방지한다.
- 회원가입과 인증 과정에서 비밀번호, 인증 토큰 또는 개인정보를 Referral URL과 분석 이벤트에 넣지 않는다.
- 콘텐츠가 삭제·비공개·만료됐거나 접근 권한이 없으면 안전한 대체 Landing으로 이동한다.
- 복귀는 사용자의 인증·동의 상태와 콘텐츠 접근 권한을 다시 확인한 뒤 수행한다.

## 6. Share Preview

공유 링크는 콘텐츠 유형에 맞는 제목, 설명, 대표 이미지, BIZAITO 브랜드, canonical URL과 Open Graph metadata를 제공한다.

- NEWS, MARKET, PRO, ACADEMY, PROJECTS와 TOOLS별 Preview 생성 규칙을 둔다.
- Referral query 또는 비식별 코드는 canonical URL에서 제거하여 중복 문서로 취급되지 않게 한다.
- 비공개 정보, 미승인 콘텐츠와 개인정보를 Preview에 포함하지 않는다.
- 대표 이미지가 없거나 공유 플랫폼이 metadata를 갱신하지 못할 때 기본 브랜드 Preview를 제공한다.
- Preview 규칙은 `SEO_GEO_AEO.md`와 플랫폼별 crawler 정책을 따른다.

## 7. Referral Attribution

Landing Visit 후 즉시 가입하지 않아도 합리적인 Attribution Window 안에서 관계를 검토할 수 있게 이벤트를 분리한다.

공통 Event Taxonomy, Consent Gate, 일반 광고 유입과 Member Referral의 분석 구분은 `AUDIENCE_ANALYTICS_ENGINE.md`를 따른다.

1. Link Created
2. Shared
3. Landing Visit
4. Sign Up Started
5. Sign Up Completed
6. Email Verified
7. Onboarding Completed
8. First Action
9. First Purchase
10. First Sale
11. Paid Conversion

- 각 이벤트는 서버가 발급한 고유 event ID와 발생 시각을 가져 중복 처리를 방지한다.
- first touch, last touch, 다중 touch 중 어떤 기준을 사용할지는 보상·캠페인 정책과 함께 확정한다.
- Attribution Window의 길이, cookie 또는 local storage 사용, 동의 방식과 보유 기간은 개인정보 정책 검토 후 결정한다.
- 로그인 전 방문 Context와 가입 후 회원을 연결할 때 최소 데이터만 사용하고 목적 외 프로파일링을 금지한다.
- `signup`, `verified_signup`, `conversion`은 서로 다른 상태로 유지하며 클릭이나 가입 시작을 전환으로 과장하지 않는다.
- 삭제·동의 철회·탈퇴와 분석 데이터 보존 정책을 함께 정의한다.

## 8. MEMBER Referral Dashboard

향후 MY BIZAITO의 “추천/공유” 영역에서 다음을 제공할 수 있다.

- 내 추천코드·추천링크와 공식 초대장 만들기
- Social Share와 추천 Landing
- 유효 클릭, 가입, 이메일 인증과 Onboarding 완료
- First Action과 First Transaction
- 승인·대기·취소 Reward와 누적 Referral 성과

단순 클릭 수만으로 Reward를 지급하지 않는다. 집계 지연, 유효 이벤트 기준, 무효·검토 중 상태와 보상 확정 여부를 구분해서 표시한다. 다른 회원의 개인정보나 개별 행동 내역은 노출하지 않는다.

## 9. Abuse Detection

다음 위험을 구현 전 threat model과 운영 정책에 포함한다.

- 중복 추천과 다중 계정
- 자기추천
- Bot 및 자동 클릭
- 부정 가입과 인증 우회
- 허위 이메일과 비정상 전화번호
- 동일인 반복가입
- cookie·query·Referral Code 조작
- 비정상 Device/IP 패턴과 대량 Referral 생성
- Campaign 중복 귀속
- 스팸 공유와 대량 메시지
- 보상 목적의 허위 거래
- 환불·취소 후에도 남는 허위 Paid Conversion

대응 후보는 rate limit, idempotency, 서버 이벤트 검증, 이메일 인증, 위험 신호, 비정상 패턴 탐지, Reward 보류 기간, 환불·취소 연동과 운영자 검토다. 자동 차단만으로 최종 불이익을 확정하지 않고 이의제기 및 오탐 복구 절차를 둔다.

## 10. Double-sided Referral Benefit과 Reward

Referral은 추천자만 보상하지 않고 추천자와 피추천인 모두에게 혜택이 생길 수 있는 Double-sided 구조를 기본으로 한다. 단순 가입자 수보다 이메일 인증, Onboarding, First Action과 First Transaction까지 이어지는 실제 활동회원을 우선한다.

초기 Phase는 공유, Attribution과 가입 전환 측정에 집중할 수 있으며 경제적 Reward 도입은 별도 승인한다.

### 추천자 Benefit 후보

- BIZAITO Credit 또는 Point
- ACADEMY Credit과 MARKET 구매혜택
- 광고 Credit과 유료 기능 이용혜택
- Referral Activity Badge와 우수 추천자 Benefit

클릭만으로 지급하지 않는다. 이메일 인증 완료를 기본 조건, Onboarding 완료를 추가 조건, 검증된 First Transaction을 성과 조건으로 검토할 수 있다. 정확한 금액, 비율, 상한과 기간은 별도 정책에서 정한다.

### 피추천인 Welcome Benefit 후보

- Welcome Credit 또는 Point
- AI Business Diagnosis와 맞춤 Opportunity 추천
- ACADEMY 체험·할인과 MARKET 첫 구매 혜택
- 판매자 초기 혜택과 광고 체험 Credit
- 기타 BIZAITO 서비스 체험혜택

Landing에서 Benefit의 내용, 조건, 유효기간, 취소 가능성과 일반 가입과의 차이를 명확히 알린다.

### Credit과 Point 구분

BIZAITO Credit은 향후 ACADEMY, MARKET, 광고와 유료 서비스의 내부 결제수단 후보로 검토한다. Credit과 Point는 현금성, 회계·세무 처리, 사용처, 환불, 양도, 소멸과 유효기간이 다를 수 있으므로 같은 개념으로 확정하지 않는다.

### Direct Referral 1단계

경제적 Reward는 `A → B` 직접추천 1단계만 기본 인정한다. `A → B → C → D`에서 하위 추천인의 활동에 대해 상위 추천자가 계속 보상받는 다단계형 구조는 제외한다. 변경 검토 시 다단계판매를 포함한 별도 법률 검토와 명시적 승인이 필요하다.

### Reward 상태와 검증

```text
PENDING → QUALIFIED → APPROVED → PAID / CREDITED
        ↘ REJECTED / CANCELLED / REVERSED
```

- 가입만으로 즉시 확정하지 않고 검증기간, 이메일 인증, Onboarding과 실제 거래 조건을 둘 수 있다.
- 거래 취소, 환불, 결제취소, 부정거래 또는 조건 위반 시 Reward를 CANCELLED 또는 REVERSED로 전환할 수 있다.
- 취소·회수 조건과 이의제기 절차를 약관 및 Referral Policy에 명시한다.
- 상태 변경은 권한을 제한하고 근거, 처리자와 시각을 감사 가능하게 보존한다.

### Referral Activity Badge

Referral Badge는 추천 활동과 플랫폼 기여를 나타내는 Activity Badge로 관리한다. `PRO`, `PROFESSIONAL`, `VERIFIED PRO`, `EXPERT`, `MASTER` 같은 전문역량·교육·실적 등급과 혼동시키지 않는다. `AMBASSADOR` 등 명칭과 기준은 추후 확정하며 Badge 자체가 경제적 수익이나 전문성을 보증하지 않게 한다.

### KPI

- Referral 가입전환율, 인증완료율과 Onboarding 완료율
- First Action 및 First Transaction 전환율
- Referral CAC, Reward Cost와 Referral Revenue
- 30일 Retention과 추천회원 거래액
- 부정추천률과 Reward 취소·회수율
- Kakao, SMS, Email, Facebook, X, LinkedIn, Copy Link 등 채널별 전환율

### ADMIN 정책 확장

향후 ADMIN에서 Campaign, 추천자, Reward Rule, 피추천인 Benefit, 승인, Fraud Review, 취소·회수, 기간, 예산, 전환율, CAC와 매출/ROI를 관리할 수 있게 한다. 혜택 금액과 조건은 코드에 하드코딩하지 않고 버전이 있는 정책값과 승인 이력으로 관리한다.

### 법무·세무·회계 Gate

- 현금성 Reward와 Credit/Point 성격
- 세무처리, 지급자료, 환불, 유효기간과 소멸
- 광고·추천 표시, 개인정보와 제3자 제공
- 부정거래와 다단계판매 관련 위험

최신 법령·정책과 전문가 검토 전에 법률·세무 판단이나 지급 규칙을 코드로 확정하지 않는다. 유료 광고, 제휴 Referral과 일반 회원 공유를 혼동시키지 않으며 보상 조건을 숨기지 않는다.

## 11. 모듈 경계

향후 구현은 다음 경계를 기본으로 한다.

```text
referral
social-share
landing
attribution
campaign
reward
referral-analytics
abuse-detection
```

- 각 기능은 독립적으로 수정, 비활성화, 삭제 및 복구할 수 있어야 한다.
- Landing은 화면과 CTA 조립, Attribution은 귀속 규칙, Analytics는 집계, Abuse Detection은 위험 판단을 담당한다.
- Campaign과 Reward의 상태 및 권한을 기본 Referral Link와 섞지 않는다.
- 실제 DB 구조, RLS, 인덱스, 보유 기간과 감사 로그는 해당 Phase의 별도 migration 검토에서 확정한다.

## 12. LESSON 07 경계

현재 LESSON 07에는 다음 최소 경계만 적용한다.

- 회원가입은 짧게 유지한다.
- Auth 성공 이후 안전한 내부 Context 복귀를 후속 구현할 수 있도록 Auth와 Referral 책임을 분리한다.
- 현재 Auth UI, Auth Foundation migration과 프로필 역할 구조를 Referral 목적으로 변경하지 않는다.
- Referral Link, Social API, Attribution 저장, Campaign, Reward, Dashboard와 Abuse Detection을 구현하지 않는다.

## 13. 단계별 구현 계획

| Phase | 목적 | 범위 |
|---|---|---|
| Requirements / Policy | 규칙과 책임 확정 | Route 검토, 이벤트 정의, 개인정보·법무·세무·플랫폼 정책 검토 |
| Core Content Share | 안전한 콘텐츠 공유 | canonical·Open Graph, Web Share/링크 복사, Context Landing |
| Network Growth | 회원 Referral 측정 | Referral Link, Attribution, Campaign, Dashboard, Abuse Detection |
| Reward Policy / Ledger | 양면 혜택과 상태 검증 | Direct Referral, Benefit 정책, Reward 상태, Fraud Review, 취소·회수, 법무·세무·회계 Gate |
| Transaction Growth | 검증된 거래 전환 | First Purchase/Sale, 환불·취소 반영, 별도 승인된 Credit/Point/Reward |
| Growth Intelligence | 품질 고도화 | 채널·Landing 성과 분석, 설명 가능한 추천 최적화 |

각 Phase는 기존 안정 checkpoint를 훼손하지 않고 요구사항, 보안·개인정보 영향, 테스트, 운영 및 롤백 계획을 승인한 뒤 시작한다. Production 반영은 별도 배포 승인을 거친다.
