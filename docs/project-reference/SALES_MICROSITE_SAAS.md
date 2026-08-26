# BIZAITO SALES MICROSITE SAAS

## 1. Product Positioning과 공식 상태

| 항목 | 내용 |
| --- | --- |
| 가칭 | `BIZAITO Sales Microsite SaaS` 또는 `BIZAITO Sales OS` |
| Roadmap 상태 | `HIGH PRIORITY PRODUCT CANDIDATE` |
| 현재 개발 상태 | `NOT APPROVED FOR BUILD` |
| 필수 선행조건 | BIZAITO 완성·운영 안정화·고객 인터뷰·Pilot 고객 확보 |

핵심 정의는 다음과 같다.

> 다수의 영업자를 보유한 기업이 영업자별 개인 세일즈페이지를 자동 생성하고, 상품·프로모션을 중앙관리하며, 고객 Lead부터 상담·견적·계약까지 추적하는 B2B 영업자동화 SaaS.

단순 홈페이지 제작도구나 페이지 복제 서비스가 아니라 `본사 MASTER → 지점 → 영업자 → 개인 Sales Microsite → 고객 Lead → 상담 → 견적 → 계약전환 → 영업성과 분석`을 연결하는 Daily Sales Operating Tool을 목표로 한다.

`HIGH PRIORITY`는 지금 개발한다는 의미가 아니다. 이 문서는 상위 검증 후보에 대한 사업·제품 가설이며 현재 BIZAITO 본 서비스나 LESSON 07 범위에 Route, DB, Auth, UI, Payment 또는 Production 기능을 추가하지 않는다.

### Core Product Architecture

```text
MASTER TEMPLATE
+ SALES PERSON MICROSITE
+ QR / SOCIAL SHARE
+ LEAD CAPTURE
+ CRM
+ QUOTE
+ FOLLOW-UP
+ FUNNEL ANALYTICS
+ AI SALES ASSISTANT
+ HEAD OFFICE ADMIN
```

첫 검증시장은 장기렌트 회사, 렌터카 회사·영업조직과 자동차 관련 영업조직이다. 첫 Vertical의 실제 유료 고객과 사용 성과를 확인한 뒤에만 자동차 딜러, 보험설계사, 부동산 중개·분양, 교육상담, 프랜차이즈, 금융·상담 및 B2B 영업조직으로 확장한다. 업종별 규칙은 독립 Module로 둔다.

## 2. 조직과 Tenant Isolation

```text
PLATFORM
  → COMPANY
    → BRANCH
      → SALES PERSON
        → CUSTOMER LEAD
```

각 COMPANY는 독립 Tenant 경계 후보이며 다른 회사의 영업자, 고객 Lead, 차량·가격·프로모션, 상담·견적·계약과 Analytics에 접근할 수 없어야 한다. Tenant ID 필터만 믿지 않고 인증, RBAC, DB 정책, Storage, Cache, 검색, Export, Background Job과 Audit 전 계층에서 격리한다.

Tenant Isolation과 고객별 Secret·Domain·Backup·삭제·장애 격리가 검증되기 전에는 Multi-tenant Production SaaS로 출시하지 않는다. PLATFORM 운영자도 업무상 필요한 최소 범위에서만 Tenant 데이터에 접근하고 Audit을 남긴다.

## 3. MASTER Template과 권한

본사 또는 승인된 관리자가 다음 MASTER 데이터를 중앙 관리할 수 있다.

- 회사 브랜드와 로고
- 차량정보와 차량 이미지
- 렌트상품, 프로모션, 가격·요금정보
- 계약기간과 주행거리 조건
- 보증금·선납금 관련 정보
- 보험 관련 안내
- 법적 고지, 공통 FAQ와 콘텐츠
- 상담 정책

영업자는 이름, 프로필 사진, 소개, 허용된 연락처·SNS, 상담 버튼, 추천차량과 소개 콘텐츠 등 승인된 필드만 변경한다. 공식 가격, 상품·프로모션 조건, 법적 고지, 회사 브랜드와 공통 정책은 본사 전용으로 보호한다. 변경 권한은 RBAC와 Field-level Policy로 검토하며 중요 변경은 승인·버전·Audit을 남긴다.

## 4. 영업자 Microsite와 중앙 업데이트

본사 또는 관리자가 영업자를 등록하면 개인 Sales Page를 생성할 수 있다. URL 개념 후보는 `company-domain/sales/{salesperson}`이며 실제 Route, 식별자 노출, Custom Domain과 SEO 정책은 구현 전에 확정한다.

개인 페이지는 영업자 프로필과 허용된 추천 콘텐츠를 표시하되 차량, 가격, 프로모션, 상품조건, 공통 문구와 법적 고지는 MASTER 원본을 참조한다. 본사가 MASTER를 변경하면 관련 Microsite에 일관되게 반영되어야 하며 수백 개의 복제 페이지를 각각 수정하지 않는다.

중앙 변경은 즉시 반영 여부, 시행시각, 기존 Lead·견적에 적용되는 버전, Cache 무효화, 실패 재처리와 Rollback을 정의한다. 과거 고객에게 제시된 견적·계약조건은 새 MASTER 값으로 덮어쓰지 않고 당시 Snapshot과 버전을 보존한다.

## 5. 공식 공유와 Attribution

영업자는 QR Code, Kakao, SMS, 이메일, SNS와 링크 복사로 자신의 Sales Page 또는 허용된 차량·프로모션을 공유할 수 있다. 디지털 명함 및 공유카드는 회사 브랜드, 허용된 영업자 정보, 차량·프로모션 Preview, 공식 Domain과 CTA를 포함하는 방향을 검토한다.

공유 채널과 플랫폼의 최신 공식 API·브랜드 정책을 실제 구현 전에 확인한다. 비식별 영업자·Campaign 식별자를 사용하고 고객 개인정보를 URL에 넣지 않는다. Kakao, SMS, QR, Naver, Google, Social, Paid Ads, Referral과 Direct 유입을 Landing, Lead 및 검증된 계약전환까지 연결할 수 있게 Attribution을 설계한다.

## 6. Lead Capture와 개인정보

Sales Page는 견적 요청, 상담 신청, 전화·Kakao 상담, 관심·희망 차량, 렌트기간과 희망 상담시간 등을 Lead로 전환할 수 있다. 자유서술과 연락처는 목적에 필요한 최소 범위만 수집하고 불필요한 주민등록·면허·금융정보를 초기 Lead 단계에서 요구하지 않는다.

수집 항목, 목적, 보관기간, 제3자 제공·위탁, 영업자·본사 접근 범위와 삭제 절차를 명확히 고지하고 필요한 동의를 분리한다. 전화·메시지 기반 마케팅 동의와 상담 처리를 위한 필수 동의를 동일하게 취급하지 않는다. Lead 배정·재배정·Export와 퇴사 영업자 데이터 회수 정책도 필요하다.

## 7. Sales CRM

Lead 상태 후보는 다음과 같다.

```text
NEW → CONTACTED → CONSULTING → QUOTED → FOLLOW_UP
→ CONTRACT_PENDING → WON / LOST
```

구현 전 허용 전환, 책임자, 만료·재오픈·중복 Lead·오입력 처리와 상태 변경 Audit을 정의한다. 영업자는 권한 내에서 메모, 상담이력, 후속 연락, 견적, 계약상태와 고객 요청사항을 관리할 수 있다. 민감 메모의 입력 제한, 접근권한과 보관·삭제 정책을 둔다.

## 8. 본사 ADMIN과 영업자 Dashboard

본사 ADMIN 후보는 영업자·지점·Microsite, 차량·상품, 프로모션, Lead, 상담, 견적, 계약전환, 영업·광고성과, Traffic, Funnel, 권한, 콘텐츠와 공통 설정이다. Tenant 및 역할 범위를 벗어난 조회·Export를 차단하고 중요 설정과 개인정보 접근을 Audit한다.

영업자 Dashboard는 자신의 페이지 방문, 차량 조회, 상담신청, 견적, 계약, 오늘 신규 Lead, 미처리 상담, Follow-up 대상, 인기 차량, 유입경로, 전환율과 계약건수만 제공한다. 본사 비교 지표를 개인에게 공개할지는 조직 정책과 개인정보·노무 검토 후 결정한다.

## 9. Funnel과 Attribution Analytics

```text
Traffic → Sales Page → Vehicle View → CTA
→ Lead → Consultation → Quote → Contract
```

본사는 영업자 순위만이 아니라 차량·프로모션·Landing·Campaign별 전환, 이탈 단계와 광고의 Lead·계약 기여를 분석할 수 있어야 한다. 관측 사실과 추정 원인을 구분하고, Analytics Event에 연락처·상담 원문·계약 개인정보를 넣지 않는다.

영업자별 계약 실적은 검증된 CRM 또는 계약 상태를 기준으로 하며 광고 클릭이나 Client 성공 화면만으로 확정하지 않는다. Attribution Window, first/last-touch와 중복 Lead 규칙은 정책으로 관리한다.

## 10. 렌터카 사업유형 분리

단기렌트, 월렌트와 장기렌트를 하나의 업무 흐름으로 강제하지 않는다. MASTER Template, Sales Profile, Microsite, Share, Lead, CRM, Funnel과 Analytics는 공통 Engine 후보로 두되 다음 업무는 유형별 Module로 분리한다.

- 예약과 차량 재고
- 요금 및 할인 규칙
- 차량 배정
- 견적과 계약
- 인도·반납
- 보험과 사고 처리

실제 렌터카·장기렌트 사업자 인터뷰와 법률·보험·세무·개인정보 검토 전 업무 규칙을 확정하지 않는다.

## 11. SEO 정책

대량의 영업자 페이지는 유사 콘텐츠와 검색 품질 문제를 만들 수 있다. 본사 대표 콘텐츠는 검색노출의 중심으로, 영업자 Microsite는 광고·SNS·QR·상담전환 중심으로 우선 검토한다.

실제 콘텐츠의 독창성, 사용자 가치와 공개 범위에 따라 canonical, index, noindex, Sitemap과 내부 링크 정책을 페이지 유형별로 결정한다. 영업자 이름만 바꾼 대량 페이지를 검색 유입 목적으로 생성하지 않는다.

## 12. AI와 Automation

실제 고객 수요가 확인되면 AI 차량 추천, 상담 보조·요약, Lead 우선순위, 견적 설명, Follow-up 문구, 이탈원인과 영업성과 분석을 검토한다. AI는 공식 가격, 프로모션, 금융·보험·계약조건을 임의 생성하거나 확정하지 않고 MASTER 원본을 인용하며 사람 검토가 필요한 결정을 구분한다.

Automation 후보는 다음과 같다.

```text
신규 Lead → 영업자 알림 → 상담 → 견적 → Follow-up
→ 계약 → 결과 기록 → Analytics

미응답 Lead → Follow-up Reminder

프로모션 변경 → MASTER 승인·버전 생성 → Microsite 반영
```

자동 알림은 수신 동의·채널 정책·발송시간·빈도와 중단 방법을 적용한다. 자동화 실패, 중복 실행과 잘못된 대상 발송을 탐지하고 재처리·취소·Audit을 제공한다.

## 13. 수익모델 후보

- 초기 구축비와 Custom Development
- 회사 기본 월 이용료
- 지점 추가요금
- 영업자 Seat당 월 이용료
- Premium Microsite와 추가 Template
- CRM, Analytics와 AI 기능
- 광고·마케팅 관리
- 유지관리

정확한 가격은 고객 인터뷰, Paid Pilot, 인프라·지원·메시지 발송·AI 비용과 고객 획득비를 확인한 뒤 결정한다.

## 14. 타 산업 확장

Sales Microsite Engine을 렌터카 전용 코드로 성급하게 고정하지 않는다. 렌터카에서 반복 사용이 검증된 `MASTER TEMPLATE + SALES PROFILE + MICROSITE + SHARE + LEAD + CRM + FUNNEL + ANALYTICS` 경계를 추출할 수 있다.

후속 후보는 자동차 딜러, 보험 영업, 부동산, 교육 상담, 프랜차이즈, B2B 영업조직과 기타 다수 영업자를 가진 기업이다. 다만 업종별 상품, 계약, 광고, 개인정보와 규제 Module은 분리하고 공통화 자체를 목표로 하지 않는다.

## 15. 사업 검증 순서와 Gate

1. BIZAITO 본 서비스 완성
2. 실제 렌터카·장기렌트 사업자 인터뷰
3. 영업 Workflow 관찰
4. Pain Point와 지불 의사 확인
5. 첫 유료 고객 확보
6. 최소 Sales Microsite 구축
7. 실제 영업 사용과 운영 지원
8. Lead 및 계약전환 측정
9. 반복 요구사항과 유지비 추출
10. Tenant Isolation·보안·법무·운영 Gate 후 SaaS 제품화 판단

이 순서를 건너뛰어 전체 SaaS, Multi-tenant DB, 차량 예약·계약 시스템 또는 AI 기능을 먼저 만들지 않는다. 후보 상태와 검증 증거는 `BUSINESS_AUTOMATION_BACKLOG.md`에서 관리한다.

## 16. 60초 Sales Page Acquisition

`내 영업 홈페이지 60초 생성`을 향후 핵심 Acquisition 가설로 검토한다. 영업자가 이름, 사진, 연락처, 상담정보와 기본 프로필 등 최소정보를 입력하면 승인된 MASTER Template을 사용해 개인 Microsite, 고유 URL, QR Code와 공유 기능을 생성하는 흐름이다.

“60초”는 검증할 UX 목표이며 현재 성능 또는 제공 기능을 보장하는 표현이 아니다. 신원·소속 승인, 필수 동의, Domain 준비, 콘텐츠 검수와 본사 정책 때문에 추가 절차가 필요할 수 있다. 무승인 공개나 영업자의 공식 조건 변경을 허용하지 않는다.

## 17. Daily Sales Tool

영업자의 반복 사용 가치를 위해 오늘의 추천상품·프로모션·공유 콘텐츠, 신규 Lead, 미응답 고객, Follow-up 대상, 상담·견적·계약 현황과 개인 전환율을 Dashboard 후보로 둔다. Microsite 생성 수가 아니라 실제 공유, Lead 대응, 후속 연락과 계약전환을 핵심 가치로 본다.

## 18. Pilot Sales Strategy

기업 전체 계약을 처음부터 요구하지 않는다.

```text
무료 또는 저비용 Pilot → 영업자 3~10명
→ Microsite 생성 → 실제 공유 → Lead 발생
→ Funnel 측정 → 성과 Report → 본사 제안
→ 검증된 경우 전체 영업조직 확대
```

Pilot은 고객 데이터 처리, 지원 범위, 종료·삭제, 지식재산권과 성과 측정 기준을 계약으로 정한다. 무료 Pilot의 클릭 수만으로 Product-Market Fit을 선언하지 않고 유료 전환 의사와 반복 사용을 확인한다.

## 19. Productization 단계

```text
실제 고객 프로젝트 → 반복기능 확인 → Core Module 추출
→ Standard Template → Vertical Template → SaaS
→ Tenant Isolation 검증 후 Multi-tenant → White-label
```

첫 고객의 Custom 요구를 곧바로 공통 Product에 넣지 않는다. 공통화는 여러 고객의 반복 증거, 버전 호환성, 보안, 운영비와 지원 가능성을 통과해야 한다.

## 20. BIZAITO Ecosystem과 Template Market

장기적으로 `ACADEMY SaaS 교육 → PRO 인증 → PROJECTS 고객 구축 → Sales Microsite 제작 → MARKET 판매·구독 → BIZAITO 결제·수수료 → PRO 정산 → Review·Portfolio → 상위 PRO 등급`으로 연결할 수 있다.

렌터카, 자동차딜러, 보험, 부동산, 교육상담과 B2B Sales Template을 MARKET에서 거래하는 구조도 후보로 둔다. Creator/PRO의 권리, 품질, 보안, 업데이트, 환불, 심사, 결제와 정산 정책이 검증되기 전에는 Template 판매를 시작하지 않는다.

## 21. Premium AI Sales Assistant

AI 상품추천, Lead 우선순위, 상담요약, Follow-up 추천·문구, 견적 설명, 영업성과·이탈 분석과 다음 행동 추천을 유료 Premium 후보로 둔다. AI는 MASTER에 없는 가격·상품·프로모션·금융·보험·계약조건을 생성하거나 변경하지 않으며 근거와 사람 확인 단계를 제공한다.

## 22. Pilot 성공 KPI

- 활성 영업자 수와 영업자 활성률
- Microsite 생성 수와 영업자별 공유 횟수
- 방문자 수와 CTA 전환율
- Lead 수와 Lead 전환율
- 견적 및 계약 전환율
- 고객사 유지율과 영업자 Seat 증가율
- 고객사당 월 반복매출
- 고객 획득비용과 고객 생애가치

KPI의 사건 정의, 집계기간, 중복 제거와 계약전환 검증 기준을 Pilot 전에 정한다. 수치 목표는 고객 인터뷰와 Baseline 측정 후 확정한다.
