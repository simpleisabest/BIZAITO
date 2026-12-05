# BIZAITO 플랫폼 포지셔닝과 구현 현황 (2026-12-05)

## 1. 문서 지위

이 문서는 `PROJECT_PLAN.md`(기능 범위)와 `MASTER_PRODUCT_VISION.md`(장기 비전)를 대체하지 않는다.
2026-12-05 대표 지시에 따라 **시장 진입 순서와 첫 화면의 포지셔닝**을 정리하고, 현재 저장소에서
무엇이 동작하고 무엇이 남았는지를 한 표로 맞춘다. 기능 요구사항의 최종 기준은 계속
`PROJECT_PLAN.md`와 `docs/project-reference/*`이다.

## 2. 한 줄 포지셔닝

> **BIZAITO는 AI 전문 채널이자 디지털 스토어다.**
> AI 뉴스로 유입을 만들고, 전문가가 전자책·AI 에이전트·SaaS·PWA·강의를 등록하면
> AI가 상세페이지를 만들고, 회원은 가입 후 구매한다.

> **2026-12-05 개정:** 대표님 확정에 따라 `/market`을 `/store`로 통합했다. 스토어는 구글
> 플레이스토어형 오픈 쇼핑몰이며, 아래 표의 MARKET은 모두 STORE로 읽는다. 상세는
> `docs/project-reference/STORE_CATALOG_2026.md`를 따른다.

기존 PRD의 IA(HOME · PRO · TOOLS · NEWS · ACADEMY · BADGES · PROJECTS · SEARCH · ADMIN,
후속 MARKET · BILLING)는 유지한다. 달라지는 것은 **MARKET을 "후속 확장"이 아니라 첫 화면의
중심 진입점으로 올린 것**과, 뉴스를 단순 콘텐츠가 아니라 **유입 엔진**으로 정의한 것이다.

## 3. 4가지 핵심 아키텍처

### 3-1. 크몽식 2-트랙 진입

| 트랙 | 대상 | 하는 일 | 첫 화면 |
|---|---|---|---|
| 일반 회원 | AI를 찾고 사는 사람 | 뉴스·SaaS 비교, 전문가 의뢰, 구매·이용 | `/signup`, `/market` |
| 전문가·셀러 | SaaS를 팔려는 사람 | SaaS 등록, AI 상세페이지, 판매·정산 | `/seller` |

- 홈 히어로 아래에서 좌(회원)·우(셀러)로 분리한다. (`src/components/home/track-selector.tsx`)
- 두 트랙은 같은 계정 체계를 쓰고, 역할(`USER` → `EXPERT`)에 따라 화면만 달라진다.

### 3-2. AI 뉴스 레이더 + SEO/GEO/AEO 유입

```text
공식 API · RSS · 뉴스룸
  → 수집 → 중복 제거 → 팩트체크 → 편집 승인 → 발행
  → SEO(SSR·sitemap·canonical·구조화 데이터)
  → AEO(질문형 결론→근거→출처 구조)
  → GEO(정의·비교·확인일·원출처 제공)
  → 기사 안에서 SaaS 비교 → MARKET 이동
```

- 원칙 문서: `docs/project-reference/NEWS_AUTOMATION.md`, `SEO_GEO_AEO.md`
- 금지: 기사 전문 복제, 이미지 무단 사용, 단순 AI 재작성, 출처 없는 자동 대량 발행.

### 3-3. SaaS 스토어 + AI 상세페이지 자동 생성

```text
셀러가 SaaS 정보 입력
  → AI가 상세페이지 초안 생성
  → 셀러 검토·수정
  → BIZAITO 검토(출처·권리·링크)
  → MARKET 공개
  → 회원 결제 · 이용 권한 부여
  → 판매 내역 · 정산
```

- MARKET은 상품·가격·주문·이용 권한을, BILLING은 결제·환불·구독·정산을 맡는다.
  (`PROJECT_PLAN.md` 8장 MARKET/BILLING 확장 모델)
- AI는 초안을 만들 뿐 공개·가격·계약을 확정하지 않는다.

### 3-4. 회원·결제·보안

| 영역 | 기준 |
|---|---|
| 로그인 | Google → Apple → 이메일 순서. Apple은 Supabase Provider 활성화 후 연다. |
| 세션·권한 | Supabase Auth + `profiles` + `user_roles`, 서버에서 역할 검사 |
| 데이터 | 테이블별 RLS, 공개 콘텐츠와 거래 기록 분리, 관리자 감사 로그 |
| 결제 | PG-neutral Payment Port → PortOne V2 Adapter(후보) → 서버 검증·Webhook·대사 |
| 금지 | 브라우저 콜백만으로 결제 확정, Client가 보낸 금액을 원장에 기록 |

## 4. 메뉴별 최종 포지셔닝

| 메뉴 | 포지셔닝 | 이번 구현 |
|---|---|---|
| **NEWS** | 전 세계 AI 뉴스 + 좋은 SaaS 소개·비교. 레이더 수집과 SEO/GEO/AEO 유입. | 채널 소개 띠와 레이더 파이프라인 표시(`news-channel-intro.tsx`). 목록 본문은 기존 파일럿/데모 데이터 유지. |
| **ACADEMY** | 클라우드템 중심 커머스 자동화 + AI 바이브 코딩 중심 교육. | 두 트랙 소개와 학습 흐름(과정→레슨→진도→평가→배지) 표시. 수강·결제는 준비 중. |
| **STORE** | 전문가가 전자책·AI 에이전트·SaaS·PWA·강의를 등록하고, AI가 상세페이지를 자동 생성해 판매하는 디지털 스토어. | 통합 검색·가격 필터·정렬·카테고리 자동 진열(`/store`), 전자책 결제·즉시 다운로드(포트원 V2), 셀러 흐름·입점 안내(`/seller`). 외부 셀러 결제·정산은 준비 중. |
| **TOOLS** | PRD 정의 그대로. 도구 목록·카테고리·검색, 공식 URL·가격 유형·제공 기업 표시, 운영자 검토 후 공개. | 검색·목록·가격 유형·제공 기업 표시. 등록 화면은 준비 중. |
| **PRO** | 전문가 등록 → 검증 → 공개 → 의뢰·매칭. | 분야·절차·등록 항목 안내. 등록 화면 준비 중, 상담 접수. |
| **PROJECTS** | 의뢰 정리 → 전문가 매칭 → 진행 → 완료. | 의뢰 유형·절차 안내. 등록 화면 준비 중, 상담 접수. |

## 5. 구현 현황 (2026-12-05 기준)

| 기능 | 상태 | 근거 |
|---|---|---|
| 이메일 회원가입·로그인·비밀번호 재설정 | 구현 | `src/lib/auth`, `src/app/login`, `src/app/signup`, migration `20260825074537_create_auth_foundation.sql` |
| 필수 약관·개인정보 동의 Gate | 구현 | `src/lib/auth/consent-flow.ts`, migration `20260825190000_create_versioned_consent_engine.sql` |
| Google 소셜 로그인 | 구현 | `src/components/auth/social-auth-buttons.tsx`, `src/lib/auth/social/providers.ts` |
| Apple 소셜 로그인 | 미구현 | `supabase/config.toml` `[auth.external.apple] enabled = false` |
| 카카오·네이버 로그인 | 코드 있음 · 미노출 | provider 정의는 있으나 현재 화면에 노출하지 않음 |
| 프로필·계정 관리·탈퇴 | 구현 | `src/app/my/*`, migration `20260827090000` 등 |
| RLS·관리자 권한 기반 | 구현(기반) | migration `20260829170000_create_admin_authorization_foundation.sql`, `src/lib/admin` |
| 통합검색(공개 서비스) | 구현(정적 카탈로그) | `src/lib/search/public-search-catalog.ts`, `/search` |
| NEWS 데이터·기자 파이프라인 | 구현(도구) | `supabase/migrations/20260830120000_news_reporter_reward_audit_foundation.sql`, `src/lib/news/pipeline.ts` |
| NEWS 공개 목록 | 데모 데이터 | `src/components/news/news-portal.tsx` (`DEMO DATA` 표시) |
| 뉴스 수집 스케줄러(제네시스) | 스켈레톤 | `scripts/run-news-genesis.mjs`, `src/lib/news/genesis.ts` |
| 판매자 상품·가격 테이블 | 미구현 | BIZAITO 자체 상품은 `src/config/store.ts` 정본. Supabase products/orders 테이블은 없음 |
| STORE 카탈로그 화면 | 구현(정적 설정) | `src/config/store-catalog.ts`, `/store` |
| 셀러 SaaS 등록 화면 | 미구현 | `/seller`는 안내·사전 신청만 |
| AI 상세페이지 자동 생성 | 미구현 | AI 기사 작성 도구(`src/lib/reporter-ai-writing`)만 존재 |
| 결제(PG)·환불·정산 | 미구현 | `package.json`에 결제 SDK 없음, 아키텍처 문서만 존재 |
| MY BIZAITO(회원 활동) | 구현(프리뷰) | `src/app/my/*`, `src/components/my/*` |
| 광고 지면 | 계약·데모 슬롯 | `src/lib/ads/contracts.ts`, `news-ad-slot.tsx` |

## 6. 단계별 로드맵

| 단계 | 범위 | 선행 조건 |
|---|---|---|
| A. 첫 화면·스토어 UX (이번 PR) | 2-트랙 진입, STORE 카탈로그, NEWS 채널 소개, ACADEMY·PRO·PROJECTS·TOOLS 안내, 사업자 푸터, 플로팅 상담 | 없음 |
| B. STORE 데이터 모델 | `products`, `prices`, `product_media`, 공개 상태, RLS, 운영자 검토 | A 승인, 카탈로그 운영 방식 확정 |
| C. 셀러 등록 + AI 상세페이지 | 등록 폼·검증·초안 생성·셀러 편집·검토·공개 | B, AI 호출 비용·보안 검토, `OPENAI_API_KEY` 운영 설정 |
| D. 뉴스 레이더 자동화 | 소스 어댑터(API·RSS), 중복 제거, 팩트체크 게이트, 발행 스케줄, SEO/GEO/AEO 검수 | C와 독립적으로 착수 가능. 수집 권리·robots 검토 |
| E. 결제·정산 | Payment Domain, PortOne V2 Sandbox, 서버 검증·Webhook, 취소·환불, ADMIN Payment Center | 사업자 계약, PG 심사, 약관·환불 정책 확정 |
| F. 보안·운영 | RLS 점검, 역할 감사, Rate limit, 결제 대사, 백업·복구 리허설 | E와 병행 |
| G. Apple 로그인 | Apple Developer Service ID 발급, Supabase provider 활성화, 검증 | Apple 계정 |

## 7. 가드레일

- 확인되지 않은 가격·후기·평점·성과를 표시하지 않는다.
- 결제·정산이 열리기 전에는 "구매 가능"처럼 보이는 UI를 만들지 않는다.
- AI가 만든 초안은 셀러와 운영자의 검토를 거친 뒤에만 공개한다.
- 기사 전문 복제, 이미지 무단 사용, 출처 없는 재작성은 하지 않는다.
- 사업자 정보는 `src/config/company.ts` 한 곳에서 관리하고, 푸터·법적 안내·문의 화면이 같은 값을 쓴다.
