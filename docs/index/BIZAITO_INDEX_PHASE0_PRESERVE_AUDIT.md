# BIZAITO INDEX™ Phase 0 — Preserve & Audit

**Status:** COMPLETE — PHASE 1 REQUIRES OWNER APPROVAL
**Baseline:** `pre-index-cloud-stable-20261003` / `dbc217b567e3edd05aa7f66042f966627df3fad6`
**INDEX branch:** `feature/bizaito-index`
**Scope:** INDEX KOREA V1에 직접 필요한 기존 자산만 분류한다. 실제 인구 데이터 수집, DB migration, Supabase write, Preview/Production deploy는 범위 밖이다.

## 1. Audit principles

- 기존 BIZAITO dirty worktree의 미커밋 파일은 조사·복사·병합하지 않는다.
- 이 audit은 Stable baseline에 포함된 파일만 근거로 한다.
- 이름이 문서에 등장하는 것과 실행 가능한 구현이 존재하는 것을 구분한다.
- INDEX V1의 `Population → Region → Map → Time series → Ranking → Compare → Share → Citation → Search` 흐름에 직접 기여하지 않는 자산은 끌어오지 않는다.
- 새 Engine, Agent, Skill, Tool은 기존 계약으로 해결할 수 없다는 증거가 있을 때만 제안한다.

## 2. Classification summary

### A. REUSE

| Asset | Evidence | INDEX use |
|---|---|---|
| Next.js App Router foundation | `src/app/layout.tsx`, `next.config.ts` | INDEX route tree와 server/client 경계의 기반 |
| Design tokens and UI primitives | `src/app/globals.css`, `src/components/ui/{button,card,container}.tsx` | 색상, 간격, 반응형 container, 기본 control 일관성 |
| Supabase public/server clients | `src/lib/supabase/{client,server,proxy}.ts` | Data Integration Gate 이후 read path에 사용. Admin client는 제외 |
| Provenance-capable adapter shape | `src/lib/data/pipeline/types.ts`, `pipeline-core.ts` | Source Connector Contract의 출발점. source identity, URL, license, collected time, content hash 유지 |
| Data publication guard pattern | `src/lib/data/pipeline/pipeline-core.ts`, `quality.ts` | 승인되지 않은 source 자동 발행 방지와 fail-closed 품질 흐름 |
| Canonical/structured-data helpers | `src/lib/seo/structured-data.ts`, `src/app/{robots,sitemap}.ts` | Organization, WebSite, Breadcrumb, JSON-LD 안전 직렬화 및 sitemap/robots 기반 |
| Direct referral route pattern | `src/app/r/[code]/route.ts` | 1단계 referral cookie, validation, same-site/secure 정책의 기반 |
| Browser share pattern | `src/components/my/profile-share-card.tsx`, `src/lib/share/profile-share.ts` | Web Share API + clipboard fallback 패턴 |
| Test and quality commands | `package.json`, `scripts/check.mjs`, `scripts/test-*.mjs` | TypeScript, ESLint, build, focused contract test gate |
| Secret-safe source snapshot pattern | `scripts/safety/safety.mjs` | `.env` 제외와 tracked secret-like file 검사의 원칙만 유지 |

### B. ADAPT

| Asset | Why adaptation is required | Minimum change in Phase 1 |
|---|---|---|
| Root layout, Header, Navigation, Footer | BIZAITO 전체 서비스 navigation과 Auth 상태를 전제로 함 | `index.bizaito.com`용 INDEX shell, INDEX navigation, public-first header로 분리하되 shared UI primitives는 유지 |
| Locale contracts | 현재 8개 locale이며 news slug에 결합됨 | PRD의 13개 locale과 country/region route를 지원하고 locale metadata를 데이터 페이지용으로 일반화 |
| Localized SEO | 기본 host가 `bizaito.com`, 단일 locale alternate만 생성 | `index.bizaito.com`, 전체 유효 hreflang set, `x-default`, canonical에서 tracking parameter 제거 |
| Search catalog/UI | 정적 BIZAITO 서비스 catalog 중심 | region, indicator, ranking, comparison query 모델로 교체하고 zero-result를 측정 가능하게 함 |
| Data pipeline | company/product 분류 중심이며 INDEX 통계 schema와 상태명이 다름 | Region/Indicator/Observation/Provenance/Release 모델과 `VERIFIED/PROVISIONAL/STALE/REVIEW_REQUIRED/SOURCE_ERROR` 상태로 특화 |
| Existing data migration | generic source/raw/normalized/classified 구조 | SQL은 적용하지 않고 schema 아이디어만 사용. INDEX migration은 Data Integration Gate 이후 별도 승인 |
| Share/referral | profile/invite 전용이며 canonical content identity·UTM·share_id 없음 | 모든 데이터 결과물용 `content_id`, `share_id`, nullable referral token, canonical-safe tracking contract 추가 |
| SEO content contract | Article/News 중심 | Dataset, Place, Breadcrumb, FAQ/answer block, methodology, source/update fields로 확장 |
| Agent governance | agent registry, risk ceiling, approval, audit 패턴이 존재 | INDEX는 새 Agent를 만들지 않고 이후 Data Quality/Source failure 이벤트를 기존 governance 계약에 연결 |
| Backup/deployment scripts | BIZAITO 경로·Supabase target에 결합되고 일부 script가 artifact를 씀 | INDEX 전용 local snapshot/Preview target이 정해진 뒤 target/path를 분리. 현재 실행 금지 |

### C. REFERENCE

| Asset | Reference value | Why not direct reuse |
|---|---|---|
| AI agent gateway, policy, audit contracts | human approval, risk ceiling, fail-safe, audit-event 구조 | INDEX first vertical slice에 autonomous execution이 필요하지 않음 |
| COMPANY BRAIN / Product Intelligence concepts | 성과 학습과 product discovery 방향 | Stable baseline에는 INDEX가 호출할 명확한 public interface가 없음 |
| Content/news distribution | canonical source footer, review-required publishing | Blog/NEWS 문맥에 결합되어 데이터 페이지 publish 계약과 다름 |
| CRM | lead/customer ownership과 consent boundary | public statistics V1에 직접 필요하지 않음. referral conversion 단계 전까지 연결 금지 |
| Auth / ONE ID foundation | 회원 기능 확장 시 identity 재사용 가능 | INDEX 핵심 탐색은 비회원 사용이 원칙이므로 V1 public path에 강제하지 않음 |
| Admin/preview route isolation | development-only surface와 noindex 사고방식 | INDEX public route 구조로 직접 복사하지 않음 |

### D. IGNORE — INDEX V1

- 결제, 정산, Credit, Referral 보상, Marketplace transaction
- Calendar, customer communication, CRM activity UI
- Reporter reward와 NEWS editorial workflow
- Center tenant/admin 운영 화면
- AdSense 실행 및 캠페인 운영. 광고는 PRD Phase 6 이전 제외
- AI Sales, Physical AI, Academy, Market, Projects 기능
- 기존 Admin Preview demo 데이터와 BIZAITO 본체 navigation
- service-role 기반 admin client와 Production deployment target

## 3. Named BIZAITO asset decision

| Named asset | Classification | Decision |
|---|---|---|
| COMMON CORE | ADAPT | 명시적 단일 module은 확인되지 않음. App Router, UI tokens, Supabase public clients, safety/test conventions를 최소 common core로 취급 |
| COMPANY BRAIN™ | REFERENCE | 개념은 유지하되 Phase 1 dependency로 두지 않음 |
| AI COMMAND CENTER™ | REFERENCE | 승인·감사 원칙만 참조. INDEX 전용 Command Center 생성 금지 |
| ACTION AGENT™ | REFERENCE | V1 foundation에 실행 agent 불필요 |
| MARKET INTELLIGENCE ENGINE™ | IGNORE | 인구 vertical slice 직접 의존성 없음 |
| PRODUCT INTELLIGENCE ENGINE™ | REFERENCE | Search demand/성과 학습은 후속 Phase에만 참고 |
| KNOWLEDGE ACQUISITION ENGINE™ | ADAPT | 현재 public data adapter/provenance 골격을 Source Connector Contract로 축소 적용 |
| OPEN SOURCE RADAR™ | REFERENCE | 지도/차트 라이브러리 선정 시 평가 절차만 사용 |
| LIVE AI TESTER™ | ADAPT | 기존 테스트 gate를 route/mobile/SEO/share 검사로 확장. 별도 새 tester를 만들지 않음 |
| BLOG AGENT™ | IGNORE | V1 Population vertical slice에 불필요 |
| ONE ID™ | REFERENCE | public-first V1에서는 비의존. 향후 remix 저장/개인화에서 기존 Auth 사용 |
| CRM | IGNORE | V1 public data flow에서 제외 |
| Attribution | ADAPT | 개인/광고 attribution이 아닌 share/referral event lineage로 제한 |
| Referral | ADAPT | 1단계 direct referral만 유지하며 보상/다단계 제외 |
| TRUST LEDGER™ | ADAPT | 별도 ledger engine 대신 provenance, quality, release, correction history 계약으로 구현 |

## 4. Gap findings

- 지도·차트·테이블 전용 dependency와 reusable component는 확인되지 않았다.
- 현재 locale은 8개이며 Master Spec의 13개와 일치하지 않는다.
- Region hierarchy, Indicator, Observation, data release/version, administrative boundary history 계약이 없다.
- Dataset/Place 중심 JSON-LD와 citation/download/embed 계약이 없다.
- 기존 share/referral 구현에는 데이터 결과물 identity, tracking parameter 정규화, canonical 분리가 없다.
- Stable baseline의 deploy pipeline target은 기존 BIZAITO 환경에 결합되어 INDEX Preview에 사용할 수 없다.
- 명명된 Engine/Command Center/Brain 다수는 Stable baseline에서 INDEX가 직접 import할 수 있는 확정 interface로 확인되지 않았다.

## 5. Phase 1 Foundation — minimum plan

Phase 1은 아래 계약과 fixture-only shell까지만 만든다. Population 실제 수집과 remote persistence는 제외한다.

### 5.1 Routing contract

- Host: `index.bizaito.com`
- Public pattern: `/{locale}/{country}/...`
- Initial country: `korea`
- Core routes: country home, region detail, indicator detail, ranking, compare, methodology/source.
- Tracking parameters는 canonical에서 제거한다.

### 5.2 Locale contract

- Locale registry: `en, ko, ja, es, pt, de, fr, zh-CN, zh-TW, hi, id, it, vi`.
- URL locale, BCP-47 language tag, number/date/unit formatter를 분리한다.
- source language와 translation status/version을 보존한다.
- 승인되지 않았거나 stale인 번역은 index 대상에서 제외한다.

### 5.3 Region schema

- `region_id`, country code, level, parent, official code, localized names, valid-from/to.
- 행정구역 통합·분리·명칭 변경을 history record로 보존한다.
- 지원되지 않는 하위 지역은 추정 생성하지 않는다.

### 5.4 Indicator schema

- stable `indicator_id`, localized label/definition, unit, frequency, supported region level.
- dimension/measure/calculation method와 nullable reason을 명시한다.
- calculated indicator는 input observations와 formula version을 역추적할 수 있어야 한다.

### 5.5 Data provenance and quality contract

- 기관, dataset, original record/URL, license, reference period, release date, collected time, version, method를 필수화한다.
- 상태: `VERIFIED`, `PROVISIONAL`, `STALE`, `REVIEW_REQUIRED`, `SOURCE_ERROR`.
- correction은 과거값을 overwrite하지 않고 superseding version으로 남긴다.
- 값이 없으면 `null + reason`; AI 추정값 금지.

### 5.6 Source connector contract

- `describeSource`, `fetch`, `normalize`, `validate`, `version` 단계.
- idempotency key와 content hash를 요구한다.
- license/terms 확인 전 publish 불가.
- fixture adapter와 official adapter가 동일 contract를 사용한다.

### 5.7 Share/referral contract

- `content_id`, `share_id`, source, medium, campaign, channel, nullable direct referral token.
- share URL은 tracking을 허용하지만 canonical은 항상 원본 URL이다.
- URL에 개인정보를 넣지 않고 다단계 referral graph를 만들지 않는다.

### 5.8 SEO/AEO/GEO contract

- 직접 답, 핵심 수치, chart/map/table, 방법론, 출처, 기준일, 갱신일, 관련 질문의 page order.
- canonical, complete hreflang set, `x-default`, breadcrumb, sitemap partition.
- Dataset/Place/Breadcrumb/FAQ structured data는 화면의 검증된 내용과 일치해야 한다.
- 데이터 충분성·독립가치·출처가 없는 조합 페이지는 `noindex`.

### 5.9 Visualization contract

- Map, time-series, ranking, comparison은 동일 observation query 결과를 소비한다.
- chart/map/table마다 text summary와 accessible table fallback을 제공한다.
- 색상만으로 상태를 구분하지 않고 320/390/tablet/desktop overflow를 검사한다.
- 라이브러리 선택은 bundle, accessibility, SSR, locale, export 가능성을 비교한 뒤 결정한다.

## 6. Phase 1 entry gate

다음이 충족되면 Phase 1을 시작할 수 있다.

1. 이 audit과 Master Spec이 owner review 대상으로 준비됨.
2. 새 Engine/Agent/Skill/Tool을 만들지 않는 원칙이 유지됨.
3. fixture-only foundation과 remote Data Integration Gate가 분리됨.
4. 기존 Production, Auth, DB, deployment target에 쓰지 않음.
5. Phase 1 범위를 contracts + route shell + tests로 제한함.

## 7. Risks

- 기존 BIZAITO shell을 그대로 가져오면 INDEX public navigation과 광고 격리가 흐려질 수 있다.
- 8-locale 구현을 단순 확장하면 language tag, hreflang, translation quality가 불일치할 수 있다.
- generic company/product pipeline을 통계 observation 모델로 억지 재사용하면 provenance와 revision history가 손실될 수 있다.
- referral tracking을 canonical에 섞으면 SEO 중복 URL이 생길 수 있다.
- 지도·차트 library를 계약보다 먼저 선택하면 SSR, mobile, export 요구가 구조를 지배할 수 있다.
- 기존 deploy script는 BIZAITO target에 결합되어 있으므로 INDEX Preview binding 전 실행하면 안 된다.

## 8. Phase 0 decision

- New Engine Required: **NO**
- New Agent Required: **NO**
- New Skill Required: **NO**
- New Tool Required: **NO**
- Phase 0: **PASS**
- Phase 1 Safe to Start: **YES, only after explicit owner approval**
