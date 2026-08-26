# BIZAITO AUDIENCE / FUNNEL ANALYTICS ENGINE

## 문서 지위와 범위

이 문서는 BIZAITO의 Audience, Retargeting, Funnel Analytics와 AI Exit Analysis에 대한 공식 향후 요구사항 및 개념 데이터 설계다. `PROJECT_PLAN.md`, `MEMBER_GROWTH_ENGINE.md`, `MEMBER_ENGAGEMENT_ENGINE.md`와 `COMPLIANCE_CHECKLIST.md`를 함께 적용한다.

현재 LESSON 07 Auth 범위를 확대하지 않는다. Production Pixel, 외부 광고계정, 개인정보 수집, DB migration과 실제 Retargeting은 동의·법무·보안 정책과 구현 Phase가 승인되기 전 실행하지 않는다.

## 1. Engine 연결 구조

```text
AUDIENCE ENGINE + RETARGETING ENGINE + GROWTH ENGINE
  + ENGAGEMENT ENGINE + OPPORTUNITY ENGINE + TRANSACTION ENGINE
```

각 Engine은 독립적으로 변경·중단·복구할 수 있어야 하며 중앙 Event Taxonomy와 명시적 데이터 계약으로만 연결한다. 분석 데이터가 서비스의 권한·거래 원장을 대신하지 않는다.

## 2. First-party Event Tracking과 Event Taxonomy

BIZAITO 자체 Event Tracking Layer를 먼저 설계하고 이벤트 이름, 의미, 발생 조건, 속성 schema, 동의 목적, 소유 모듈과 버전을 중앙 Taxonomy에서 관리한다.

초기 이벤트 후보:

```text
page_view, session_start, landing_view, navigation_click, cta_click
search, filter_used, content_view, scroll_depth, outbound_click
signup_start, signup_step, signup_abandon, signup_complete, email_verified, login
onboarding_start, onboarding_complete, profile_start, profile_complete
academy_view, project_view, market_view, market_product_view
checkout_start, checkout_abandon, purchase
tool_view, news_view, pro_view
referral_landing_view, social_share, save, follow
reward_qualified, reward_approved, reward_reversed
```

이 목록은 구현 확정 schema가 아니다. 각 이벤트는 중복·누락·의미 변경을 막기 위해 Taxonomy 승인 후 사용한다.

### 공통 Event Envelope 후보

- `event_id`, `event_name`, `event_version`, `occurred_at`
- `anonymous_visitor_id` 또는 허용된 `member_id`
- `session_id`
- `page_type`, 내부 `content_id`, `category_id`
- `source`, `medium`, `campaign`, `landing_type`, `referral_channel`
- `device_class`, `browser_family`, 제한된 성능 구간
- `consent_purpose`, `consent_version`
- 허용된 이벤트별 properties

서버 원장 이벤트와 브라우저 행동 이벤트를 구분하고 purchase, email_verified 같은 중요 전환은 검증된 서버 상태를 기준으로 한다. event ID와 idempotency로 중복 집계를 방지한다.

## 3. 개인정보 최소수집

이벤트에 다음 원문을 넣지 않는다.

- 비밀번호와 인증코드
- 주민등록번호
- 카드번호와 계좌번호
- 입력 폼의 자유서술 개인정보
- 민감정보 원문
- 인증 토큰, session token과 비밀키

가능하면 내부 ID, session ID, content ID와 category ID를 사용한다. URL과 referrer에서 query, fragment와 개인정보를 정제한 뒤 기록한다.

로그인 전 anonymous visitor와 로그인 후 member의 연결은 별도 동의, 목적, 보유기간과 철회 정책을 승인한 경우에만 수행한다. 결합하지 않아도 Essential/Auth 기능이 정상 동작해야 한다.

## 4. Consent Management와 Consent Gate

공식 문서 버전, 동의 증빙과 마케팅 동의의 변경·철회 기준은 `TERMS_PRIVACY_CONSENT_SYSTEM.md`를 함께 따른다.

Tracking 목적을 최소한 다음과 같이 분리한다.

| 목적 | 예시 | 기본 원칙 |
|---|---|---|
| Essential | 보안, 인증 상태, 요청 무결성 | 서비스 제공에 필요한 최소 범위 |
| Analytics | 집계형 이용·Funnel 분석 | 필요한 동의 및 정책에 따라 실행 |
| Personalization | 관심 기반 추천 | 별도 목적과 설명 제공 |
| Advertising | 외부 광고·Retargeting | 명시적 정책과 Consent Gate 적용 |

- 비필수 Analytics, Personalization과 Advertising tracker는 필요한 동의 전 실행하지 않는다.
- 회원가입 마케팅 수신동의와 웹 분석·광고 추적 동의를 동일한 동의로 간주하지 않는다.
- 동의 목적, 버전, 상태, 고지문 버전, 획득·변경·철회 시각과 출처를 기록할 수 있게 한다.
- 철회 시 이후 수집과 외부 전달을 중단하고 기존 데이터 처리·삭제 정책을 적용한다.
- Consent 판단 실패 시 비필수 tracker를 실행하지 않는 fail-closed 원칙을 사용한다.

## 5. External Pixel / Tag Layer

Google 계열, Meta 계열과 향후 실제 사용하는 플랫폼의 Pixel/Tag는 페이지 컴포넌트에 직접 흩뿌리지 않는다.

- 중앙 Tracking Adapter / Tag Layer가 Consent, 환경, 허용 이벤트와 전달 속성을 검사한다.
- Adapter별 활성화, 비활성화, 테스트와 롤백이 가능해야 한다.
- Production과 Local/Test 설정을 분리하고 테스트 이벤트가 운영 지표에 섞이지 않게 한다.
- 외부 플랫폼에는 필요한 최소 정보만 보내며 raw member ID, 이메일 등 직접 식별자를 기본 전송하지 않는다.
- 실제 설치 시점에 각 플랫폼의 최신 공식 문서, 동의 모드, 개인정보 및 광고 정책을 확인한다.

## 6. Audience Segment

후보 Segment:

```text
NEWS_VISITOR, TOOLS_VISITOR, ACADEMY_INTEREST, PROJECT_INTEREST
PRO_INTEREST, MARKET_INTEREST, PRODUCT_VIEW_NO_PURCHASE
SIGNUP_STARTED_NOT_COMPLETED, EMAIL_NOT_VERIFIED
ONBOARDING_NOT_COMPLETED, RETURNING_VISITOR, HIGH_INTENT_VISITOR
```

- 각 Segment는 포함·제외 조건, 평가 기간, 만료, 근거 이벤트와 consent purpose를 가져야 한다.
- signup 완료 시 가입 유도 Segment에서 제외한다.
- purchase 완료·취소·환불 상태를 구분하고 같은 구매 유도 Segment에서 제외하거나 허용된 다음 Context로 이동한다.
- 민감정보 기반 Segment, 차별적 Segment와 설명할 수 없는 HIGH_INTENT 판정을 금지한다.
- Segment 변경은 감사 가능해야 하며 외부 광고 Audience 동기화와 내부 개인화를 분리한다.

## 7. Funnel Engine

주요 Funnel 후보:

- **회원:** HOME → Sign Up CTA → Sign Up Start → Email Verification → Onboarding → Profile Complete → First Action
- **ACADEMY:** Landing → Course View → Apply → Checkout → Payment
- **MARKET:** Landing → Product View → Checkout → Payment
- **PROJECTS:** Landing → Project View → Apply → Contract

각 단계에서 방문자, 진행자, 전환자, 이탈자, Conversion Rate와 Drop-off Rate를 계산할 수 있게 한다. Funnel 정의에는 대상 집단, 시작·완료 조건, 순서, 허용 시간, 중복 처리, 제외 조건과 버전을 포함한다.

아직 존재하지 않는 Checkout, Payment, Contract 기능은 이벤트나 전환이 구현된 것으로 간주하지 않는다.

## 8. Exit / Abandonment Analysis

이탈을 페이지, Funnel 단계, CTA 전후, 가입·결제 단계, Device, Source, Landing, Campaign과 Referral Channel별로 분석할 수 있게 한다.

추가 행동 신호 후보:

- scroll depth와 CTA click
- form start와 필드명이 아닌 검증 오류 유형
- repeated error
- 정제된 navigation path
- page performance 구간
- session duration

`signup_abandon`과 `checkout_abandon`은 즉시 단정하지 않고 정의된 시간 경과와 완료 이벤트 부재를 기준으로 계산한다.

### 관측 사실과 추정 원인

AI Exit Analysis는 항상 다음을 분리한다.

1. **관측 사실:** 측정값, 분모, 기간과 비교 기준
2. **이상징후:** 통계·운영 기준을 벗어난 변화
3. **추정 원인:** 가능한 설명이며 사실이 아님
4. **신뢰수준:** 데이터 품질과 근거 강도
5. **검증 방법:** 전달률 확인, 재발송률, A/B Test, 설문 또는 오류 재현

AI가 Pixel/Event만으로 사용자의 심리나 의도를 사실처럼 표현하지 않는다.

## 9. Exit Survey와 UX Analytics

고가치 Funnel에서만 가격, 정보 부족, 신뢰 부족, 복잡한 절차, 현재 필요 없음, 오류, 기타 등의 짧은 선택형 Exit Survey를 검토한다.

- 과도한 popup, 반복 노출과 진행 방해를 피한다.
- 자유서술은 기본값으로 두지 않고 도입 시 개인정보 정제와 보관정책을 별도 검토한다.
- Heatmap, Scroll Map, Click Map과 Session Replay는 별도 승인 기능이다.
- Session Replay 도입 전 민감 입력 완전 차단, DOM·네트워크 데이터 마스킹, 동의, 보관기간, 접근권한과 공급자 검토를 완료한다.

## 10. AI Funnel & Exit Report

향후 ADMIN 주간 성장 분석은 다음 집계 후보를 제공한다.

- 신규·재방문자와 회원가입 전환율
- 유입 Source 및 전환 Landing
- 페이지·Funnel 단계별 이탈률
- Device, Campaign과 Referral별 차이
- 전주 대비 변화

AI 분석 출력은 관측 사실, 이상징후, 추정 원인, 신뢰수준, 검증 방법, 개선 우선순위와 예상 영향범위를 구분한다. 원본 지표와 기간을 함께 표시하고 AI 요약만으로 운영 결정을 강제하지 않는다.

## 11. Priority Alert

회원가입 전환율 급락, 결제 이탈률 급증, 특정 브라우저 오류, Landing 이탈과 Campaign 비정상 Traffic을 ADMIN에 알릴 수 있게 한다.

- 기준값, 비교 기간, 최소 표본, 심각도와 재알림 간격을 설정한다.
- 작은 표본과 데이터 지연을 급격한 악화로 오인하지 않게 한다.
- Alert는 자동 수정이나 자동 광고 증액을 수행하지 않고 원인 분석과 관리자 확인으로 연결한다.

## 12. Attribution

유입 Source 후보는 Direct, Organic Search, AI Search, Social, Referral, Email, Paid Ads, Academy Campaign, Partner와 Member Referral이다.

- first-touch, last-touch, campaign, landing과 conversion을 분리할 수 있게 한다.
- Referral attribution은 `MEMBER_GROWTH_ENGINE.md`의 이벤트와 연결한다.
- Member Referral, 일반 Referral, Partner와 Paid Ads를 동일 Source로 합치지 않는다.
- Attribution Window, cross-device 연결과 anonymous/member 결합은 동의·개인정보 정책 후 확정한다.
- 전환은 검증된 가입, 인증, First Action과 Transaction 이벤트를 기준으로 한다.

## 13. Retargeting Flow

```text
Visitor → Event → Interest Segment → Exit → Retargeting
  → Context Landing → Return → Sign Up → Onboarding
  → Opportunity → Transaction
```

- Advertising 동의가 없으면 외부 Retargeting tracker와 Audience 전달을 실행하지 않는다.
- 외부 플랫폼에 전달하는 정보는 최소화하고 내부 상세 행동 이력을 그대로 내보내지 않는다.
- 회원가입·구매·상태 변경 시 제외 Segment를 우선 갱신한다.
- 빈도 제한, 민감 카테고리 제외, 기간 만료와 사용자의 광고 선택권을 둔다.
- Retargeting 성과와 Organic, AI Search, Social, Official Invitation 및 Member Referral 성과를 구분한다.

## 14. Referral / Growth / Engagement 연결

Referral 흐름은 Social Share → Official BIZAITO Invitation → Context Landing → Event Tracking → Sign Up → Verification → First Action → Transaction으로 연결한다.

Event Taxonomy는 Growth의 유입·가입, Engagement의 저장·팔로우·재방문, Opportunity의 다음 행동과 Transaction의 검증된 전환을 공통 언어로 연결한다. 분석 계층은 각 Engine의 원본 상태를 복제하거나 변경하지 않고 승인된 이벤트와 집계만 소비한다.

Referral은 Share, Landing Visit, Sign Up Start/Complete, Email Verified, Onboarding, First Action, First Transaction과 Reward Qualified를 구분한다. 경제적 Reward 원장은 분석 이벤트가 아니라 승인된 정책과 거래 상태를 기준으로 하며 채널별 전환율, Referral CAC, Reward Cost, Revenue, 30일 Retention과 부정추천률을 집계할 수 있게 한다.

## 15. ADMIN Dashboard

향후 ADMIN은 Traffic, Acquisition, Funnel, Drop-off, Retention, Referral, Campaign, Conversion과 Revenue를 구성할 수 있다.

빠르게 답해야 할 질문:

- 사람들이 어디서 나가는가?
- 어떤 유입이 검증된 거래로 연결되는가?
- 어떤 페이지를 우선 개선해야 하는가?

Dashboard는 권한 제한, 집계 기준, 데이터 최신 시각, 누락·지연과 표본 부족을 표시한다. 개인 사용자의 상세 행동 추적 화면을 기본 제공하지 않는다.

## 16. Data Retention과 Security

- raw event, 집계, consent와 audit 데이터의 보관기간을 분리한다.
- raw event 무기한 보관을 기본값으로 하지 않는다.
- 목적 만료, 철회, 탈퇴와 법적 보존 요구에 따른 삭제·익명화 정책을 둔다.
- 직접 식별자는 최소화하고 가명화·집계 가능성을 우선한다.
- ADMIN 접근은 최소 권한, 감사 로그와 민감 집계 보호를 적용한다.
- event ingestion은 schema 검증, 크기 제한, rate limit, 위조 방지와 idempotency를 적용한다.
- 외부 공급자와 데이터 위치, 위탁, 재전송, 삭제 지원과 보안 사고 절차를 검토한다.

## 17. File Architecture

```text
analytics/
events/
tracking/
consent/
attribution/
audiences/
retargeting/
funnels/
reports/
experiments/
```

하나의 거대한 analytics 파일로 만들지 않는다. Taxonomy, 수집, 동의, 외부 Adapter, Segment, Funnel, Report와 Experiment를 독립적으로 수정·비활성화·삭제·복구할 수 있게 한다.

## 18. LESSON 07 경계

- 현재 Auth UI와 짧은 가입 흐름을 유지한다.
- 마케팅 수신동의와 Tracking/Advertising 동의를 무조건 합치지 않는 요구사항만 보존한다.
- Event Tracking, Consent UI/저장, Pixel, Segment, Funnel, Retargeting, Exit Survey와 AI Report를 구현하지 않는다.
- Auth Foundation migration, 프로필 역할, Production DB와 외부 광고계정을 변경하지 않는다.

## 19. 단계별 구현 계획

| Phase | 목적 | 범위 |
|---|---|---|
| Governance / Taxonomy | 측정 의미와 정책 확정 | Event Taxonomy, consent purpose, 금지 데이터, 보존·삭제, DPIA/법무 검토 |
| First-party Analytics | 동의 기반 최소 측정 | Event Adapter, schema validation, 기본 Funnel과 품질 모니터링 |
| Audience / Attribution | 유입·관심 분석 | Source, Referral, Segment lifecycle, 제외 규칙, ADMIN 집계 |
| Retargeting | 승인된 외부 연결 | Consent Gate, Tag Adapter, 최소정보 Audience sync, frequency control |
| Intelligence | 설명 가능한 분석 | AI Funnel/Exit Report, Priority Alert, 검증 workflow와 Experiment |

각 Phase는 별도 데이터 설계, migration, 권한/RLS, 법무·개인정보 검토, 테스트, 운영·롤백 계획과 Production 승인을 거친다.
