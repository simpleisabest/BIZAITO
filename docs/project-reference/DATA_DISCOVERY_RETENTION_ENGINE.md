# BIZAITO DATA DISCOVERY & RETENTION ENGINE

## 1. 문서 목적과 지위

이 문서는 `MASTER_PRODUCT_VISION.md`에 정의된 BIZAITO DATA의 Discovery·Retention 제품 구조를 구체화하는 상세 기준이다. MASTER Product Definition과 Compliance 원칙을 변경하지 않으며, 현재 구현을 즉시 확대하는 개발 명세가 아니다.

목표는 사용자의 이탈을 방해하는 것이 아니라 **계속 다음 Business Action을 하고 싶게 만드는 것**이다. DATA는 업체목록이나 연락처 다운로드 상품이 아니라 Product, Customer, Match, Funnel, CRM과 Transaction을 연결하는 Business Discovery 경험이어야 한다.

목표 감정 흐름은 다음과 같다.

```text
이게 뭐지?
→ 이런 것도 찾을 수 있네?
→ 내 상품을 넣어볼까?
→ AI가 고객을 찾아주네?
→ 왜 이 고객이 맞는지도 알려주네?
→ 비슷한 고객도 있네?
→ 마케팅 방법까지 나오네?
→ 저장할 수 있네?
→ 이걸로 실제 영업까지 할 수 있겠네?
```

각 단계는 실제 Data Source와 Engine이 준비됐을 때만 활성화한다.

## 2. Product Definition

**BIZAITO DATA Discovery & Retention Engine**은 사용자가 판매할 상품·서비스를 기준으로 합법적으로 이용 가능한 Business Data를 탐색하고, 근거가 설명되는 잠재고객 적합성 및 다음 행동으로 연결하는 Product Layer다.

핵심 원칙은 다음과 같다.

- List-first가 아니라 Product-first Discovery
- 체류시간보다 Business Action
- 확인된 사실과 AI 추론의 분리
- 점수보다 설명 가능성
- 회원가입보다 가치 경험 우선
- 강제 Retention이 아니라 사용자 자산 축적
- 공개 연락처와 광고 발송 권한의 분리

## 3. DATA 첫 화면 UX와 Information Architecture

첫 화면은 업체목록이나 다운로드 Table로 시작하지 않는다.

```text
BIZAITO DATA

누구에게 무엇을 팔고 싶으십니까?

[ 상품/서비스 입력 ____________________ ]
[ 내 상품으로 고객 찾기 ]

Quick Discovery
[ 지역 사업체 ] [ 업종별 사업체 ] [ AI 고객 찾기 ]

Opportunity / Discovery

최근 또는 저장된 활동
— 회원에게 실제 데이터가 있을 때만 표시
```

후보 Action은 다음과 같다.

- 내 상품으로 고객 찾기
- 지역 사업체 찾기
- 업종별 찾기
- AI가 고객 찾아주기

`홈페이지 없는 업체`, `디지털 마케팅이 필요한 업체` 같은 Intelligence Filter는 실제 데이터 정의, 수집권한, 품질과 판정 근거가 준비된 이후에만 활성화한다. 준비되지 않은 Action은 숨기거나 명확히 `Roadmap` 상태로 표시한다.

## 4. Product-first Discovery

사용자가 숏폼 제작, 홈페이지 제작, AI 교육, 장기렌트, 광고대행 또는 SaaS처럼 판매하려는 상품·서비스를 입력하면 다음 Engine으로 점진적으로 연결한다.

```text
Product Input
→ Product Analysis
→ ICP
→ DATA Matching
→ Lead Scoring
→ Potential Leads
→ Funnel
→ Content
→ CRM
```

Product Input은 가입 필수정보가 아니다. 판매·Discovery 기능을 선택한 시점에 목적에 필요한 최소정보만 별도 수집한다.

## 5. Progressive Discovery Loop

검색 결과에서 경험이 종료되지 않도록 가능한 다음 Business Action을 제공한다.

```text
사업체 발견
→ Lead Detail
→ 적합성 분석
→ Similar Leads
→ My Lead Box 저장
→ 고객군 분석
→ Funnel
→ Content
→ CRM
```

처음부터 모든 기능을 한 화면에 노출하지 않는다. 사용자의 현재 Context와 완료된 행동에 따라 다음 기능을 발견하게 한다. 기능이 준비되지 않았다면 동작하는 CTA처럼 표시하지 않는다.

## 6. Lead Detail Architecture

Lead Detail은 연락처만 보여주는 페이지가 아니다. 실제 수집·검증된 데이터가 있는 경우 다음 Field Group을 제공할 수 있다.

### Verified Business Facts

- 사업체 기본정보
- 업종과 지역
- 홈페이지
- 공개 디지털 채널
- Data Source와 Source URL
- 갱신일
- 검증상태

### Observed Signals

- 공개적으로 관측 가능한 Digital Activity
- Content·Channel 활동
- 데이터 최신성과 누락 범위

### Intelligence

- 상품 적합성
- Opportunity 후보
- 추천 가능한 서비스
- Fit·Opportunity·Digital Score 후보
- Similar Lead 근거

데이터가 없는 Field는 허위 값으로 채우지 않는다. 개인정보, 공개정보, 계약으로 이용 가능한 데이터의 범위를 구분한다.

## 7. Fact / System / AI Inference 구분

화면과 데이터 모델에서 최소 다음 Provenance Label을 구분한다.

- `VERIFIED_FACT`: 출처로 확인된 사실
- `OBSERVED_SIGNAL`: 시스템이 관측한 신호
- `SYSTEM_CALCULATION`: 정의된 규칙에 따른 계산
- `AI_INFERENCE`: AI 분석 또는 추론
- `UNKNOWN`: 확인되지 않음

예시는 다음과 같다.

```text
[확인됨] 공식 홈페이지를 확인하지 못함
[AI 분석] 온라인 홍보 개선 가능성이 있을 수 있음
```

“홈페이지 없음”도 조사 범위와 시점에 따라 단정할 수 없는 경우 `확인하지 못함`으로 표현한다. AI 추론에는 근거, 신뢰도, 생성 시점과 제한사항을 연결한다.

## 8. Fit Score와 Explanation

향후 Fit Score, Opportunity Score와 Digital Score를 제공할 수 있다. 실제 Scoring Engine이 없으면 임의 숫자를 표시하지 않는다.

Score가 활성화되면 반드시 **왜 이 고객이 적합한가?**를 제공한다. Explanation 후보는 다음과 같다.

- 지역 일치
- 업종 일치
- 상품 조건 일치
- 관측된 Digital Activity
- 데이터 최신성
- 사용된 Scoring Model 또는 Rule Version
- 제외되거나 확인되지 않은 Factor

점수는 구매확률이나 매출을 보장하지 않는다. Score와 Explanation은 같은 Version과 Input Snapshot을 참조해야 한다.

## 9. Similar Leads

Lead Detail에서 **이 업체와 비슷한 잠재고객 찾기**로 연결할 수 있다. Similarity는 업종, 지역, 규모, Digital Signal, Product Fit 등의 실제 Factor를 설명할 수 있어야 한다.

목표는 `Lead → Similar Leads → Lead Detail → Next Action` Discovery Loop다. 무한스크롤만으로 체류시간을 늘리지 않으며 Pagination, 명시적 Load More 또는 조건 변경을 우선 검토한다.

## 10. My Lead Box와 사용자 자산

회원은 관심 Lead를 `My Lead Box`에 저장할 수 있도록 한다. 향후 MY BIZAITO의 후보 구조는 다음과 같다.

- 내 상품
- 내 잠재고객
- 내 Lead Box
- 내 분석
- 내 Funnel
- 내 Content
- 내 CRM
- 내 Projects와 Sales
- 내 거래와 성과 데이터

Retention은 삭제·이탈 방해가 아니라 사용자가 만든 합법적이고 유용한 Business Asset이 축적되면서 MY BIZAITO 가치가 커지는 구조로 만든다. 저장 데이터의 삭제, Export, 보유기간과 권한은 별도 정책을 따른다.

## 11. Public Discovery와 Value Gate

DATA 전체를 첫 화면부터 회원가입으로 막지 않는다. 비회원도 권리·보안·비용상 허용되는 제한 범위에서 검색, 일부 결과와 일부 정보를 경험할 수 있게 한다.

회원 Gate 후보는 사용자가 실제 가치를 확인한 뒤 다음 기능을 선택하는 순간이다.

- 상세 Intelligence
- Lead 저장
- Similar Leads 확장
- AI 분석
- 고객군 분석
- Funnel 생성

Gate는 기존 `/signup`, `/login` Route와 Member Gate Pattern을 재사용한다. 실제 계산 결과 일부를 Teaser로 보여줄 수 있으나 가짜 Lead 수, Score, 추천, 매출, 전환율 또는 긴급성을 만들지 않는다.

## 12. Business Action Card

Lead 또는 Opportunity의 끝에는 다음 행동을 Context에 맞게 제공한다.

- 상세 분석
- 비슷한 고객 찾기
- 저장
- AI에게 물어보기
- 고객군 분석
- Funnel 만들기

Action은 `AVAILABLE`, `MEMBER_ONLY`, `COMING_SOON`, `UNAVAILABLE` 같은 UI 상태를 명확히 구분한다. `COMING_SOON`은 실행 Button처럼 오인되지 않게 한다.

## 13. Opportunity Feed와 Daily Return Loop

MY BIZAITO의 장기 Retention 기능으로 **오늘의 비즈니스 기회**를 준비한다.

후보 Source는 새로운 잠재고객, 상품과 맞는 업체, PROJECTS, TOOLS, ACADEMY, PRO, MARKET, 지원사업과 시장 변화다. 실제 Data Source와 Recommendation Engine이 없으면 Feed를 만들지 않는다.

재방문 신호는 실제 변경이 있을 때만 제공한다.

- 새로 발견된 기회
- 내 상품과 새롭게 매칭된 고객
- 저장한 고객의 검증된 정보 변경
- 관심 PROJECT 업데이트
- 관련 TOOL·교육의 실제 신규 등록

## 14. Opportunity Map

대한민국 지역 기반 Business Data를 탐색하는 `BIZAITO Opportunity Map`을 Roadmap 후보로 둔다.

```text
지역 → 업종 → 사업체 → Opportunity → Lead Detail → Business Action
```

서울, 경기, 인천, 부산, 대구, 광주, 대전, 제주 등 행정구역은 실제 데이터의 지역 Code와 품질이 준비된 뒤 제공한다. 현재 지도, 사업체 수, Heatmap 또는 Opportunity 수치를 구현하지 않는다.

## 15. Next Best Action

향후 사용자의 실제 완료 행동을 근거로 다음 행동을 제안한다.

```text
고객 저장 완료 → 공통점 분석 제안
고객군 분석 완료 → 고객군용 Landing 제안
Landing 완료 → Funnel 생성 제안
```

현재 Engine이 없다면 Rule-based Recommendation도 무리하게 생성하지 않는다. 제안에는 관측 사실, 추천 근거, 예상되는 사용자 행동과 취소·무시 선택권을 제공한다.

## 16. Surprise & Delight

실제 데이터 관계가 있을 때만 작은 Micro Discovery를 제공한다.

- 비슷한 업체가 존재함
- 해당 업종과 실제 연결된 TOOL
- 고객군과 관련된 PROJECT
- 관련 ACADEMY 과정

단순 랜덤 콘텐츠를 개인화 추천처럼 표시하지 않는다.

## 17. Search와 AI Business Copilot 연결

Global Search의 현재 문구 **무엇을 찾으십니까?**를 유지한다. 향후 정보·사업체·상품·고객·Business Intent 검색을 지원할 수 있다.

예시 Intent는 `강남 음식점`, `홈페이지를 확인하지 못한 학원`, `AI 교육이 필요한 회사`, `내 숏폼 서비스를 살 가능성이 높은 업체`다. 자연어 결과도 Fact와 Inference를 구분한다.

기존 BIZAITO AI Chatbot은 Lead Context를 안전하게 전달받아 다음 질문을 처리하는 AI Business Copilot으로 확장할 수 있다.

- 이 업체에 무엇을 팔 수 있는가?
- 홈페이지 제작 제안이 적합한가?
- 비슷한 업체는 무엇인가?
- 이 고객군의 영업전략은 무엇인가?

현재 Context Engine이나 AI Backend가 없으면 가짜 응답을 만들지 않는다.

## 18. BIZAITO Ecosystem Loop

```text
DATA ↔ TOOLS
DATA ↔ PRO
DATA ↔ ACADEMY
DATA ↔ PROJECTS
DATA ↔ MARKET

TOOLS / PRO / ACADEMY / PROJECTS / MARKET
→ MY BIZAITO
→ Transaction
→ Relationship DATA
→ 더 나은 Discovery와 Matching
```

Cross-service 연결은 실제 관계 데이터가 있을 때만 노출한다.

## 19. Retention과 KPI

핵심 KPI는 단순 체류시간이 아니라 **Business Actions per Session**이다.

Business Action 후보는 Search, Lead Detail, Save, Similar Lead, AI Analysis, Funnel Start, Content Start, CRM Add, Project View와 Market View다.

Retention Funnel 후보는 다음과 같다.

- Visitor → Search
- Search → Lead View
- Lead View → Save
- Save → Signup
- Signup → First Business Action
- First Action → Second Action
- D1 / D7 / D30 Return

Growth Dashboard 후보 Metric은 Lead Saved per User, Business Actions per Session, Opportunity Click Rate, Search-to-Action Rate와 Signup Conversion이다. 실제 Event가 수집되기 전 수치를 표시하지 않는다.

## 20. Analytics Event Contract 후보

- `data_visit`
- `product_input`
- `search_started`
- `search_submitted`
- `lead_view`
- `lead_saved`
- `similar_lead_click`
- `fit_explanation_view`
- `ai_analysis_click`
- `funnel_start`
- `member_gate_view`
- `signup_click`
- `signup_complete`
- `return_visit`

Event에는 불필요한 개인정보, 연락처, 상품 비밀정보 또는 전체 검색 문장을 무분별하게 넣지 않는다. Analytics Engine이 준비되기 전 가짜 전송 코드를 만들지 않으며 Schema, Consent, Retention과 Sampling 정책을 먼저 확정한다.

## 21. Compliance Gate

**사업체 발견은 광고 발송 허가가 아니다.** MASTER의 Outreach 상태를 DATA, Funnel과 CRM 전체에서 공유한다.

- `GREEN`: 발송 가능 근거 확인
- `YELLOW`: 추가 확인 필요
- `RED`: 발송 금지

판정에는 Source, Usage Scope, 수신동의, 기존 거래관계, Opt-out, 철회, 채널과 적용 법률의 검토가 필요하다. 자동 이메일·SMS 발송은 별도 전문가 검토와 Release Gate 이전에 활성화하지 않는다.

## 22. Dark Pattern 금지

- 뒤로가기 방해
- 닫기 버튼 숨김
- 반복 강제 Popup
- 회원탈퇴 또는 동의철회 방해
- 허위 Countdown와 긴급성
- 가짜 알림·고객 수·인기·Score
- 무한스크롤만을 이용한 체류 유도

사용자는 Gate, 분석, 저장과 추천을 거부하거나 나갈 수 있어야 한다. Retention은 가치, 신뢰와 사용자 자산으로 만든다.

## 23. Data Abuse 방지

- Rate Limit
- 일·월 Download/Export Limit
- Export Audit
- API Usage Limit
- Scraping Protection
- Account Audit
- 이상 사용 탐지와 일시중지
- 접근권한과 Export 권한 분리

DB 전체 복제가 쉬운 구조를 피하되 사용자의 정당한 데이터 접근·이동권을 부당하게 방해하지 않는다.

## 24. UI 원칙

목표는 관공서형 목록 화면이 아니라 **Premium AI Business Intelligence Platform**이다.

- Search 중심의 Rounded Layout
- 충분한 White Space
- Subtle 3D와 Micro Interaction
- Blue / Purple / Orange Accent
- Fact·Inference·Score Explanation을 구분하는 Intelligence Card
- 명확한 다음 Business Action
- Keyboard, Touch, Reduced Motion 지원

과도한 HUD, Neon, 장식적 AI Animation을 사용하지 않는다.

## 25. Route와 Component Architecture 후보

실제 구현 전 현재 Route, Data Source, 권한과 SEO 정책을 재검증한다.

### Route 후보

- `/data`: 공개 Discovery Landing과 제한 검색
- `/data/leads/[id]`: 권한에 따른 Lead Detail
- `/my/leads`: 회원의 My Lead Box
- `/my/opportunities`: 실제 Engine 연결 이후 Opportunity Feed

Route는 후보이며 이번 문서 작업에서 생성하지 않는다.

### Component 후보

- `DataDiscoveryHero`
- `ProductDiscoveryForm`
- `QuickDiscoveryActions`
- `LeadSearchResults`
- `LeadIntelligenceCard`
- `ProvenanceBadge`
- `FitScoreExplanation`
- `SimilarLeads`
- `BusinessActionCard`
- `MemberValueGate`
- `MyLeadBox`
- `OpportunityFeed`
- `OpportunityMap`
- `NextBestAction`

Search UI, Search Engine, Data Provider, Scoring, Recommendation, Compliance와 Analytics를 한 Component에 결합하지 않는다.

## 26. 단계별 개발 Roadmap

| Phase | 범위 | 시작 Gate |
|---|---|---|
| 1 | DATA Landing / Discovery UI | 실제 기능 상태를 정직하게 표시하는 IA 검증 |
| 2 | 실제 Search / Data Source | `DATA_SOURCE_EVALUATION_FRAMEWORK.md`에 따른 Provenance·사용권·품질·보안 확인 |
| 3 | Lead Detail | 공개범위·Field Provenance·갱신 정책 확정 |
| 4 | Save / My Lead Box | 회원 권한·보유·삭제 정책 확정 |
| 5 | Product Input | 최소수집·상품정보 보호정책 확정 |
| 6 | ICP | 사실과 추론 표시 및 사용자 수정권 |
| 7 | Matching | 평가 가능한 실제 Match Dataset |
| 8 | Fit Score / Explanation | 근거·Version·검증 기준 확보 |
| 9 | Similar Leads | Similarity Factor와 Pagination 정책 |
| 10 | Opportunity Feed | 실제 변경·추천 Source 확보 |
| 11 | Funnel | Event Schema와 Consent 연결 |
| 12 | CRM | Contact·Opt-out·권한·Audit 연결 |
| 13 | Transaction Feedback | 목적 제한·보유기간·관계 데이터 품질 |
| 14 | Next Best Action | 실제 행동 기반 평가와 Human Control |

한 번에 전체를 개발하지 않는다. 각 Phase는 이전 Phase의 실제 고객 사용과 품질·법률·보안 검증 후 진행한다.

## 27. 현재 Scope Guardrail

이번 Architecture 반영은 다음을 승인하지 않는다.

- 대규모 DB 수집 또는 무단 Scraping
- Fake Lead, Score, Opportunity, 매출 또는 전환율 생성
- 자동 이메일·SMS 발송
- 외부 AI API 연결
- Production DB 변경 또는 대규모 Migration
- 기존 Auth, Consent, Search, Chatbot, MY BIZAITO, Payment와 Service Route 변경
- 기존 공개 UI의 전면 재설계

다음 실제 구현은 Phase 1의 DATA Landing / Discovery UI Proposal부터 시작하되, 데이터가 없는 Action은 비활성·Roadmap 상태로 명확하게 표현해야 한다.
