# BIZAITO 프로젝트 계획서

## 문서 목적

이 문서는 **CODEX SAAS BUILDER MASTER COURSE의 LESSON 04부터 LESSON 18까지** 단계적으로 실제 BIZAITO 서비스를 구축하기 위한 기준 문서다.

BIZAITO는 단기 데모나 정해진 30일 안에 끝내는 연습용 프로젝트가 아니다. 각 강의에서 새로운 핵심 기능을 하나씩 완성하고, 이전 강의의 결과와 연결하면서 최종 LESSON 18에서 실제 도메인에 배포 가능한 운영형 MVP를 완성한다.

이 문서에서 정한 기술, 데이터, 권한, 보안과 모듈 경계는 이후 기능 확장의 기준으로 사용한다. 강의 진행 중 요구사항이 변경되면 구현과 문서를 함께 갱신한다.

이용약관, 개인정보 고지·동의, 역할별 계약, 문서 버전과 동의 증빙은 `docs/project-reference/TERMS_PRIVACY_CONSENT_SYSTEM.md`를 공식 요구사항으로 따른다. 확정되지 않은 법률 문안은 `LEGAL REVIEW REQUIRED`로 관리한다.

Email 및 Social 가입은 `docs/project-reference/AUTH_LEGAL_SECURITY_GATE.md`에 따라 Provider 인증과 BIZAITO Account 활성화를 분리한다. 공통 Consent Gate, 안전한 Account Linking, 탈퇴·Disconnect, Audit와 Release Gate가 검증되기 전 OAuth 성공을 가입 완료로 처리하지 않는다.

Auth와 Onboarding은 `3-Second Signup → Instant Access → Progressive Profile → Progressive Trust → Verification when needed → Strong Transaction Security` 방향을 따른다. 이는 시간 보장이 아니라 내부 UX 목표이며, 가입정보는 최소화하되 중요한 권한·계약·결제·정산의 검증은 사용 시점에 강화한다.

회원 유입과 Referral은 `docs/project-reference/MEMBER_GROWTH_ENGINE.md`를, 가입 이후의 개인화, 기회 발견, 행동, 성과와 재방문 순환은 `docs/project-reference/MEMBER_ENGAGEMENT_ENGINE.md`를 공식 확장 요구사항으로 따른다. 동의 기반 Event Tracking, Audience, Funnel, Retargeting과 AI Exit Analysis는 `docs/project-reference/AUDIENCE_ANALYTICS_ENGINE.md`를 따른다. 각 Engine은 독립적인 책임을 유지하면서 신규 회원 유입과 회원 가치 축적이 다시 추천 및 신규 유입으로 이어지는 하나의 순환 구조로 연결한다.

BIZAITO 완성 및 실제 운영 안정화 이후의 별도 사업 확장은 `docs/project-reference/AI_BUSINESS_WEBSITE_SERVICE.md`를 따른다. 이 사업은 고객별 독립 프로젝트와 환경을 전제로 하며 BIZAITO Production 소스를 고객 사이트에 복제하거나 현재 LESSON 개발 범위에 Website Builder를 추가하지 않는다.

Website Service 이후의 AI Business Automation, Vertical SaaS, White-label과 SaaS Creator Economy 후보는 `docs/project-reference/BUSINESS_AUTOMATION_BACKLOG.md`에서 Product Requirements와 분리해 관리한다. 실제 Paid Pilot과 반복 수요가 검증되기 전 현재 BIZAITO 코드나 LESSON 범위에 추가하지 않는다.

향후 결제·거래·취소·환불·구독·정산은 `docs/project-reference/PAYMENT_TRANSACTION_ARCHITECTURE.md`를 공식 아키텍처로 따른다. PortOne V2를 결제 연동 경계로, 토스페이먼츠를 최초 PG 후보로 검토하되 핵심 Order·Transaction·Settlement 규칙은 특정 Provider에 종속시키지 않는다.

모든 신규 Product와 UI/UX 판단은 `docs/project-reference/AI_UX_80_20_PRINCIPLE.md`의 “80%는 익숙하게, 20%는 BIZAITO답게 차별화한다”는 상위 원칙을 따른다. 차별화는 장식이 아니라 AI Personalization, Automation, Business Connection과 Action Recommendation에서 만들며 이 원칙만으로 현재 화면을 전면 재개발하지 않는다.

---

## 최종 MVP 출시 성공 기준

LESSON 18 종료 시 다음 조건을 모두 충족해야 한다.

- 실제 운영 도메인에서 HTTPS로 접속할 수 있다.
- 운영용 PostgreSQL 데이터베이스, 인증 및 파일 저장소가 연결되어 있다.
- 회원가입, 이메일 인증, 로그인, 로그아웃과 비밀번호 재설정이 작동한다.
- 사용자가 기본 프로필을 만들고 수정할 수 있다.
- 역할 및 권한 시스템이 작동하고 일반 사용자가 관리자 권한을 획득할 수 없다.
- PRO 전문가 등록, 관리자 승인, 목록, 상세와 검색이 작동한다.
- TOOLS 등록, 카테고리, 목록, 상세와 검색이 작동한다.
- NEWS 등록, 목록, 상세, 출처와 작성자 관리가 작동한다.
- ACADEMY 과정, 레슨, 수강, 진도와 평가의 핵심 흐름이 작동한다.
- 과정 완료 또는 관리자의 판단에 따라 BADGE를 발급하고 프로필에서 확인할 수 있다.
- PROJECTS 등록, 목록, 상세, 전문가 지원 또는 연결의 핵심 흐름이 작동한다.
- SEARCH에서 주요 공개 서비스의 결과를 통합해 찾을 수 있다.
- ADMIN에서 회원, 권한 및 핵심 콘텐츠를 운영할 수 있다.
- 모바일과 데스크톱에서 핵심 사용자 흐름을 사용할 수 있다.
- 로딩, 빈 결과, 404, 권한 거부와 서버 오류가 적절하게 처리된다.
- 공개·비공개 데이터가 역할과 소유권에 따라 보호된다.
- 핵심 사용자 흐름, RLS와 관리자 권한 테스트를 통과한다.
- 기본 SEO, 사이트맵, 운영 로그, 백업 및 복구 방법이 준비되어 있다.
- 배포 후 운영자가 데이터베이스를 직접 수정하지 않고 서비스를 관리할 수 있다.

### 핵심 사용자 흐름

```text
방문자
  → PRO / TOOLS / NEWS / ACADEMY / PROJECTS 탐색
  → 통합검색
  → 회원가입 및 로그인
  → 사용자 프로필 생성
  → 전문가 등록 또는 과정 수강 또는 프로젝트 참여
  → 진행 상태와 획득 배지 확인

관리자
  → 회원과 역할 확인
  → 전문가 및 콘텐츠 검토
  → 공개·보관 상태 관리
  → 배지와 프로젝트 상태 관리
  → 감사 기록과 운영 상태 확인
```

---

## 1. BIZAITO 프로젝트 목적

BIZAITO는 AI를 중심으로 교육, 전문가, 프로젝트, 도구, 뉴스와 비즈니스 기회를 연결하는 AI 비즈니스 플랫폼이다.

사용자는 BIZAITO에서 다음 활동을 할 수 있어야 한다.

- AI를 배우고 학습 진도와 성과를 관리한다.
- AI 전문가를 발견하고 전문성을 확인한다.
- AI 프로젝트를 등록하거나 적합한 프로젝트에 참여한다.
- AI 도구와 SaaS를 카테고리별로 탐색한다.
- AI 산업 뉴스와 실무 인사이트를 확인한다.
- 자신의 전문성, 수강 성과와 활동을 배지로 표시한다.
- 주요 서비스의 정보를 한 번에 검색한다.
- 장기적으로 강의, SaaS, 프로젝트와 디지털 상품을 거래한다.

### 최종 MVP의 핵심 서비스

- **USERS:** 인증, 프로필, 역할과 권한
- **PRO:** AI 전문가 등록, 탐색과 연결
- **TOOLS:** AI 도구 등록과 탐색
- **NEWS:** AI 뉴스와 인사이트
- **ACADEMY:** 과정, 수강, 진도와 평가
- **BADGES:** 학습 및 전문성 성과 표시
- **PROJECTS:** 프로젝트 등록과 전문가 연결
- **SEARCH:** 주요 서비스 통합검색
- **ADMIN:** 회원, 권한과 콘텐츠 운영

### 후속 확장 서비스

- **MARKET:** 강의, SaaS와 디지털 상품 판매
- **BILLING:** 결제, 환불, 구독과 정산
- **CONNECT:** 전문가와 사용자 네트워크
- **COMMUNITY / FEED:** 게시글, 댓글과 피드
- **COMPANIES:** AI 기업 정보와 조직 계정
- **ADS:** 광고 상품, 캠페인과 노출 관리

### 개발 방식

- LESSON 04부터 LESSON 18까지 하나의 실제 서비스를 계속 발전시킨다.
- 각 강의는 새로운 핵심 기능 하나를 중심으로 완결된 사용자 흐름을 만든다.
- 화면만 만드는 것이 아니라 데이터, 권한, 검증, 오류 처리와 운영 기능을 함께 고려한다.
- 미래 기능을 위해 불필요한 빈 테이블이나 코드를 미리 만들지는 않는다.
- 확장이 어려워지는 구조적 결정을 피하고 상태 모델과 모듈 경계는 미리 정의한다.

---

## 2. 기술 스택과 선택 이유

기존에 선정한 기술 스택과 모듈형 모놀리스 아키텍처를 유지한다.

### 애플리케이션

| 영역 | 기술 | 선택 이유 |
|---|---|---|
| 웹 프레임워크 | Next.js App Router | 공개 콘텐츠의 SEO와 회원·관리자 기능을 하나의 프로젝트에서 구현할 수 있다. |
| UI | React | 재사용 가능한 컴포넌트 기반 개발에 적합하다. |
| 언어 | TypeScript | 데이터 형식 오류를 조기에 발견하고 기능 확장 시 변경 영향을 파악하기 쉽다. |
| 스타일 | Tailwind CSS | 반응형 화면과 일관된 디자인 규칙을 빠르게 구현할 수 있다. |
| UI 컴포넌트 | shadcn/ui 기반 자체 컴포넌트 | 코드 소유권을 유지하면서 서비스 디자인에 맞게 수정할 수 있다. |
| 폼 | React Hook Form | 회원, 전문가, 콘텐츠와 프로젝트 입력 폼을 효율적으로 관리한다. |
| 검증 | Zod | 브라우저와 서버에서 같은 입력 검증 규칙을 재사용한다. |

### 데이터와 백엔드

| 영역 | 기술 | 선택 이유 |
|---|---|---|
| 데이터베이스 | PostgreSQL | 사용자, 권한, 수강, 프로젝트와 거래 같은 관계형 데이터에 적합하다. |
| 백엔드 플랫폼 | Supabase | PostgreSQL, Auth, Storage와 RLS를 통합 제공한다. |
| 인증 | Supabase Auth | 이메일 인증, 세션과 비밀번호 재설정을 지원한다. |
| 파일 저장 | Supabase Storage | 프로필, 도구, 뉴스, 과정과 프로젝트 파일을 저장한다. |
| DB 변경 관리 | Supabase SQL Migration | 테이블, 인덱스, 함수와 RLS 변경 이력을 재현 가능하게 관리한다. |

### 품질과 운영

| 영역 | 기술 | 선택 이유 |
|---|---|---|
| 패키지 관리 | pnpm | 빠르고 효율적으로 의존성을 관리한다. |
| 코드 검사 | ESLint | 잠재적 오류와 잘못된 패턴을 확인한다. |
| 코드 서식 | Prettier | 일관된 코드 형식을 유지한다. |
| 단위 테스트 | Vitest | 검증, 권한과 상태 전환 규칙을 빠르게 확인한다. |
| 브라우저 테스트 | Playwright | 인증, 수강, 프로젝트와 관리자 흐름을 실제 브라우저에서 검증한다. |
| 소스 관리 | Git + GitHub | 변경 이력, 코드 검토와 배포 자동화의 기반이다. |
| 배포 | Vercel | Next.js Preview와 운영 배포를 관리하기 쉽다. |
| 오류 추적 | Sentry 등 선택 도입 | 운영 중 발생하는 오류를 수집하고 원인을 확인한다. |

### 아키텍처 방식

BIZAITO는 초기부터 **모듈형 모놀리스**로 개발한다.

```text
Next.js 애플리케이션
├── 공개 페이지
├── 회원 페이지
├── 관리자 페이지
└── 기능 모듈
    ├── users
    ├── auth
    ├── pros
    ├── tools
    ├── news
    ├── academy
    ├── badges
    ├── projects
    ├── search
    └── admin
          │
          ▼
Supabase
├── PostgreSQL
├── Auth
└── Storage
```

- 하나의 애플리케이션으로 개발과 배포를 단순하게 유지한다.
- 기능별 업무 규칙과 데이터 접근을 각 모듈에 둔다.
- 서버가 처리할 수 있는 작업을 불필요하게 브라우저에 노출하지 않는다.
- MARKET, BILLING 등은 승인된 시점에 독립 기능 모듈로 추가한다.
- 규모와 운영 필요가 확인되기 전에는 마이크로서비스로 분리하지 않는다.

---

## 3. 전체 서비스 정보구조(IA)

### 최종 MVP IA

```text
BIZAITO
├── HOME
│   ├── 서비스 소개
│   ├── 추천 전문가
│   ├── 추천 도구
│   ├── 최신 뉴스
│   ├── 추천 과정
│   └── 신규 프로젝트
│
├── USERS / AUTH
│   ├── 회원가입
│   ├── 이메일 인증
│   ├── 로그인
│   ├── 비밀번호 재설정
│   ├── 사용자 프로필
│   ├── 내 수강 현황
│   ├── 내 프로젝트 활동
│   └── 획득 배지
│
├── PRO
│   ├── 전문가 등록
│   ├── 전문가 목록
│   ├── 전문가 상세
│   ├── 카테고리와 기술
│   └── 전문가 검색
│
├── TOOLS
│   ├── 도구 등록
│   ├── 카테고리
│   ├── 도구 목록
│   ├── 도구 상세
│   └── 도구 검색
│
├── NEWS
│   ├── 뉴스 목록
│   ├── 뉴스 상세
│   ├── 출처
│   └── 작성자와 수정 기록
│
├── ACADEMY
│   ├── 과정 목록
│   ├── 과정 상세
│   ├── 섹션과 레슨
│   ├── 수강 신청
│   ├── 학습 진도
│   ├── 평가
│   └── 과정 완료와 배지
│
├── BADGES
│   ├── 배지 정보
│   ├── 발급 조건
│   └── 사용자 획득 배지
│
├── PROJECTS
│   ├── 프로젝트 등록
│   ├── 프로젝트 목록
│   ├── 프로젝트 상세
│   ├── 전문가 지원
│   ├── 프로젝트 연결
│   └── 진행 상태
│
├── SEARCH
│   ├── 통합검색
│   └── 서비스 유형별 결과
│
├── SUPPORT
│   ├── 공지사항
│   ├── 이용약관
│   ├── 개인정보처리방침
│   └── 문의 안내
│
└── ADMIN
    ├── 운영 대시보드
    ├── 회원과 역할 관리
    ├── 전문가 관리
    ├── 도구 관리
    ├── 뉴스 관리
    ├── 과정과 수강 관리
    ├── 배지 관리
    ├── 프로젝트 관리
    ├── 카테고리 관리
    └── 감사 기록
```

### 후속 IA

```text
BIZAITO 확장
├── MARKET
│   ├── 상품
│   ├── 가격
│   ├── 주문
│   └── 이용 권한
├── BILLING
│   ├── 결제
│   ├── 환불
│   ├── 구독
│   └── 정산
├── CONNECT
├── COMMUNITY / FEED
├── COMPANIES
└── ADS
```

---

## 4. 최종 MVP 기능

### 4.1 공통 기반

- 모바일 우선 반응형 레이아웃
- 공통 헤더, 푸터와 내비게이션
- 최소 디자인 시스템과 재사용 UI
- 로딩, 빈 결과, 404, 권한 거부와 서버 오류 화면
- 페이지별 제목, 설명과 공유 이미지
- 사이트맵과 검색엔진 접근 설정
- 이용약관과 개인정보처리방침
- 기본 웹 접근성

### 4.2 USERS

비밀번호 기반 가입은 최소 8자를 요구하되 대문자나 특수문자를 필수로 강제하지 않는다. 영문 소문자와 숫자 조합을 허용하며 사용자가 대문자, 특수문자와 기타 허용 문자를 포함하는 것도 제한하지 않는다. 향후 취약·유출 비밀번호 차단을 별도 보안 정책으로 검토하고, 소셜 로그인은 비밀번호 입력이 없는 주요 가입 경로로 유지한다.

소셜 인증은 Google, Kakao, Naver, Apple을 목표 Provider로 하며 이메일 회원과 별도 회원 체계를 만들지 않고 동일한 Supabase Auth 사용자와 BIZAITO 프로필에 연결한다. Provider가 같은 이메일을 반환했다는 이유만으로 계정을 자동 병합하지 않으며, 기존 세션 재인증과 Provider 소유권 확인을 거치는 별도 Account Linking 정책을 적용한다. Apple의 이메일 가리기로 발급된 relay email은 임의 변경하거나 다른 계정과 합치지 않고 Apple provider identity와 함께 보존한다.

소셜 신규 가입도 `소셜 인증 → BIZAITO 필수 약관 동의 → 필요한 회원정보 확인 → 가입 완료 → Onboarding` 순서를 따른다. 선택적 마케팅 동의는 필수 약관과 분리한다. 실제 연동 단계에서는 `auth/social/google`, `auth/social/kakao`, `auth/social/naver`, `auth/social/apple`의 Provider별 adapter와 설정을 분리하고, 한 Provider 장애가 이메일 인증이나 다른 Provider에 전파되지 않게 한다. 현재 설치된 Supabase Auth SDK는 Google, Kakao, Apple Provider를 직접 표현하지만 Naver는 기본 Provider에 포함하지 않으므로 별도 OAuth/OIDC 연동 방식을 공식 문서와 보안 정책 검토 후 확정한다.

- 이메일 회원가입과 인증
- 로그인, 로그아웃과 비밀번호 재설정
- 사용자 프로필 생성과 수정
- 사용자 계정 상태 관리
- 복수 역할 구조
- 자신의 수강, 프로젝트 활동과 배지 확인

계정 상태:

```text
active → suspended
active → withdrawn
```

역할:

- `USER`: 일반 회원
- `EXPERT`: 승인된 전문가
- `EDITOR`: 허용된 콘텐츠 편집자
- `ADMIN`: 플랫폼 관리자

### 4.3 PRO

- 전문가 프로필 등록과 수정
- 관리자 검토와 승인
- 전문가 목록과 상세
- 카테고리와 기술 분류
- 이름, 소개, 전문 분야 기반 검색
- 경력과 포트폴리오

전문가 상태:

```text
draft → pending_review → published → archived
                     └→ rejected
```

후기, 유료 상담과 실시간 메시지는 후속 기능으로 둔다.

### 4.4 TOOLS

- 관리자 또는 허용된 등록자의 도구 등록
- 카테고리 관리
- 도구 목록과 상세
- 이름, 설명과 카테고리 검색
- 공식 URL, 가격 유형과 제공 기업 정보 표시
- 관리자 검토와 공개 상태 관리

도구 상태:

```text
draft → pending_review → published → archived
                     └→ rejected
```

리뷰, 도구 비교, 구매와 구독은 후속 기능으로 둔다.

### 4.5 NEWS

- 관리자 또는 편집자의 뉴스 등록
- 뉴스 목록과 상세
- 제목, 요약, 본문, 대표 이미지와 게시 일시
- 출처명, 원문 제목과 원문 URL
- 작성자와 최종 수정자
- 주요 수정 이력과 수정 사유
- 초안, 검토, 공개와 보관 상태

뉴스 상태:

```text
draft → pending_review → published → archived
                     └→ rejected
```

자동 수집과 AI 자동 게시는 후속 기능으로 둔다.

### 4.6 ACADEMY

- 과정 목록과 상세
- 과정 카테고리와 난이도
- 과정 섹션과 레슨
- 공개된 과정 수강 신청
- 사용자별 레슨 진도
- 평가 또는 퀴즈의 기본 구조
- 과정 완료 판정
- 과정 완료와 BADGE 연결
- 내 수강 현황

과정 상태:

```text
draft → pending_review → published → archived
```

수강 상태:

```text
enrolled → in_progress → completed
                     └→ cancelled
```

MVP의 평가는 기본 점수 또는 통과 여부를 기록하는 수준으로 시작한다. 고급 시험 감독, 과제 피드백, 유료 수강과 강사 정산은 후속 기능이다.

### 4.7 BADGES

- 배지 정의와 이미지
- 배지 발급 조건 설명
- 과정 완료에 따른 자동 또는 관리자 발급
- 관리자의 수동 발급과 회수
- 사용자와 전문가 프로필에 획득 배지 표시
- 발급자, 발급 근거와 발급 일시 기록
- 동일 사용자에게 동일 배지 중복 발급 방지

배지 상태:

```text
draft → active → archived
```

사용자 배지 상태:

```text
active → revoked
       └→ expired [향후]
```

### 4.8 PROJECTS

- 로그인 사용자의 프로젝트 등록
- 프로젝트 목록과 상세
- 관리자 검토와 공개
- 전문가의 지원 또는 참여 의사 제출
- 프로젝트 소유자 또는 관리자의 전문가 연결
- 사용자별 내 프로젝트와 지원 내역
- 진행 상태 관리

프로젝트 상태:

```text
draft → pending_review → open → matched → in_progress → completed
                     └→ rejected
open / matched      → cancelled
```

프로젝트 거래, 계약, 마일스톤 결제, 정산과 분쟁은 MVP 구현 범위에서 제외하되 별도 상태와 테이블로 확장할 수 있게 설계한다.

### 4.9 SEARCH

- PRO, TOOLS, NEWS, ACADEMY, PROJECTS 통합검색
- 공개 상태 데이터만 검색
- 콘텐츠 유형별 결과 구분
- 제목, 이름, 요약, 설명과 주요 키워드 검색
- 서비스별 카테고리 필터 확장 가능 구조
- PostgreSQL 검색과 인덱스로 시작

초기에는 별도 검색 서버를 사용하지 않는다. 데이터 규모와 검색 품질 요구가 증가하면 `search_documents`, 전문 검색 서비스 또는 벡터 검색을 검토한다.

### 4.10 ADMIN

- 관리자 전용 접근 제어
- 회원 상태와 역할 관리
- 전문가 검토, 승인, 수정과 보관
- 도구 등록 검토와 콘텐츠 관리
- 뉴스 작성자, 출처, 검토와 공개 관리
- 과정, 섹션, 레슨, 수강과 평가 관리
- 배지 생성, 발급과 회수
- 프로젝트 검토, 공개와 연결 상태 관리
- 카테고리 관리
- 주요 관리자 작업 감사 기록
- 운영 대시보드의 핵심 현황

복잡한 BI 차트보다 실제 운영에 필요한 목록, 검색, 상태 변경과 이력 확인을 우선한다.

---

## 5. 후속 확장 기능

### MARKET과 BILLING

- 강의, SaaS, 디지털 상품과 프로젝트 서비스 상품화
- 일회성 가격과 반복 가격
- 주문과 주문 항목
- 결제, 취소와 환불
- 정기 구독
- 구매 또는 구독 기반 이용 권한
- 판매자와 전문가 정산
- 프로젝트 마일스톤 결제
- 쿠폰, 영수증과 세금 처리

핵심 구조는 데이터 설계에 남기지만 실제 구현 시점은 후반 강의의 진행 상태와 MVP 완성도에 따라 판단한다. LESSON 18의 기본 성공 기준에 결제 구현을 강제하지 않는다.

결제 구현은 PG-neutral Payment Service를 먼저 정의한 뒤 PortOne V2 Sandbox, 토스페이먼츠 Test, 서버 검증·Webhook·대사, 취소·환불, ADMIN, 세무문서, 정산, Subscription 순으로 진행한다. 실제 지원범위와 계약조건을 최신 공식 자료로 확인하고 Production 계약·심사 Gate를 통과하기 전에는 실제 결제를 활성화하지 않는다.

### CONNECT와 COMMUNITY / FEED

- 사용자와 전문가 팔로우
- 게시글, 댓글과 반응
- 그룹과 관심 분야 네트워크
- 사용자 간 메시지
- 알림
- 신고, 차단과 제재

### COMPANIES

- AI 기업 목록과 상세
- 조직 계정과 멤버
- 기업과 도구, 전문가, 뉴스의 연결
- 기업 인증

### ADS

- 광고상품 Ladder: Entry `Ticker Ads`, Standard `Promotion Card`, Premium `Featured Sponsored`, 후속 `Self-Service Ads Platform`
- Ticker Ads는 짧은 문구와 승인된 Landing URL을 사용하는 저가 Entry 상품 후보로 두며 광고가 없을 때 숨김 또는 BIZAITO 자체 Promotion을 사용한다.
- 캠페인과 소재
- 노출 위치
- 노출과 클릭 기록
- 과금과 광고주 관리
- 승인·게시 상태, URL 안전성, 심사·중지와 Referral 회계를 분리한다.
- 상세 기준은 `docs/project-reference/ADS_MONETIZATION.md`를 따른다.

### 고급 AI 기능

- 자연어 통합검색
- 전문가, 도구와 과정 추천
- 뉴스 요약과 분류 보조
- 프로젝트 요구사항 자동 정리
- 프로젝트와 전문가 매칭 보조
- 사용자용 AI 비즈니스 어시스턴트

### MEMBER ENGAGEMENT ENGINE

- 회원 유입을 가입에서 끝내지 않고 개인화, 기회 발견, 행동, 성과, 기록, 관계, 거래와 재방문으로 연결한다.
- 로그인 회원의 개인화 시작점인 **TODAY — 오늘의 BIZAITO**와 개인 활동·자산 허브인 **MY BIZAITO**를 후속 Phase로 설계한다.
- NEWS, TOOLS, PRO, ACADEMY, PROJECTS와 향후 MARKET을 Opportunity Engine 및 Cross-Link Engine으로 연결한다.
- 저장, 팔로우, 알림, Mission, 설명 가능한 AI Business Score, People Connection과 AI Business Copilot은 독립 모듈로 단계적으로 구현한다.
- 체류시간은 보조 지표로만 사용하고 재방문, 유의미한 행동, 저장, 팔로우, 학습, 프로젝트, 콘텐츠와 거래 전환을 핵심 KPI 후보로 둔다.
- 상세 범위, 안전 원칙, 단계별 구현 순서와 LESSON 07 경계는 `docs/project-reference/MEMBER_ENGAGEMENT_ENGINE.md`를 따른다.

### MEMBER GROWTH ENGINE과 Referral

- 회원별 비식별 Referral Link, Social Share, 목적별 Landing, 가입·이메일 인증 후 원래 Context 복귀와 Attribution을 하나의 Growth Loop로 설계한다.
- 콘텐츠 공유는 HOME으로 일괄 이동시키지 않고 PRO, TOOLS, NEWS, ACADEMY, PROJECTS와 향후 MARKET의 관련 Landing 및 다음 행동으로 연결한다.
- Referral 기능과 경제적 Reward는 분리하며 초기에는 공유, 유입과 가입 전환 측정을 우선한다.
- Reward를 도입할 경우 추천자와 피추천인 모두에게 투명한 혜택을 제공하는 Double-sided Referral을 기본으로 하고, 경제적 보상은 직접추천 1단계에만 귀속한다.
- Credit, Point, 할인, 광고 Credit과 Activity Badge는 서로 다른 회계·세무·환불·유효기간·표시 정책을 검토한 뒤 확정한다.
- Referral URL, Attribution Window, 보상 조건과 소셜 API는 구현 전 Route·개인정보·법률·세무·광고표시·플랫폼 정책 검토 후 확정한다.
- 상세 요구사항과 Phase 계획은 `docs/project-reference/MEMBER_GROWTH_ENGINE.md`를 따른다.

### AUDIENCE / FUNNEL ANALYTICS ENGINE

- BIZAITO first-party Event Taxonomy를 중심으로 Traffic, Acquisition, Funnel, Drop-off, Retention, Referral, Campaign, Conversion과 Revenue 분석 기반을 설계한다.
- Essential, Analytics, Personalization, Advertising 목적을 분리하고 Consent Gate를 통과하지 않은 비필수 tracker와 외부 Pixel은 실행하지 않는다.
- Audience와 Retargeting은 회원 상태 변화에 따른 제외·이동 규칙과 최소 정보 전달을 기본으로 한다.
- AI Exit Analysis는 관측 사실, 이상징후, 추정 원인, 신뢰수준과 검증 방법을 구분하며 자동 수정하지 않는다.
- 실제 Event 수집, DB, Pixel, 광고 계정, Retargeting과 ADMIN Dashboard는 승인된 후속 Phase에서 구현한다.
- 상세 데이터 계약, 보안·보존 원칙과 Phase 계획은 `docs/project-reference/AUDIENCE_ANALYTICS_ENGINE.md`를 따른다.

---

## 6. 주요 페이지 목록

### 공개 페이지

| 페이지 | 추천 URL |
|---|---|
| 홈 | `/` |
| 전문가 목록 | `/pro` |
| 전문가 상세 | `/pro/[slug]` |
| 도구 목록 | `/tools` |
| 도구 상세 | `/tools/[slug]` |
| 뉴스 목록 | `/news` |
| 뉴스 상세 | `/news/[slug]` |
| 과정 목록 | `/academy` |
| 과정 상세 | `/academy/[slug]` |
| 프로젝트 목록 | `/projects` |
| 프로젝트 상세 | `/projects/[slug]` |
| 통합검색 | `/search?q=검색어` |
| 공지사항 | `/notices` |
| 이용약관 | `/terms` |
| 개인정보처리방침 | `/privacy` |

### 인증과 회원 페이지

| 페이지 | 추천 URL |
|---|---|
| 로그인 | `/login` |
| 회원가입 | `/signup` |
| 이메일 인증 안내 | `/verify-email` |
| 비밀번호 재설정 요청 | `/forgot-password` |
| 새 비밀번호 설정 | `/reset-password` |
| 마이페이지 | `/my` |
| 내 프로필 | `/my/profile` |
| 내 전문가 프로필 | `/my/pro` |
| 내 학습 | `/my/academy` |
| 내 프로젝트 | `/my/projects` |
| 내 배지 | `/my/badges` |
| 프로젝트 등록 | `/projects/new` |

### 관리자 페이지

| 페이지 | 추천 URL |
|---|---|
| 운영 대시보드 | `/admin` |
| 회원과 역할 | `/admin/users` |
| 전문가 | `/admin/pros` |
| 도구 | `/admin/tools` |
| 뉴스 | `/admin/news` |
| 과정과 수강 | `/admin/academy` |
| 배지 | `/admin/badges` |
| 프로젝트 | `/admin/projects` |
| 카테고리 | `/admin/taxonomy` |
| 감사 기록 | `/admin/audit-logs` |

---

## 7. 추천 폴더 구조

```text
bizaito/
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── pro/
│   │   │   ├── tools/
│   │   │   ├── news/
│   │   │   ├── academy/
│   │   │   ├── projects/
│   │   │   └── search/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── signup/
│   │   │   └── reset-password/
│   │   ├── my/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── forms/
│   │   └── shared/
│   ├── features/
│   │   ├── users/
│   │   ├── auth/
│   │   ├── pros/
│   │   ├── tools/
│   │   ├── news/
│   │   ├── academy/
│   │   ├── badges/
│   │   ├── projects/
│   │   ├── search/
│   │   └── admin/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── auth/
│   │   ├── permissions/
│   │   ├── validation/
│   │   ├── seo/
│   │   └── utils/
│   ├── config/
│   ├── hooks/
│   ├── types/
│   └── styles/
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   ├── architecture/
│   ├── database/
│   └── decisions/
├── .env.example
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

### 폴더 책임

- `app`: URL, 페이지, 레이아웃과 서버 진입점
- `components/ui`: 업무 영역과 무관한 기본 UI
- `components/shared`: 여러 서비스에서 공유하는 조합형 UI
- `features`: 서비스별 데이터 접근, 검증과 업무 규칙
- `lib/auth`: 인증 세션 처리
- `lib/permissions`: 역할과 리소스 소유권 검사
- `lib/supabase`: 브라우저와 서버의 Supabase 연결
- `supabase/migrations`: DB와 RLS 변경 이력
- `tests`: 단위 및 핵심 사용자 흐름 테스트
- `docs`: 데이터 모델과 중요 기술 결정

후속 기능 폴더를 미리 만들지 않는다. MARKET 또는 BILLING 구현이 승인되면 같은 모듈 원칙으로 추가한다.

---

## 8. 데이터베이스 주요 테이블

다음은 개념 설계다. 실제 컬럼, 제약조건과 RLS 정책은 각 LESSON에서 마이그레이션 전에 확정한다.

### USERS와 권한

| 테이블 | 목적 |
|---|---|
| `profiles` | Auth 사용자와 연결되는 기본 프로필과 계정 상태 |
| `roles` | 역할 정의 |
| `user_roles` | 사용자와 역할의 다대다 연결 |

비밀번호와 인증 토큰은 애플리케이션 테이블에 저장하지 않는다.

### 공통 분류와 파일

| 테이블 | 목적 |
|---|---|
| `categories` | 서비스별 카테고리와 계층 구조 |
| `tags` | 검색과 분류에 사용할 태그 |
| 서비스별 태그·카테고리 연결 테이블 | 명확한 외래키 관계 |
| `media_assets` | 파일 소유자, 경로, 형식, 크기와 공개 여부 |

범용 다형 관계를 무리하게 만들기보다 `professional_categories`, `tool_categories`, `course_categories`처럼 서비스별 연결 테이블을 사용한다.

### PRO

| 테이블 | 목적 |
|---|---|
| `professionals` | 사용자와 연결된 전문가 프로필과 검토 상태 |
| `professional_skills` | 기술과 전문 분야 |
| `professional_experiences` | 경력 |
| `professional_portfolios` | 포트폴리오와 외부 링크 |

### TOOLS

| 테이블 | 목적 |
|---|---|
| `tools` | 이름, 설명, 공식 URL, 가격 유형과 공개 상태 |
| `tool_features` | 도구의 주요 기능 |

MVP의 가격 유형은 표시 정보이며 실제 판매 가격과 분리한다.

### NEWS

| 테이블 | 목적 |
|---|---|
| `news_articles` | 제목, 요약, 본문, 출처, 작성자, 수정자와 상태 |
| `news_sources` | 반복 사용하는 출처 정보 |
| `news_revisions` | 주요 수정본, 수정자, 시각과 사유 |

### ACADEMY

| 테이블 | 목적 |
|---|---|
| `courses` | 과정 소개, 난이도, 공개 상태와 완료 기준 |
| `course_instructors` | 과정과 전문가 또는 강사 연결 |
| `course_sections` | 과정 섹션과 순서 |
| `course_lessons` | 레슨 내용, 유형과 순서 |
| `enrollments` | 사용자 수강 상태와 시작·완료 시각 |
| `lesson_progress` | 사용자별 레슨 진도 |
| `assessments` | 평가 또는 퀴즈 정의 |
| `assessment_attempts` | 사용자 응시와 점수·통과 결과 |

### BADGES

| 테이블 | 목적 |
|---|---|
| `badges` | 배지 이름, 설명, 이미지와 상태 |
| `badge_rules` | 과정 완료 등 발급 조건 |
| `user_badges` | 사용자, 배지, 발급자, 근거, 시각과 상태 |

`user_badges`에는 사용자와 배지 조합의 고유 제약을 두고, 자동 발급 작업은 반복 실행되어도 중복 발급되지 않게 한다.

### PROJECTS

| 테이블 | 목적 |
|---|---|
| `projects` | 요구사항, 일정, 예산 범위, 소유자와 상태 |
| `project_attachments` | 첨부파일 메타데이터 |
| `project_applications` | 전문가의 지원 또는 참여 의사 |
| `project_matches` | 프로젝트와 전문가의 연결 및 상태 |
| `project_status_history` | 상태 변경자, 시각과 사유 |

### SEARCH와 운영

| 테이블 | 목적 |
|---|---|
| `admin_audit_logs` | 관리자 역할 변경과 중요 콘텐츠 작업 기록 |
| `search_documents` | 데이터 규모 증가 시 도입할 통합 검색 문서. 초기에는 선택 사항 |

초기 SEARCH는 원본 테이블과 PostgreSQL 인덱스를 사용한다. 기능별 검색이 반복되고 규모가 커지면 `search_documents`에 공개 데이터만 동기화한다.

### 공통 데이터 규칙

- 주요 테이블에는 ID, 생성일과 수정일을 둔다.
- 공개 콘텐츠에는 고유 `slug`를 둔다.
- 시간은 UTC로 저장하고 화면에서 사용자 또는 서비스 시간대로 표시한다.
- 필수 관계에는 외래키를 사용한다.
- slug, 역할 연결, 수강, 지원과 배지 발급의 중복은 고유 제약으로 방지한다.
- 콘텐츠에는 명확한 상태와 게시 시각을 둔다.
- 상태 전환은 서버에서 허용된 흐름인지 검증한다.
- 공개 콘텐츠와 거래 기록은 물리 삭제보다 보관 상태를 우선한다.
- 검색, 목록, 상태, 소유자와 게시일 조회에 필요한 인덱스를 둔다.
- 작성자, 수정자, 승인자와 상태 변경 시각을 기록한다.

### MARKET과 BILLING 확장 모델

MVP에서 반드시 생성하는 테이블이 아니라 후반 강의에서 구현 여부를 판단할 설계 후보다.

| 영역 | 후보 테이블 |
|---|---|
| 상품 | `products`, `prices` |
| 주문 | `orders`, `order_items` |
| 이용 권한 | `entitlements`, `licenses` |
| 결제 | `billing_customers`, `payments`, `refunds` |
| 구독 | `subscriptions`, `subscription_items` |
| 이벤트 | `billing_events` |
| 정산 | `transactions`, `payouts` |
| 프로젝트 거래 | `project_proposals`, `project_contracts`, `project_milestones`, `project_disputes` |

확장 원칙:

- MARKET은 상품, 가격, 주문과 이용 권한을 담당한다.
- BILLING은 외부 결제, 환불, 구독과 정산을 담당한다.
- PROJECTS는 프로젝트 등록, 연결, 계약과 수행 상태를 담당한다.
- 주문, 결제, 구독과 프로젝트 수행 상태를 하나의 상태로 합치지 않는다.
- 결제 웹훅은 서명을 검증하고 고유 이벤트 ID로 중복 처리를 방지한다.
- 금액은 부동소수점이 아닌 최소 통화 단위의 정수 또는 정확한 decimal로 저장한다.
- 결제 성공과 이용 권한 부여를 분리하고 각각 기록한다.
- 결제와 거래 기록은 물리 삭제하지 않는다.

---

## 9. LESSON 04 ~ LESSON 18 개발 로드맵

각 LESSON은 새로운 핵심 기능을 추가하고, 관련 데이터·권한·검증·오류 처리와 최소 테스트까지 완료하는 것을 원칙으로 한다.

### LESSON 04 — 프로젝트 기반 구축

목표: 모든 후속 강의가 사용할 안정적인 개발 기반을 만든다.

- Git 저장소와 브랜치 원칙
- Next.js App Router, TypeScript와 pnpm 프로젝트
- Tailwind CSS, ESLint와 Prettier
- 환경변수 규칙과 `.env.example`
- 기본 폴더와 모듈 경계
- README 실행 방법
- 기본 빌드와 코드 검사 확인

완료 기준: 새 환경에서 설치, 개발 서버, 검사와 빌드 절차를 재현할 수 있다.

### LESSON 05 — IA와 디자인 시스템

목표: 모든 핵심 서비스가 연결되는 공통 화면 기반을 만든다.

- 전역 IA와 URL 구조
- 모바일 우선 공통 레이아웃
- 헤더, 푸터와 내비게이션
- 색상, 글꼴, 간격과 반응형 기준
- 버튼, 입력창, 카드, 배지와 상태 UI
- 로딩, 빈 결과, 오류와 404 화면

완료 기준: 주요 URL의 화면 골격과 재사용 UI가 일관되게 표시된다.

### LESSON 06 — Supabase와 데이터 보안 기반

목표: DB 변경과 접근 권한을 안전하게 관리하는 기반을 만든다.

- Supabase 프로젝트와 환경 분리 원칙
- 브라우저·서버 클라이언트 분리
- SQL Migration과 Seed 규칙
- Storage 버킷과 파일 정책
- RLS 기본 패턴
- 서버 입력 검증과 오류 처리
- 운영 비밀키 관리

완료 기준: 샘플 데이터에 대해 공개, 본인, 편집자와 관리자 접근을 구분할 수 있다.

### LESSON 07 — 회원가입과 로그인

목표: 실제 사용자 인증 흐름을 완성한다.

- 이메일 회원가입과 인증
- 로그인과 로그아웃
- 세션 갱신
- 비밀번호 재설정
- 인증 콜백과 안전한 리디렉션
- 인증 오류와 중복 가입 처리
- Google, Kakao, Naver, Apple 소셜 인증과 안전한 Account Linking. Provider 자격증명과 Callback 정책이 확정되기 전에는 공통 UI와 연결 경계만 준비하며 인증 성공을 모사하지 않는다.
- 가입 입력은 짧게 유지하고, 관심분야·찾는 것·제공 가능한 것·전문분야와 역량은 가입 후 별도 Onboarding으로 확장할 수 있게 한다.
- Social First와 최소 Email 가입을 유지하고, 이름·전화번호·회사·직업·사업·PRO·정산정보를 초기 가입조건으로 추가하지 않는다.
- 가입 직후에는 빈 Dashboard 대신 현재 실제 제공되는 TOOLS, ACADEMY, PRO 또는 PROJECTS 탐색을 첫 행동으로 제안하며 긴 설문은 강제하지 않는다.
- Progressive Trust Level 1~5에 따라 Profile, 본인확인, PRO/판매자 검증, 계약·결제·정산 보안을 필요한 시점에 단계적으로 적용한다.
- Social Consent Gate는 Provider Callback 검증과 기존 Account 확인 뒤, Account 활성화 직전에 필수동의만 받는다. 현재 Version에 이미 동의한 기존 회원과 안전한 Provider Link에는 불필요하게 반복 표시하지 않는다.
- 이 LESSON에서는 Engagement Engine의 데이터 모델이나 TODAY, Opportunity, Mission, Business Score, Copilot, MY BIZAITO 전체를 구현하지 않는다.
- Referral Link, Social Share API, Attribution, Campaign, Reward와 Referral Dashboard도 이 LESSON에서 구현하지 않는다.
- Event Tracking, Consent UI, Pixel/Tag, Audience, Funnel, Retargeting과 AI Exit Analysis도 이 LESSON에서 구현하지 않는다.
- 회원가입 UI는 필수·선택 동의, 전체 동의 편의 기능과 상세보기 확장성을 제공하되 최종 법률문안, Consent DB, 역할별 계약과 전자 고지는 후속 Phase로 넘긴다.

완료 기준: 신규 사용자가 가입부터 재로그인까지 완료할 수 있다.

### LESSON 08 — 사용자 프로필, 역할과 권한

목표: USERS와 전체 서비스 권한의 기반을 완성한다.

- `profiles`, `roles`, `user_roles`
- 프로필 생성과 수정
- 계정 상태
- 복수 역할과 권한 검사 함수
- 일반 사용자의 역할 변경 차단
- 최초 관리자 지정 절차
- 역할 변경 감사 로그

완료 기준: 사용자, 전문가, 편집자와 관리자의 접근 차이가 서버와 DB에서 적용된다.

### LESSON 09 — PRO 전문가 서비스

목표: 전문가 등록부터 공개 탐색까지 완성한다.

- 전문가 프로필, 기술, 경력과 포트폴리오
- 등록, 수정과 관리자 승인
- 목록과 상세
- 카테고리와 기본 검색
- 공개·비공개 RLS

완료 기준: 승인된 전문가만 공개되고 자신의 초안은 본인만 관리할 수 있다.

### LESSON 10 — TOOLS 디렉터리

목표: AI 도구를 구조화해 등록하고 탐색할 수 있게 한다.

- 도구와 주요 기능 데이터
- 카테고리
- 등록과 검토
- 목록, 상세와 기본 검색
- 공식 URL과 가격 유형
- 이미지 업로드

완료 기준: 공개 도구를 카테고리와 검색으로 찾고 상세를 확인할 수 있다.

### LESSON 11 — NEWS와 출처 관리

목표: 책임 있는 뉴스 게시와 수정 흐름을 완성한다.

- 뉴스, 출처와 수정 이력
- 작성자, 수정자와 승인자
- 작성, 검토, 공개와 보관
- 목록과 상세
- 출처와 원문 링크 표시
- 저작권과 외부 링크 원칙

완료 기준: 공개 뉴스의 출처와 작성 책임이 명확하고 주요 수정 이력을 추적할 수 있다.

### LESSON 12 — ACADEMY 과정과 레슨

목표: 학습 콘텐츠의 기본 계층을 완성한다.

- 과정, 강사, 섹션과 레슨
- 과정 목록과 상세
- 카테고리, 난이도와 학습 목표
- 레슨 순서와 공개 범위
- 관리자 과정 관리

완료 기준: 공개 과정의 구조와 레슨을 올바른 순서로 탐색할 수 있다.

### LESSON 13 — 수강, 진도와 평가

목표: 사용자별 학습 상태를 실제로 기록한다.

- 수강 신청
- 레슨 진도와 완료
- 평가와 응시 결과
- 과정 완료 판정
- 내 학습 화면
- 중복 수강과 진도 권한 제어

완료 기준: 사용자가 과정을 수강하고 진도와 평가 결과를 확인할 수 있다.

### LESSON 14 — BADGES와 성과 연결

목표: 학습과 전문성 성과를 사용자 프로필에 연결한다.

- 배지 정의와 발급 조건
- 과정 완료 자동 발급 또는 관리자 승인 발급
- 수동 발급과 회수
- 사용자 배지 이력
- 프로필 배지 표시
- 중복 발급 방지와 멱등성

완료 기준: 조건을 충족한 사용자가 배지를 받고 프로필에서 확인할 수 있다.

### LESSON 15 — PROJECTS와 전문가 연결

목표: 프로젝트 의뢰와 전문가 참여의 핵심 흐름을 완성한다.

- 프로젝트 등록, 검토와 공개
- 목록과 상세
- 전문가 지원
- 프로젝트 소유자 또는 관리자 연결
- 상태 변경과 이력
- 내 프로젝트와 지원 내역
- 거래 확장 경계 확인

완료 기준: 프로젝트가 등록·공개되고 전문가 지원 또는 연결까지 진행된다.

### LESSON 16 — 주요 서비스 통합검색

목표: 여러 서비스의 공개 정보를 하나의 검색 경험으로 연결한다.

- PRO, TOOLS, NEWS, ACADEMY, PROJECTS 검색
- PostgreSQL 텍스트 검색과 인덱스
- 콘텐츠 유형별 결과
- 공개 상태 필터
- 검색어 검증, 빈 결과와 페이지네이션
- 향후 `search_documents`와 AI 검색 확장점

완료 기준: 하나의 검색어로 주요 서비스의 공개 결과를 구분해 찾을 수 있다.

### LESSON 17 — ADMIN과 운영 보안

목표: 운영자가 핵심 서비스를 안전하게 관리하도록 통합한다.

- 회원 상태와 역할 관리
- PRO, TOOLS, NEWS 관리
- ACADEMY, 수강과 BADGES 관리
- PROJECTS 검토와 연결 관리
- 카테고리 관리
- 감사 로그
- 권한 우회, RLS와 파일 업로드 점검
- MARKET과 BILLING 구현 여부 재평가

완료 기준: 운영자가 DB 직접 수정 없이 핵심 데이터를 관리하고 중요 작업을 추적할 수 있다.

### LESSON 18 — 품질 검증과 실제 배포

목표: BIZAITO 최종 MVP를 실제 도메인에서 운영 가능한 상태로 출시한다.

- 핵심 사용자 흐름 테스트
- RLS와 관리자 권한 테스트
- 모바일, 접근성과 주요 브라우저 점검
- 성능과 이미지 최적화
- SEO, 사이트맵과 robots 설정
- 오류 추적과 운영 로그
- 운영 DB 마이그레이션
- Vercel 운영 배포
- 실제 도메인, DNS와 HTTPS
- 백업과 복구 방법
- 출시 체크리스트와 배포 후 점검

완료 기준: 문서 앞부분의 최종 MVP 출시 성공 기준을 모두 충족한다.

---

## 10. 배포 구조

```text
사용자 브라우저
      │ HTTPS + 실제 도메인
      ▼
Vercel
└── Next.js 애플리케이션
    ├── 공개 페이지
    ├── 회원 페이지
    ├── 관리자 페이지
    ├── 서버 컴포넌트
    └── 서버 액션 또는 API Route
             │
             ▼
Supabase
├── PostgreSQL
├── Auth
└── Storage

외부 서비스 [필요 시]
├── 트랜잭션 이메일
├── 오류 추적
├── 서비스 분석
└── 결제대행사 [후속 판단]
```

### 환경

- **Local:** 개발과 마이그레이션 작성
- **Preview:** 기능별 배포 검토
- **Staging:** 운영과 유사한 최종 검수. 팀과 운영 상황에 맞춰 도입
- **Production:** 실제 사용자와 운영 데이터

### 배포 원칙

- 중요 변경은 Preview 또는 Staging에서 확인한 뒤 Production에 반영한다.
- 운영 DB를 대시보드에서 임의 변경하지 않고 마이그레이션을 적용한다.
- 비밀키는 배포 플랫폼의 환경변수와 안전한 저장소에서 관리한다.
- 배포 전 타입, 린트, 빌드와 핵심 테스트를 실행한다.
- 애플리케이션 롤백과 데이터베이스 복구를 구분한다.
- 정기 백업과 실제 복구 가능성을 확인한다.
- 배포 후 인증, 검색, 수강, 프로젝트와 ADMIN의 핵심 흐름을 점검한다.

---

## 11. 회원 권한과 보안 원칙

### 역할과 관리자 보호

- 회원가입 계정에는 `USER` 역할만 부여한다.
- 클라이언트가 보낸 역할, 소유자 ID와 공개 상태를 신뢰하지 않는다.
- 일반 사용자는 `roles`와 `user_roles`를 생성·수정·삭제할 수 없다.
- 역할 변경은 인증된 관리자 전용 서버 작업으로만 처리한다.
- 서버에서 요청자의 실제 `ADMIN` 역할을 다시 확인한다.
- 관리자 화면을 숨기는 것만으로 권한을 보호하지 않는다.
- Next.js 서버 검사와 Supabase RLS를 함께 적용한다.
- 서비스 역할 키를 브라우저에 노출하지 않는다.
- 역할 부여, 회수와 중요 상태 변경을 감사 로그에 기록한다.
- 최초 관리자는 통제된 배포 절차로 지정한다.
- 마지막 최고 관리자 제거를 방지한다.
- 관리자 계정에는 다중 인증을 우선 적용한다.

### 소유권과 공개 범위

- 공개 페이지는 `published` 상태만 조회한다.
- 사용자는 자신의 프로필과 자신이 작성한 허용 상태 데이터만 수정한다.
- 전문가는 자신의 전문가 초안을 수정할 수 있지만 직접 공개할 수 없다.
- 프로젝트 소유자와 지원 전문가가 볼 수 있는 비공개 정보를 구분한다.
- 수강 진도와 평가 결과는 본인 및 허용된 관리자만 조회한다.
- 배지 발급과 회수는 관리자 또는 검증된 서버 자동화만 수행한다.
- 감사 로그는 일반 관리자도 임의 수정하거나 삭제할 수 없게 한다.

### 입력, 요청과 상태 전환

- 모든 입력을 서버에서 다시 검증한다.
- 문자열 길이, URL, 숫자 범위, 필수값과 허용 상태를 제한한다.
- 사용자 HTML은 허용 범위를 정하고 안전하게 정제한다.
- 안전한 SDK와 매개변수화된 쿼리를 사용한다.
- 인증, 제출과 중요 상태 변경에는 요청 빈도 제한을 검토한다.
- 상태 전환은 허용된 이전·다음 상태인지 서버에서 검사한다.
- 같은 요청이 반복되어도 수강, 배지, 지원과 향후 결제가 중복되지 않게 한다.
- 오류 메시지와 로그에 내부 쿼리, 비밀키와 개인정보를 노출하지 않는다.

### 파일

- 파일 크기, 실제 MIME 유형과 허용 확장자를 검사한다.
- 실행 파일과 위험한 HTML 업로드를 금지한다.
- 공개 이미지와 비공개 프로젝트 첨부파일의 버킷과 정책을 분리한다.
- 비공개 파일은 권한이 제한된 서명 URL을 사용한다.
- 원본 파일명을 저장 경로로 신뢰하지 않는다.
- 파일 소유권과 업로드 권한을 Storage 정책으로 제한한다.

### 개인정보와 콘텐츠

- 필요한 최소 개인정보만 수집한다.
- 수집 목적, 보관 기간, 탈퇴와 삭제 절차를 안내한다.
- 비밀번호와 인증 토큰을 자체 테이블에 저장하지 않는다.
- 개인정보를 분석 이벤트와 오류 로그에 남기지 않는다.
- 뉴스의 출처와 원문 링크를 표시하고 저작권을 확인한다.
- 원문 전체를 허가 없이 복제하지 않는다.
- 프로젝트 작성 시 개인정보와 영업 비밀 공개 위험을 안내한다.

### 향후 결제

- 카드 번호를 BIZAITO DB에 직접 저장하지 않는다.
- 검증된 결제대행사의 보안 결제 방식을 사용한다.
- 웹훅 서명과 고유 이벤트 ID를 검증한다.
- 가격, 통화, 할인과 상품은 서버에서 재확인한다.
- 주문 상태와 결제 상태를 분리한다.
- 결제, 환불과 정산 기록을 임의 수정하거나 삭제하지 않는다.

---

## 12. 향후 기능 추가 시 개발 원칙

### 사용자 가치

- 기능마다 대상 사용자, 해결 문제와 성공 지표를 먼저 정의한다.
- 각 LESSON은 사용자가 실제로 끝까지 수행할 수 있는 흐름을 만든다.
- 승인되지 않은 부가 기능으로 핵심 강의 목표를 흐리지 않는다.
- Header, Navigation, Auth, Search, Form, Dashboard와 Checkout은 익숙한 Pattern을 우선하고 BIZAITO 차별화는 실제 업무 감소와 서비스 연결에서 검증한다.
- AI 결과는 관측 사실, 시스템 계산, AI 추천과 AI 추론을 구분하고 중요한 행동에는 사용자 확인과 통제권을 유지한다.
- 신규 기능은 이해 가능성, 업무 감소, AI 필요성, 서비스 연결, 재방문 가치와 사업가치를 묻는 Differentiation Test를 통과해야 한다.

### 모듈 경계

- USERS, PRO, TOOLS, NEWS, ACADEMY, BADGES, PROJECTS, SEARCH와 ADMIN의 책임을 분리한다.
- 페이지는 URL과 화면 조립에 집중하고 업무 규칙은 `features`에 둔다.
- 외부 API와 서비스는 전용 연결 계층을 통해 사용한다.
- 검증된 공통 코드만 shared 또는 lib로 이동한다.
- MARKET, BILLING과 PROJECTS의 상태와 책임을 섞지 않는다.
- Engagement 기능은 `today`, `opportunity`, `recommendations`, `missions`, `saved-items`, `follows`, `notifications`, `business-score`, `dashboard`, `copilot` 경계로 분리하고 하나의 거대한 파일이나 서비스로 결합하지 않는다.
- Growth Engine은 유입·가입·신규 회원 획득을, Engagement Engine은 개인화·행동·성과·관계·재방문을 주 책임으로 하되, 추천과 신규 유입으로 이어지는 순환 지점은 명시적인 인터페이스로 연결한다.
- Referral 구현은 `referral`, `social-share`, `landing`, `attribution`, `campaign`, `reward`, `referral-analytics`, `abuse-detection` 경계로 분리하고 경제적 Reward가 기본 Referral과 Attribution을 오염시키지 않게 한다.
- 분석 기능은 `analytics`, `events`, `tracking`, `consent`, `attribution`, `audiences`, `retargeting`, `funnels`, `reports`, `experiments` 경계로 분리하며 페이지에 외부 Pixel 코드를 직접 배치하지 않는다.
- 공식 문서는 `documents`, `document-versions`, `consents`, `contracts`, `delivery-records`, `document-admin` 경계로 분리하며 문안과 버전을 페이지 코드에 하드코딩하지 않는다.

### 데이터와 변경 관리

- 모든 DB 변경은 마이그레이션으로 기록한다.
- 새 테이블과 함께 외래키, 고유 제약, 인덱스와 RLS를 설계한다.
- 미래 기능의 빈 테이블을 필요 이상으로 미리 생성하지 않는다.
- 상태 모델과 상태 전환 권한을 구현 전에 정의한다.
- 기존 데이터가 있는 구조를 변경할 때 이전과 호환 절차를 준비한다.
- 작성자, 수정자, 승인자와 변경 시각을 보존한다.

### 테스트와 품질

- 인증, 권한, 상태 전환과 입력 검증에는 단위 테스트를 작성한다.
- 회원가입, 전문가 승인, 수강, 배지, 프로젝트와 ADMIN에는 브라우저 테스트를 작성한다.
- 버그 수정 시 가능한 경우 재발 방지 테스트를 추가한다.
- 외부 서비스는 테스트에서 대체하거나 격리할 수 있게 한다.
- 타입 검사, 린트와 빌드 오류가 없는 상태를 각 LESSON 완료 기준으로 삼는다.

### 접근성, 성능과 SEO

- 모바일을 우선하고 데스크톱으로 확장한다.
- 키보드 사용, 폼 레이블, 오류 안내와 색상 대비를 확인한다.
- 공개 콘텐츠는 고유 URL, 메타데이터와 검색 가능한 HTML 구조를 가진다.
- BIZAITO의 모든 공개 페이지와 공개 콘텐츠는 콘텐츠 유형에 맞는 SEO/GEO/AEO 기준을 적용한다.
- 상세 구현 및 검증 기준은 `docs/project-reference/SEO_GEO_AEO.md`를 따른다.
- AI 자동생성 저품질 페이지의 대량 게시는 금지한다.
- 이미지와 브라우저 JavaScript를 최적화한다.
- 목록은 데이터 증가에 맞춰 페이지네이션과 인덱스를 사용한다.
- 성능 최적화는 측정 결과에 근거한다.

### 운영 가능성

- 사용자에게 노출되는 콘텐츠에는 관리자 관리 흐름을 함께 만든다.
- 자동화 실패 시 운영자가 안전하게 수동 처리할 방법을 둔다.
- 중요 작업과 상태 변경은 감사 가능한 기록을 남긴다.
- 배포, 롤백, 백업과 복구 절차를 문서화한다.
- 문서와 실제 구현이 다르면 해당 LESSON에서 문서를 함께 수정한다.

---

## 최종 범위 요약

```text
최종 MVP 핵심
├── USERS
├── PRO
├── TOOLS
├── NEWS
├── ACADEMY
├── BADGES
├── PROJECTS
├── SEARCH
└── ADMIN

구조와 확장성 확보, 구현 시점 후반 재판단
├── MARKET
├── BILLING
├── 결제
└── 구독

MVP 완성도에 따른 후속 확장
├── CONNECT
├── COMMUNITY / FEED
├── COMPANIES
└── ADS
```

BIZAITO는 LESSON 04부터 기반, 데이터, 인증, 핵심 서비스를 순차적으로 구축하고 LESSON 18에서 실제 도메인에 배포한다. 최종 MVP는 단순 콘텐츠 전시가 아니라 사용자 인증, 전문가, 도구, 뉴스, 학습, 배지, 프로젝트 연결, 검색과 관리자 운영이 하나의 데이터 및 권한 체계로 작동하는 실제 서비스여야 한다.
