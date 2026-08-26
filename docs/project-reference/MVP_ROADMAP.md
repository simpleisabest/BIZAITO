# MVP ROADMAP

## Phase 0 Foundation
Brand/Domain, IA, DB, Auth, Roles, Design System, Policies, Admin Skeleton

## Phase 1 Core MVP
Home, Users, PRO, TOOLS, NEWS, ACADEMY, BADGES, SEARCH, ADMIN

## Phase 2 Network
CONNECT, FEED, Companies, Reporter/Author, Referral Attribution, Member Sharing, Consent-based First-party Funnel Analytics

## Phase 3 Transaction
Projects, Quotes, Orders, Payments, Refunds, Settlements, Tax Invoice, Ads

결제는 `PAYMENT_TRANSACTION_ARCHITECTURE.md`에 따라 PG-neutral Payment Service, PortOne V2 Adapter와 토스페이먼츠 우선 PG 후보 구조로 단계적으로 검증한다. Production 결제는 계약·심사·법률·세무·보안 Gate 이전에 활성화하지 않는다.

## Phase 4 Industry DB
Physical AI, AI Computing, Products, Suppliers, RFQ

## Phase 5 Intelligence
Natural Language Search, AI Match, Hybrid Search, Recommendation, Trend Data, Reports, AI Funnel and Exit Analysis

## Post-Operation Business Phase — AI Business Website Service

BIZAITO 본 서비스 완성 및 실제 운영 안정화 Gate를 통과한 뒤 별도 사업으로 검토한다.

1. 첫 고객 대상 수작업 제작대행
2. 반복 기능 표준화와 유지관리·구독 상품화
3. Website Starter Architecture
4. 업종별 Vertical Template
5. 반자동 구축
6. 충분한 고객 검증 후 AI Assisted Website Builder 검토

BIZAITO Production 소스를 복제하지 않으며 고객별 Repository, Database, Environment, Domain, Secret, Storage, Deployment, Analytics와 Backup을 분리한다. 상세 기준은 `AI_BUSINESS_WEBSITE_SERVICE.md`를 따른다.

## Long-term Business Expansion — AI Business Automation & SaaS

Website Service의 실제 고객·운영 데이터에서 반복 수요가 검증된 뒤 예약·상담·CRM, 교육·LMS, 인증·증명서, 견적·계약·결제, Marketing·Funnel, Vertical Micro-SaaS와 SaaS Marketplace 순으로 후보를 평가한다.

일회성 구축을 공통 Module, Template, Starter Kit, Subscription, White-label과 Marketplace로 발전시키되 현재 BIZAITO 코드를 성급하게 범용 Framework나 Multi-tenant SaaS로 바꾸지 않는다. 50개 후보, 우선순위, 수익모델과 검증 Gate는 `BUSINESS_AUTOMATION_BACKLOG.md`를 따른다.

Vertical Micro-SaaS 중 **BIZAITO Sales Microsite SaaS / Sales OS**를 `HIGH PRIORITY PRODUCT CANDIDATE`로 우선 검증한다. 장기렌트·렌터카 및 자동차 영업조직을 최초 시장으로 삼아 사업자 인터뷰, 실제 Workflow 조사, 영업자 3~10명 Pilot, Microsite 실사용과 Lead·견적·계약전환을 측정한 뒤에만 제품화를 판단한다. 상세 범위는 `SALES_MICROSITE_SAAS.md`를 따른다.

## Gate
각 Phase마다 TypeScript + ESLint + Production Build + 실제 브라우저 Desktop/Tablet/Mobile 검수 통과 후 다음 단계 진행.

신규 Product와 UI는 `AI_UX_80_20_PRINCIPLE.md`에 따라 익숙한 Standard UX를 기본으로 하고, AI·Personalization·Automation·Business Connection·Next Action이 실제 사용자 가치를 만드는지 검증한다. 이 원칙은 기존 Phase를 전면 재설계하는 소급 요구사항이 아니다.

Post-Operation Business Phase는 위 기술 Gate 외에도 BIZAITO 운영 안정성, 보안, Backup·복구, 고객 지원 여력과 사업 책임자의 별도 승인을 요구한다.

Long-term Business Expansion 후보는 실제 고객의 Paid Pilot과 반복 수요가 확인되어야 하며, 문서에 등록된 것만으로 개발 승인을 얻지 않는다.

Sales Microsite의 `HIGH PRIORITY` 상태도 이 Gate를 면제하지 않는다. BIZAITO 본체 완성, 운영 안정화와 Pilot 고객 확보 전에는 개발 Phase로 이동하지 않는다.
