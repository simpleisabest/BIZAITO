# BIZAITO AI BUSINESS AUTOMATION & SAAS EXPANSION

## 1. 목적과 범위

BIZAITO(비자이토)의 장기 사업 방향은 반복 업무를 디지털 시스템과 AI로 자동화하고, 초기 구축비·사용료·거래수수료·관리비를 조합할 수 있는 **AI Business Automation Platform**으로 확장하는 것이다.

이 문서는 BIZAITO 본 서비스의 Product Requirements가 아니라 운영 안정화 이후 검증할 별도 Business Expansion Backlog다. 후보를 기록했다는 사실은 개발·출시·수익성 또는 법적 적합성이 승인되었다는 의미가 아니다. 현재 LESSON 07 Auth와 기존 MVP 범위를 확장하지 않는다.

## 2. 사업 후보 Backlog

모든 항목의 초기 상태는 `DISCOVERY`이며 우선순위와 구현 여부는 고객 검증 후 변경한다.

| No. | 사업 후보 | No. | 사업 후보 |
| ---: | --- | ---: | --- |
| 01 | 홈페이지 제작 자동화 | 26 | AI 문서작성 |
| 02 | 랜딩페이지 | 27 | 콘텐츠 자동화 |
| 03 | 예약 시스템 | 28 | 숏폼 제작관리 |
| 04 | 상담/문의 CRM | 29 | SNS 운영관리 |
| 05 | 자동견적 | 30 | 리뷰관리 |
| 06 | 전자계약 | 31 | 채용관리 |
| 07 | 거래문서 | 32 | Freelancer 관리 |
| 08 | 청구/결제 | 33 | 직원교육 |
| 09 | 회원제 사이트 | 34 | Franchise 관리 |
| 10 | 온라인 교육 LMS | 35 | 기자단 플랫폼 |
| 11 | 자격/인증 플랫폼 | 36 | Influencer Platform |
| 12 | 전문가 플랫폼 | 37 | 공동구매 |
| 13 | 프로젝트 매칭 | 38 | 부동산 Lead CRM |
| 14 | Marketplace | 39 | 학원관리 |
| 15 | SaaS 판매 플랫폼 | 40 | 협회/단체관리 |
| 16 | 광고 플랫폼 | 41 | 행사/세미나 |
| 17 | Affiliate System | 42 | 지원사업 관리 |
| 18 | Referral System | 43 | Customer Portal |
| 19 | Point/Coupon/Loyalty | 44 | 업무승인 Workflow |
| 20 | CRM Marketing | 45 | Agency Operating System |
| 21 | Retargeting | 46 | Business Dashboard |
| 22 | Funnel Analytics | 47 | 자동 Data Report |
| 23 | AI 상담원 | 48 | White-label SaaS |
| 24 | AI 영업비서 | 49 | Vertical Micro-SaaS |
| 25 | AI 견적비서 | 50 | AI 업무자동화 구축대행 |

개별 후보는 향후 다음 필드로 관리한다.

```text
STATUS
PRIORITY
TARGET CUSTOMER
PAIN POINT
BUSINESS MODEL
REVENUE MODEL
REUSABLE MODULE
LEGAL RISK
BUILD COST
VALIDATION STATUS
```

권장 상태는 `DISCOVERY → CUSTOMER_VALIDATION → PILOT → PAID_PILOT → STANDARDIZING → PRODUCT_CANDIDATE → ACTIVE`이며, 중단 후보는 `ON_HOLD` 또는 `REJECTED`로 남겨 판단 근거를 보존한다.

## 3. 사업 우선순위

| 우선순위 | 범위 | 진입 조건 |
| --- | --- | --- |
| A | BIZAITO 본 서비스 완성 및 운영 | 현재 최우선 |
| B | AI 홈페이지 제작대행 | BIZAITO 운영 안정화와 사업 승인 |
| C | 예약·상담·CRM 자동화 | 실제 유료 고객의 반복 수요 |
| D | 교육·LMS | 교육 운영과 환불·권한 정책 검증 |
| E | 회원·인증·Badge·온라인 증명서 | 발급·검증·오인 방지 정책 확정 |
| F | 견적·계약·결제 자동화 | 결제·계약·세무·보안 Gate 통과 |
| G | Marketing·Funnel·Retargeting 자동화 | Consent와 분석 정책 검증 |
| H | 업종별 Vertical Micro-SaaS | 특정 업종의 반복 유료 수요 |
| I | SaaS Marketplace | Creator 심사·결제·정산·지원 체계 확보 |

50개 후보를 병렬 개발하지 않는다. 하위 Priority가 상위 Priority의 인력, 보안, 운영 안정성과 고객 지원을 훼손하면 시작하지 않는다.

## 4. One-off에서 Recurring으로

```text
고객 문제 발견 → 직접 구축 → 고객 사용 → 반복 요구 확인
→ 공통 Module 추출 → Template → Starter Kit → SaaS
→ Subscription → White-label → Marketplace
```

일회성 고객 요청을 즉시 공통 제품에 넣지 않는다. 유사한 요구가 반복되고 유지비·보안·법무·지원 비용까지 감당할 수 있을 때 제품화한다.

## 5. 수익모델

- 초기 구축비와 기능 추가비
- 월 유지관리비와 Automation 관리비
- SaaS 월·연 구독
- 거래·판매·중개 수수료
- 광고수익
- 교육비와 인증·발급비
- AI Credit
- Analytics Report 및 SEO/GEO/AEO 관리
- White-label License
- Enterprise 계약

각 사업은 가치 제공, 원가, 환불, 세무, 지원 책임과 고객 데이터 처리 범위를 검토해 적합한 수익원만 선택한다. 수익원을 문서에 기록했다는 이유로 가격이나 과금이 승인된 것으로 보지 않는다.

## 6. 재사용 가능한 Core Module 후보

```text
AUTH          USER          PROFILE       ROLE
PERMISSION    ORGANIZATION  CRM           LEAD
FORM          BOOKING       ORDER         PAYMENT
SUBSCRIPTION  CONTRACT      DOCUMENT      CONSENT
NOTIFICATION  REFERRAL      POINT         COUPON
BADGE         CERTIFICATE   PROJECT       MARKET
REVIEW        ANALYTICS     FUNNEL        ADMIN
AUDIT         AI            AUTOMATION
```

이는 목표 경계 목록이며 현재 BIZAITO 코드를 범용 Framework로 리팩터링하라는 요구가 아니다. 실제로 여러 유료 고객에서 반복 사용되고 독립 보안·테스트·버전 정책을 정의할 수 있는 기능부터 BIZAITO 본체와 분리된 Package 또는 Service로 추출한다.

## 7. Vertical SaaS와 최초 고객 검증

범용 SaaS 하나로 모든 업종을 해결하지 않는다. 교육·강사, 학원, 마케팅대행사, 전문가, 컨설팅, 소상공인, 부동산, 프랜차이즈, 협회·단체, 콘텐츠 제작사와 기업교육 등 실제 유료 수요가 검증된 업종을 중심으로 Vertical SaaS를 검토한다.

장기렌트·렌터카 조직의 `MASTER → COMPANY/BRANCH → SALES PERSON → Microsite → Lead → CRM → Quote/Contract → Analytics` 흐름을 연결하는 **BIZAITO Sales Microsite SaaS / Sales OS**를 `HIGH PRIORITY PRODUCT CANDIDATE`로 둔다. 이는 Backlog 내 검증 우선순위이며 개발 승인이 아니다. BIZAITO 완성·운영 안정화, 고객 인터뷰와 Pilot 고객 확보 전에는 구현하지 않으며 상세 Positioning, Architecture, Pilot과 KPI는 `SALES_MICROSITE_SAAS.md`를 따른다.

```text
고객 확보 → 실제 업무 관찰 → Pain Point 확인 → 구축
→ 실제 사용 → 결제 → 반복 요구 확인 → Productization 판단
```

가능하면 첫 5~10개 유료 고객 프로젝트의 사용·지원·변경 데이터를 통해 공통 요구를 찾는다. 고객 수만 채우지 않고 실제 사용 빈도, 지불 의사, Retention, 지원비와 재판매 가능성을 함께 확인한다.

## 8. BIZAITO Ecosystem과 PRO 수익화

```text
BIZAITO ACADEMY → AI/Codex/SaaS 교육
→ PROFESSIONAL / VERIFIED PRO / EXPERT / MASTER
→ PRO Profile → PROJECTS → 실제 고객 프로젝트
→ Website/SaaS/Automation 제작 → MARKET 판매
→ PAYMENT → BIZAITO 수수료 → SETTLEMENT
→ REVIEW → PROJECT 실적 → PRO 신뢰도 강화 → 더 큰 PROJECT
```

초기 대표 프로젝트는 BIZAITO 운영팀이 직접 수행해 품질·견적·계약·검수·운영 표준을 만든다. 이후 고객 확보, PROJECTS 등록, 검증된 PRO 참여, 계약, 제작, 검수, 결제, 정산, 평가와 Portfolio로 확장해 운영팀이 모든 제작을 담당하는 병목을 피한다.

교육생과 PRO는 `교육 → Skill → Badge/Certificate → Profile → Portfolio → Project → 제작·판매 → 수익 → 실적 → 상위 등급`으로 연결할 수 있다. 등급과 인증은 실제 검증 기준을 갖추고 금전 지불만으로 획득하지 못하게 한다.

## 9. SaaS Creator Economy

향후 검증된 Creator가 SaaS를 BIZAITO MARKET에 등록할 수 있는 구조를 검토한다.

```text
Creator → SaaS 등록 → 심사 → Product Page → Trial/Demo
→ 구매/구독 → Payment → BIZAITO Commission
→ Creator Settlement → Review → Update
```

Creator 신원·권리·보안·지원·업데이트 책임, 환불, 구독, 장애, 데이터 이전과 판매 중단 정책이 마련되기 전에는 Marketplace를 열지 않는다.

## 10. White-label 전략

검증된 Vertical SaaS는 `BIZAITO Engine → Customer Brand → Customer Domain → Customer Settings → Subscription` 구조의 White-label 후보가 될 수 있다. Tenant Isolation, 고객별 암호화·권한·Secret·Backup·삭제·장애 격리가 검증되기 전 성급하게 Multi-tenant화하지 않는다.

## 11. Automation, Analytics와 AI Agent

AI Business Automation 구축대행은 `입력 → AI 판단·분류 → DB → Workflow → 승인 → 문서 → 결제 → 알림 → Report`를 고객 업무에 맞게 연결하는 독립 상품으로 검토한다. AI가 단독으로 중요 결정을 확정하지 않으며 권한, 설명, 사람 승인과 Audit을 위험도에 맞게 둔다.

Analytics 유료상품은 방문, 유입, 행동, Funnel, 이탈, 상담, 계약, 결제와 재구매를 Dashboard 및 Report로 제공할 수 있다. 관측 데이터, AI 추론과 검증 방법을 명확히 구분하고 Consent·보관·접근·삭제 정책을 고객별로 적용한다.

AI 상담원, 영업비서, 견적비서, 콘텐츠비서, 교육비서, 고객관리비서와 분석비서는 실제 수요가 있는 업무 Workflow 안에서만 검토한다. 챗봇 자체보다 원본 데이터, 업무 상태, 승인, 후속 행동과 성과 연결을 우선한다.

## 12. 사업 선택 기준

새 사업은 다음 질문으로 평가하고 결과를 Backlog에 기록한다.

- 실제 고객 Pain Point와 지불 의사가 있는가?
- 문제가 반복되며 자동화할 수 있는가?
- 검증된 Core Module을 안전하게 재사용할 수 있는가?
- 월 반복매출이 가능하고 고객당 유지비가 감당 가능한가?
- 법률·세무·보안·개인정보 위험을 관리할 수 있는가?
- 다른 고객 또는 업종에 반복 판매할 수 있는가?
- BIZAITO 본 서비스와 기존 고객 운영을 훼손하지 않는가?

점수가 낮거나 증거가 부족한 사업은 우선순위를 낮추거나 중단한다.

## 13. 실행 원칙과 Gate

```text
Build → Launch → Measure → Learn → Improve → Standardize → Automate → Scale
```

기능 수가 아니라 고객 성과, 반복 사용, 운영 가능성과 수익성을 기준으로 한다. 각 후보는 고객 검증, Paid Pilot, 개인정보·보안·법률·세무 검토, 독립 환경, Backup·Rollback과 지원 책임이 준비된 뒤 다음 상태로 이동한다.

현재 금지 범위는 신규 SaaS·Starter Kit·Payment·Multi-tenant 구현, BIZAITO Auth 또는 DB 변경, Production 작업이다. 이 문서는 현재 Product Backlog에 자동으로 개발 티켓을 생성하지 않는다.
