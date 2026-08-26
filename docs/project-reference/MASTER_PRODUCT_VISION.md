# BIZAITO MASTER PRODUCT VISION

## 1. 문서 지위와 적용 범위

이 문서는 BIZAITO의 장기 Product Vision과 AI Business OS Architecture의 Single Source of Truth다. 기존 BIZAITO를 대체하는 신규 프로젝트를 정의하지 않는다. 현재 구축된 Foundation을 안정화하고 실제 고객·데이터·거래 검증에 따라 Intelligence Layer를 점진적으로 결합한다.

이 Vision은 현재 공개 HOME 카피의 즉시 변경, 기존 기능의 전면 재개발 또는 현재 개발 Lesson의 범위 확대를 의미하지 않는다. 구체적인 구현 요구사항은 `PROJECT_PLAN.md`, 사업 후보는 `BUSINESS_AUTOMATION_BACKLOG.md`, 법률·보안·결제 정책은 각 전문 문서가 담당한다.

## 2. 최상위 Product Definition

> BIZAITO는 상품과 서비스를 분석하고, 적합한 고객을 데이터에서 찾아내며, AI가 마케팅·판매 퍼널을 설계하고, 전문가·SaaS·Agent·거래까지 연결하는 AI Business OS다.

핵심 브랜드 철학은 다음과 같다.

> AI를 파는 회사가 아니라, AI로 팔리게 만드는 회사.

BIZAITO를 AI 도구 소개, SaaS 판매, 전문가 또는 교육 플랫폼 중 하나로 제한하지 않는다. 이 서비스들은 AI Business OS의 사용자 접점이자 서비스·거래 Layer다. 위 문구는 내부 MASTER Vision이며 별도 브랜드 검토 없이 공개 HOME 전체 카피를 변경하지 않는다.

## 3. Core Business Loop

```text
DATA
  → MATCH
  → FUNNEL
  → MARKETING / CONTENT
  → SALES / CRM
  → TRANSACTION
  → DATA
```

사용자 행동과 거래에서 생성된 Relationship Data가 고객·상품 추천, Matching, Lead Scoring, Funnel, Marketing, 재구매 예측과 PRO Matching의 품질을 다시 개선하는 순환구조를 목표로 한다.

## 4. Layer Architecture

### Experience Layer

- HOME
- Global Search
- AI Chatbot / AI Business Copilot
- MY BIZAITO

### Service Layer

- TOOLS
- NEWS
- ACADEMY
- PRO
- PROJECTS
- MARKET

### Business Intelligence Layer

- BIZAITO DATA
- BIZAITO DATA Discovery & Retention Engine
- BIZAITO MATCH
- BIZAITO FUNNEL
- BIZAITO CONTENT
- BIZAITO CRM

### Orchestration Layer

- BIZAITO AI Business Builder
- BIZAITO AI Sales Engine

### Trust / Transaction Layer

- AUTH
- CONSENT
- COMPLIANCE
- PAYMENT
- CONTRACT
- SETTLEMENT
- AUDIT

각 Engine은 독립적으로 제품화할 수 있는 경계를 갖되 하나의 Business Workflow로 조합할 수 있어야 한다. 특정 Engine의 미완성을 이유로 기존 Experience·Service Layer를 폐기하거나 전면 재개발하지 않는다.

## 5. 기존 BIZAITO Foundation과의 연결

HOME, TOOLS, NEWS, ACADEMY, PRO, PROJECTS, MARKET, Auth, Social Login, Consent, Global Search, Chatbot, MY BIZAITO, 회원가입 Funnel, Analytics, Referral 및 Advertising 방향을 유지한다.

- HOME·Search·Chatbot은 발견과 Business Intent 입력 접점이다.
- ACADEMY는 학습·평가·PRO·제작자 성장 경로다.
- PRO·PROJECTS는 전문가 Matching과 실행 접점이다.
- MARKET은 SaaS·Agent·Template·Automation·Digital Product의 거래 접점으로 확장 가능하다.
- MY BIZAITO는 상품, 고객, Funnel, Content, Lead, CRM, Project, Sales, Market, Agent와 Analytics를 연결하는 개인 Business Control Center로 발전한다.
- Auth·Consent·Payment·Audit은 Intelligence보다 먼저 신뢰와 거래 안전성을 보장한다.

현재 구현되지 않은 기능과 데이터를 화면에서 작동하는 것처럼 표시하지 않는다.

## 6. BIZAITO DATA Strategy

BIZAITO DATA는 연락처 목록이 아니라 **누가 누구에게 무엇을 팔 수 있는가**를 판단하기 위한 Business Data Infrastructure다.

향후 후보는 전국 사업체, 업종·지역별 업체와 매장, 온라인 쇼핑몰, 교육기관, 강사·전문가, 정부지원사업, AI Tools, SaaS, 프랜차이즈, 제조업체, 광고주 후보, 콘텐츠·키워드, 상품·서비스, 시장·가격 데이터다. 실제로는 이용 권한, 출처, 계약, 법적 이용 가능성이 확인된 데이터만 사용한다.

### Data Provenance

가능한 범위에서 다음 Metadata를 관리한다.

- `source`
- `source_url`
- `collected_at`
- `updated_at`
- `data_type`
- `confidence`
- `usage_scope`
- `verification_status`

출처 불명의 대량 DB를 핵심 자산으로 간주하지 않는다. 확인된 사실, 시스템 계산, AI 추론을 명확히 구분한다.

실제 Source의 평가, Source Register, Legal·Privacy·기술 Gate와 First Dataset 선정은 `DATA_SOURCE_EVALUATION_FRAMEWORK.md`를 기준으로 한다.

### Data Enrichment

```text
수집 → 중복 제거 → 정제 → 업종/지역/속성 분류
→ AI 분석 → 검색/필터 → Scoring → Matching
```

사업체 목록은 홈페이지·SNS·콘텐츠 활동, 디지털 활동 수준, 필요 서비스 후보, 잠재고객 점수, 적합 상품·PRO·SaaS 등의 Customer Intelligence로 발전할 수 있다. AI 추정값은 관측 사실과 분리하고 근거·신뢰도를 표시한다.

DATA의 사용자 경험은 업체목록·연락처 다운로드에서 시작하지 않는다. **“누구에게 무엇을 팔고 싶으십니까?”**라는 Product-first 질문에서 Discovery를 시작하고, 실제 데이터가 있는 경우에만 Lead Detail, 설명 가능한 적합성, Similar Leads, My Lead Box와 다음 Business Action으로 연결한다. 가치와 사용자 자산의 축적으로 재방문을 만드는 상세 원칙과 Phase는 `DATA_DISCOVERY_RETENTION_ENGINE.md`를 기준으로 한다.

## 7. Product Intelligence와 ICP

상품·서비스 등록은 초기 회원가입이 아니라 판매 기능을 사용하는 시점에 별도 Flow로 제공한다. 후보 입력은 상품명, 가격, 특징, 지역, 판매목표, 마진, 판매방식과 타깃정보다.

AI Product Analysis는 USP, 경쟁 포인트, 고객가치, 구매장벽과 Positioning을 분석하되 결과를 확정 사실로 표현하지 않는다. 그 결과로 업종, 지역, 기업규모, 사업단계, 디지털 수준, 문제, 구매가능성과 필요 서비스를 포함하는 Ideal Customer Profile을 만들 수 있다.

## 8. BIZAITO MATCH와 Lead Scoring

MATCH Engine은 `상품 + ICP + BIZAITO DATA`를 연결하여 이 상품을 살 가능성이 상대적으로 높은 고객 후보를 찾는다.

Lead는 A/B/C 또는 점수로 분류할 수 있으나 실제 구매확률을 보장하는 표현을 사용하지 않는다. Scoring 근거, 데이터 출처, 최신성, 신뢰도와 제한사항을 설명할 수 있는 방향으로 발전시킨다.

## 9. BIZAITO FUNNEL

상품별 Business Workflow는 다음 흐름을 기본 후보로 한다.

```text
Product → ICP → Customer Match → Marketing Strategy
→ Content → Landing → Inquiry → Consultation → Purchase → CRM
```

Funnel Engine은 단계별 행동과 이탈을 관측하고 Content·CRM·Transaction과 연결한다. 관측 데이터 없이 전환 성과를 추정하거나 가짜 수치를 만들지 않는다.

## 10. BIZAITO CONTENT와 Landing Page Engine

CONTENT Engine은 Funnel과 연결하여 광고 카피, 블로그, SNS, 숏폼 대본, 이미지, 랜딩페이지, 상품소개서, 제안서와 상담 스크립트를 생성하는 방향으로 확장한다. 외부 AI API 도입은 별도 기술·비용·보안 검토 후 결정한다.

Landing Page Engine은 고객군·상품별 Headline, Benefit, Evidence와 CTA를 조합한다. 기존 AI 홈페이지 제작대행 및 Sales Microsite 구상과 연결하되 검증된 공통 Module만 추출한다.

## 11. BIZAITO CRM과 Compliance Gate

CRM은 Lead, Contact, Inquiry, Consultation, Proposal, Purchase, Repeat Purchase, Consent와 Opt-out을 관리하는 후보 Engine이다.

**공개 연락처를 발견했다는 사실은 광고 발송 허가를 의미하지 않는다.** Outreach 가능성은 다음 상태 모델을 검토한다.

- `GREEN`: 발송 가능 근거가 확인됨
- `YELLOW`: 추가 확인 필요
- `RED`: 발송 금지

상태 판정 기준은 출시 시점의 개인정보·광고성 정보 전송 관련 법령, Provider 정책과 전문가 검토를 거쳐 확정한다. 이메일이나 전화번호가 DB에 있다는 이유만으로 자동 이메일·SMS 발송을 활성화하지 않는다. 데이터 출처, 이용 범위, 수신동의, 기존 거래관계, 수신거부와 철회 상태를 먼저 확인해야 한다.

## 12. Transaction Data와 Feedback Loop

BIZAITO의 핵심 자산은 DB 건수 자체가 아니라 다음 관계를 설명하는 데이터다.

```text
어떤 고객이
어떤 상품을
어떤 조건에서
어떤 마케팅을 통해
어떤 Funnel을 거쳐
어떤 결과로 구매했는가
```

이 Relationship Data를 활용하여 추천·Matching·Scoring·Marketing 품질을 개선한다. 개인정보 최소화, 목적 제한, 보유기간, Consent, 접근통제와 Audit을 전제로 한다.

## 13. AI Business Builder와 AI Sales Engine

### BIZAITO AI Business Builder

장기 대표 서비스 후보로 등록한다. 사용자의 사업 의도를 시장조사, 경쟁분석, 사업모델, 상품, 가격, 브랜드, 고객 데이터, Funnel, 홈페이지, Content, Marketing, CRM, Payment와 Analytics Workflow로 연결한다.

### BIZAITO AI Sales Engine

DATA, MATCH, FUNNEL, CONTENT, CRM과 TRANSACTION을 연결하는 상위 Orchestration Layer다.

> 팔고 싶은 것을 등록하면 BIZAITO가 누구에게 어떻게 팔 것인지 찾고 실행을 돕는다.

AI는 중요한 가격·계약·발송·결제·정산을 임의 확정하지 않으며 사용자의 통제, 권한과 Compliance Gate를 유지한다.

## 14. Academy, PRO, MARKET와 Agent Marketplace

```text
ACADEMY → Codex/SaaS/Agent 제작 교육 → 평가·인증 → PRO
→ PROJECTS/고객 Matching → 제작·거래 → MARKET 판매
→ 제작자 수익배분 → Review/Portfolio → 상위 기회
```

MARKET은 SaaS뿐 아니라 Agent, Template, Automation과 Digital Product로 확장 가능하다. Creator/PRO의 등록·심사·판매·결제·수익배분·정산은 Payment 및 Settlement Architecture와 연결하며 실제 계약·세무 정책 확정 전 구현하지 않는다.

## 15. Search, Chatbot과 MY BIZAITO

Global Search의 현재 문구와 UI는 유지한다. 장기적으로 “무엇을 팔고 싶으십니까?”, “누구에게 팔고 싶으십니까?”, “어떻게 팔아야 합니까?” 같은 Business Intent를 Keyword, Semantic, AI Search 단계로 처리할 수 있게 한다.

Chatbot은 FAQ Bot이 아니라 DATA, MATCH, FUNNEL, CONTENT, CRM, MARKET, PRO와 ACADEMY를 연결하는 AI Business Copilot 진입점으로 발전한다.

MY BIZAITO는 내 상품, 고객, Funnel, Content, Leads, CRM, Projects, Sales, Market, Agents와 Analytics의 Control Center 후보 구조를 유지한다. 실제 데이터 Source와 권한이 연결된 항목만 표시한다.

## 16. DB Subscription Candidate

DB 구독상품의 `FREE / BASIC / PRO / BUSINESS`는 확정 가격이나 다운로드 한도가 아닌 Business Model Candidate다. MVP에서는 `FREE / PRO / BUSINESS` 3단계 단순화도 검토한다. 가격, 제공 범위와 제한은 고객 검증, 데이터 원가, 권리와 Compliance 검토 후 ADMIN 정책으로 결정한다.

## 17. Data Abuse 방지

- 무제한 다운로드 지양
- 일·월 다운로드 및 Export 한도
- Rate Limit과 API 사용량 제한
- 대량 Scraping·Credential 공유 방지
- Account Audit와 Export Audit
- 이상 사용 탐지와 접근 중지
- 데이터별 `usage_scope` 집행

데이터 접근권한과 Export 권한을 구분하고 역할·계약·목적에 따라 최소 권한을 부여한다.

## 18. 실제 개발 Roadmap

`HIGH PRIORITY` 또는 장기 Vision은 즉시 개발 승인을 의미하지 않는다.

| Step | 범위 | 완료 기준의 방향 |
|---|---|---|
| STEP 0 | 현재 Foundation 안정화 | Auth, Consent, Search, Chatbot, MY BIZAITO와 공개 서비스의 안정성 확보 |
| STEP 1 | DATA Foundation | Provenance, 권리, 품질, 최소 데이터 모델과 운영 Gate 검증 후 DATA Discovery Phase를 순차 적용 |
| STEP 2 | 상품/서비스 등록 Foundation | 가입과 분리된 최소 입력·권한·상태 모델 |
| STEP 3 | AI Product Analysis | 사실과 AI 분석 구분, 평가 가능한 Output |
| STEP 4 | ICP Engine | 설명 가능한 ICP와 사용자 수정권 |
| STEP 5 | DB Matching | 권리 확인 데이터 기반 후보 Matching |
| STEP 6 | Lead Scoring | 근거·신뢰도·제한을 표시하는 Score |
| STEP 7 | Funnel | 실제 Event와 단계별 관측 |
| STEP 8 | Content | 승인·검수 가능한 Content Workflow |
| STEP 9 | CRM | Consent·Opt-out을 포함한 Lead Workflow |
| STEP 10 | Compliance-based Outreach | 법률·Provider 검토를 통과한 제한적 발송 |
| STEP 11 | Transaction Data Feedback | 목적 제한된 Relationship Data와 품질 개선 |
| STEP 12 | AI Sales Engine 고도화 | 검증된 Engine의 안전한 Orchestration |

각 Step은 이전 Foundation을 폐기하지 않으며 고객 수요, 데이터 권리, 법률, 보안, 비용과 운영 역량 Gate를 통과한 뒤 시작한다.

## 19. Moat

BIZAITO의 장기 경쟁력은 AI 기능 수, 회원 수 또는 DB 건수만으로 정의하지 않는다.

```text
PRODUCT ↔ CUSTOMER ↔ MARKETING ↔ TRANSACTION ↔ RESULT
```

이 관계 데이터의 합법적·신뢰 가능한 축적과 이를 활용한 Matching·Recommendation 성능 개선, 그리고 ACADEMY·PRO·PROJECTS·MARKET으로 이어지는 실행 생태계가 핵심 Moat다.

## 20. Release and Scope Guardrails

현재 단계에서는 다음을 수행하지 않는다.

- 대규모 DB 수집 또는 Web Scraping
- 자동 이메일·SMS 발송
- 외부 AI API 추가
- CRM·Funnel 전체 개발
- Payment 변경 또는 Production DB Migration
- 기존 HOME 전면 재설계
- 미확인 데이터, AI 추론 또는 성과의 사실화

향후 개발 전에는 Data Provenance·사용권, Privacy, 광고성 정보 전송, Security, Tax, Payment와 운영 정책을 각각 검토한다. 현재 정상 작동하는 Signup, Login, Social UI, Consent, Search, Chatbot, Header, Hero와 MY BIZAITO Foundation을 보호한다.
