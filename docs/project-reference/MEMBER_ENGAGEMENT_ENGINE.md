# BIZAITO MEMBER ENGAGEMENT ENGINE

## 문서 지위와 범위

이 문서는 BIZAITO 회원 경험의 공식 확장 요구사항이자 향후 구현 계획이다. `PROJECT_PLAN.md`의 서비스, 권한, 보안, 모듈 경계와 함께 적용한다.

현재 LESSON 07 Auth의 구현 범위를 확대하지 않는다. 이 문서는 DB migration, Production 설정 또는 즉시 구현할 UI를 정의하지 않으며, 실제 데이터 모델과 알고리즘은 해당 기능의 후속 Phase에서 별도 검토한다.

## 1. 목표 순환

BIZAITO는 단순 체류시간을 늘리는 사이트가 아니라 다음 가치 순환을 만드는 플랫폼을 목표로 한다.

```text
유입 → 가입 → 개인화 → 기회 발견 → 행동 → 성과 → 기록 → 관계
  → 거래/수익 → 재방문 → 추천·공유 → 신규 회원 유입
```

- **MEMBER GROWTH ENGINE**은 유입, 가입 전환, 추천·공유와 신규 회원 획득을 주로 담당하며 상세 Referral 요구사항은 `MEMBER_GROWTH_ENGINE.md`를 따른다.
- **MEMBER ENGAGEMENT ENGINE**은 가입 이후 개인화, 기회 발견, 행동, 성과, 자산 축적, 관계와 재방문을 주로 담당한다.
- 두 Engine은 분리 가능한 모듈로 유지하되, Engagement에서 생긴 실제 가치와 관계가 추천·공유 및 신규 회원 유입으로 돌아가는 순환 지점을 연결한다.
- 체류시간 자체가 아니라 회원의 실제 AI 비즈니스 성과와 다음 행동 가능성을 높이는 것을 우선한다.

## 2. TODAY — 오늘의 BIZAITO

TODAY는 로그인 회원에게 방문할 때마다 새로운 가치를 제공하는 개인화 시작점이다. 다음 후보를 회원 상태와 관심분야에 맞춰 조합할 수 있다.

- 오늘의 AI 비즈니스 기회
- 추천 PROJECTS, AI TOOLS, NEWS와 ACADEMY 학습
- 향후 MARKET 추천
- 관심 PRO 및 전문가
- 내 콘텐츠 반응
- 내 상품 조회와 문의
- 완료할 Mission
- 새 알림

TODAY는 고정 메뉴 모음이 아니라 Opportunity, Recommendation, Mission, Notification의 결과를 조립하는 화면 계층으로 둔다. 추천 이유를 설명할 수 있어야 하며, 빈 상태와 추천 근거 부족 상태를 안전하게 처리한다.

## 3. Opportunity Engine과 서비스 연결

Opportunity Engine은 Engagement Engine의 핵심 연결 계층이다.

```text
NEWS → 관련 TOOLS / PRO / ACADEMY / PROJECTS / MARKET → 다음 행동
TOOLS → 사용 PRO / 관련 ACADEMY / 활용 사례 / PROJECTS / MARKET
ACADEMY → 관련 PRO / TOOLS / PROJECTS / MARKET
PROJECTS → 적합한 PRO / 학습 / 도구 / MARKET
```

- 각 서비스는 독립적으로 운영할 수 있어야 하며 연결이 없어도 본래 기능이 동작해야 한다.
- 연결은 서비스별 명시적 관계, 공통 분류, 검증된 태그와 편집자 큐레이션을 우선한다.
- 추천은 관련성이 확인된 공개·접근 가능한 대상만 노출한다.
- 다음 행동은 저장, 학습, 문의, 지원, 구매 등 실제 가치 행동으로 이어져야 한다.

## 4. AI Business Copilot

AI Business Copilot은 단순 챗봇이 아니라 BIZAITO 내부의 PRO, TOOLS, NEWS, ACADEMY, PROJECTS와 향후 MARKET을 탐색하고 다음 행동을 제안하는 플랫폼 내비게이터를 목표로 한다.

예를 들어 “나는 카페를 운영하는데 AI로 무엇을 할 수 있나?”라는 질문에 관련 도구, 전문가, 교육, 프로젝트, 상품과 실행 순서를 근거와 함께 연결할 수 있어야 한다.

- 권한과 공개 범위를 지키며 허용된 데이터만 사용한다.
- 추천 출처와 이유를 표시하고, 확정적 성과나 전문가 판단을 가장하지 않는다.
- Copilot이 직접 거래·권한 변경 같은 고위험 행동을 완료하지 않고 사용자 확인 단계로 연결한다.
- 실제 검색, 생성 AI, 평가와 안전장치 구현은 충분한 내부 데이터가 축적된 별도 Intelligence Phase로 넘긴다.

## 5. MY BIZAITO

MY BIZAITO는 회원의 활동, 성과, 관계와 자산이 축적되는 개인 Dashboard다. 다음 항목을 기능 도입 시점에 맞춰 점진적으로 조립한다.

- PRO 프로필 완성도와 프로필 방문
- 콘텐츠 조회와 반응
- 저장/찜, 팔로워/팔로잉과 알림
- PROJECTS 지원과 수주
- MARKET 구매, 판매, 매출과 정산 예정액
- ACADEMY 진도, 인증과 배지
- 광고 성과
- 계약 및 거래 문서

모든 지표는 소유자 권한과 개인정보 범위를 지켜야 하며, 실제 원천 데이터와 집계 시점을 명확히 표시한다.

## 6. Save / Follow / Alert

공통 Engagement 기능의 지원 후보는 다음과 같다.

- PRO 팔로우
- TOOL, NEWS와 콘텐츠 저장
- PROJECT 관심등록
- MARKET 및 ACADEMY 찜

MY BIZAITO에서 통합 관리하되 각 서비스의 소유권과 상태 규칙은 유지한다. 저장 대상에 의미 있는 변경이 생기면 Notification으로 확장할 수 있게 이벤트 경계를 두며, 과도한 알림을 막기 위한 수신 설정, 빈도 제한과 해제 기능을 전제로 한다.

## 7. AI Mission System

Mission은 출석게임이나 의미 없는 포인트가 아니라 회원의 실제 비즈니스 활동과 성장을 돕는 다음 행동을 제안한다.

- 프로필 작성과 관심분야 설정
- TOOL 저장과 ACADEMY 학습
- 콘텐츠 작성
- PROJECT 지원
- MARKET 상품 등록
- 첫 거래

Mission은 완료 조건과 추천 이유가 명확해야 하고, 강제 참여나 오해를 유발하는 보상을 사용하지 않는다. Opportunity Engine 및 AI Business Score의 개선 제안과 연결할 수 있다.

## 8. BIZAITO AI Business Score

AI Business Score는 장기 차별화 후보이며 다음 평가 영역을 검토한다.

- PRO 신뢰도와 프로필 완성도
- AI 활용 활동
- 교육 및 인증
- 콘텐츠 활동
- PROJECT와 MARKET 활동
- 거래 실적

예시 표현은 `Business Readiness 68 / 100`과 “75점으로 올라가기 위한 다음 행동”이다.

- 산정 기준, 데이터 출처와 변경 이유를 투명하고 설명 가능하게 제공한다.
- 금전 결제로 점수를 직접 구매할 수 없게 한다.
- 공인 인증이나 검증되지 않은 권위를 암시하지 않는다.
- 불리한 결과의 이의제기·수정 경로와 편향 검토를 마련한다.
- 실제 알고리즘은 충분한 데이터와 정책 검토 후 별도 Phase에서 구현한다.

## 9. People Connection

회원 간 관계 형성 후보는 다음과 같다.

- 전문가 팔로우와 관심분야 기반 전문가 발견
- 같은 교육 수료자와 비슷한 분야 회원
- 프로젝트에 적합한 전문가
- 내 역량을 필요로 하는 의뢰자
- 협업 가능 회원

개인정보 공개 범위, 사용자 동의, 차단, 신고, 빈도 제한과 스팸 방지 정책을 선행 조건으로 한다. 민감정보나 비공개 활동을 추천 근거로 노출하지 않는다.

## 10. Cross-Link Engine

각 상세페이지는 관련 서비스를 연결할 수 있다.

- NEWS 상세: 관련 TOOL, 전문가, 강의, PROJECT, MARKET 상품
- TOOL 상세: 사용 전문가, 관련 교육, 활용 사례, PROJECT, MARKET 상품
- ACADEMY, PRO, PROJECTS와 MARKET도 같은 원칙으로 상호 연결

Cross-Link는 Opportunity Engine의 표시 계층으로 활용할 수 있다. 공개 페이지의 링크 문맥, 제목, 구조화된 정보와 실제 관련성을 유지하여 SEO/GEO/AEO와 회원 Engagement를 함께 고려한다. 관련성이 낮은 자동 링크 대량 생성은 금지한다.

## 11. KPI

핵심 KPI 후보는 다음과 같다.

KPI의 이벤트 정의, 동의, 집계와 보존 기준은 `AUDIENCE_ANALYTICS_ENGINE.md`의 공통 Event Taxonomy를 따른다.

- 7일 및 30일 재방문율
- 세션당 유의미한 행동 수
- 저장률과 팔로우율
- 프로필 완성률
- Opportunity 클릭률과 Mission 완료율
- PROJECT 참여율
- ACADEMY 학습 진행률
- MARKET 구매/판매 전환율
- 콘텐츠 작성률과 승인률
- 거래 전환율과 반복 거래율

체류시간은 보조 KPI로만 사용한다. KPI 정의에는 분모, 집계 기간, 중복 처리, 봇·운영자 제외와 개인정보 보호 기준을 함께 명시한다.

## 12. LESSON 07 최소 반영 범위

LESSON 07에서는 Auth 흐름의 확장성만 고려한다.

- 가입 자체는 이메일과 필수 인증 정보 중심으로 짧게 유지한다.
- 가입 완료 후 별도 Onboarding에서 관심분야, 찾는 것, 제공 가능한 것, 전문분야와 역량을 단계적으로 받을 수 있게 한다.
- Auth와 프로필·Onboarding·추천 관심정보의 책임을 분리한다.
- Opportunity Engine, Business Score, Mission, AI Copilot과 MY BIZAITO 전체를 구현하지 않는다.
- 현재 Auth Foundation migration을 수정하지 않고, 필요한 데이터 모델은 해당 후속 Phase에서 새 migration으로 검토한다.

## 13. 모듈 경계

향후 구현은 다음 기능 경계를 기본으로 하며 하나의 거대한 파일, 컴포넌트 또는 서비스로 합치지 않는다.

```text
today
opportunity
recommendations
missions
saved-items
follows
notifications
business-score
dashboard
copilot
```

- 각 모듈은 독립적으로 수정, 비활성화, 삭제 및 복구할 수 있어야 한다.
- 페이지는 화면 조립에 집중하고 추천, 점수, 권한과 상태 규칙은 기능별 service에 둔다.
- 서비스 간 연결은 명시적 타입과 인터페이스를 사용한다.
- 데이터 모델, RLS, 인덱스, 보존 기간과 감사 정책은 구현 Phase에서 별도 승인한다.

## 14. 단계별 구현 계획

| Phase | 목적 | 주요 범위 |
|---|---|---|
| Auth / Onboarding Foundation | 짧은 가입과 안전한 인증 | LESSON 07 Auth, 향후 별도 Onboarding 확장성 |
| Core Service Connection | 서비스 간 의미 있는 이동 | PRO, TOOLS, NEWS, ACADEMY, PROJECTS 구현 시 명시적 관계와 Cross-Link 기반 |
| Member Engagement | 반복 가치와 개인 자산 축적 | saved-items, follows, notifications, TODAY, MY BIZAITO, Missions |
| Transaction Connection | 행동을 거래와 성과로 연결 | MARKET, 주문·판매·정산 지표 연결 |
| Intelligence | 데이터 기반 다음 행동 제안 | Recommendation 고도화, 설명 가능한 Business Score, AI Business Copilot |

각 Phase는 기존 안정 checkpoint를 훼손하지 않고 별도 요구사항, 데이터 설계, 개인정보·스팸·공정성 정책, 테스트와 롤백 계획을 승인한 뒤 시작한다.
