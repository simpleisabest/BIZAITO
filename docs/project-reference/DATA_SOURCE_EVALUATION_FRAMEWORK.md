# BIZAITO DB SOURCE EVALUATION & FIRST DATASET SELECTION FRAMEWORK

## 1. 목적과 문서 지위

이 문서는 BIZAITO DATA에 연결할 실제 Source를 데이터 가치, 접근성, 최신성, 상업적 이용조건, Privacy, 비용과 Matching 활용도를 기준으로 평가하는 Single Source of Truth다. `MASTER_PRODUCT_VISION.md`의 DATA Strategy와 `DATA_DISCOVERY_RETENTION_ENGINE.md` Phase 2를 구체화한다.

이 문서는 Source 사용 승인, 법률 의견 또는 수집 실행 지시가 아니다. 이번 평가에서는 외부 공식자료를 조회하지 않았으므로 외부 Source의 API, License, 가격, Volume과 이용조건을 확정하지 않는다. 확인되지 않은 항목은 반드시 `WEB / OFFICIAL SOURCE VERIFICATION REQUIRED` 또는 `LEGAL_REVIEW_REQUIRED`로 관리한다.

## 2. Source 후보군과 내부·외부 구분

| 후보군 | Source 구분 | 현재 BIZAITO 상태 | 주요 활용 후보 | 현재 판정 |
|---|---|---|---|---|
| 전국 사업체 DB | External | 연결 Source 없음 | 지역·업종 검색, 고객발굴 | 공식자료 확인 필요 |
| 업종별 업체 DB | External 또는 Partner | 연결 Source 없음 | Vertical Matching | 공식자료 확인 필요 |
| 지역별 매장 DB | External 또는 Partner | 연결 Source 없음 | 지역 Discovery | 공식자료 확인 필요 |
| 온라인 쇼핑몰 DB | External | 연결 Source 없음 | Commerce ICP | 권리·Privacy 검토 필요 |
| 교육기관 DB | External Official 후보 | 연결 Source 없음 | ACADEMY·PRO·B2B 교육 | 공식자료 확인 필요 |
| 강사/전문가 DB | Internal First-party + External 후보 | PRO Route만 존재, Record Source 없음 | PRO Matching | 동의 기반 내부 데이터 우선 |
| 정부지원사업 DB | External Official 후보 | 연결 Source 없음 | Opportunity Feed | 공식자료 확인 필요 |
| AI 도구 DB | Internal First-party + Provider 제출 | TOOLS Route와 공개 서비스 카탈로그만 존재 | Search·TOOLS·추천 | 실제 Tool Record Source 필요 |
| SaaS 서비스 DB | Internal First-party + Provider 제출 | MARKET Foundation만 존재 | MARKET·Matching | 실제 Product 등록 Source 필요 |
| 프랜차이즈 DB | External 또는 Partner | 연결 Source 없음 | Vertical Sales | 공식자료·계약 확인 필요 |
| 제조업체 DB | External Official/Commercial 후보 | 연결 Source 없음 | B2B Matching | 공식자료 확인 필요 |
| 광고주 후보 DB | Derived/External | 연결 Source 없음 | Advertising Sales | Outreach·Profiling 위험 검토 필요 |
| 콘텐츠/키워드 DB | Internal Event + External Licensed 후보 | Search 구조만 존재, 분석 Dataset 없음 | Search·Content·Funnel | Source별 권리 확인 필요 |
| 상품/서비스 DB | Internal First-party | MARKET·DATA 입력 Foundation만 존재 | Product Intelligence·Matching | 사용자 제출 Flow 이후 가능 |
| 시장/가격 DB | External Official/Commercial + Transaction Aggregate | 연결 Source 없음 | Positioning·Pricing | License·정확성 검토 필요 |

현재 코드의 Route, Foundation UI 또는 소규모 검색 카탈로그는 실제 산업 Dataset이 아니다. 존재하지 않는 Record 수나 데이터 범위를 추정하지 않는다.

## 3. Internal First-party Data Register

외부 DB와 내부 데이터를 같은 Source로 혼합하지 않는다.

| 내부 Domain | 생성 시점 | 현재 상태 | 향후 이용 Gate |
|---|---|---|---|
| 회원·Profile | 가입·Profile 입력 | Auth Foundation 존재 | Consent, Purpose Limitation, RLS |
| PRO | PRO 등록·검증 | Route Foundation | 별도 등록동의·공개범위 |
| TOOLS | 운영자·Provider 등록 | Route와 서비스 카탈로그만 존재 | 출처·검수·업데이트 |
| ACADEMY | 과정·수강 | Route Foundation | 교육 운영 및 학습정보 보호 |
| PROJECTS | 등록·지원·수행 | Route Foundation | 역할·공개범위·계약 |
| MARKET·상품 | 판매자 등록 | Landing Foundation | 판매자 심사·상품권리 |
| 거래 | 주문·결제·정산 | 미구현 | 거래 목적·법정보존·권한 |
| 검색 | 검색 실행 | UI/Event Contract Foundation | Query 최소수집·Consent·보유기간 |
| 행동 Event | 실제 사용자 행동 | Event Contract 일부 | Analytics Governance |
| Lead 저장 | 회원 Save | 미구현 | Source License·소유권·삭제 |
| Funnel 결과 | 실제 Funnel 진행 | 미구현 | Attribution·Consent·정확성 |

내부 First-party라는 이유만으로 모든 목적으로 재사용할 수 있다고 간주하지 않는다. 수집 당시 목적, Consent, Privacy Notice와 사용자 통제권을 검토한다.

## 4. DATA Source Register Schema

Migration 없이 다음 논리 Schema를 기준으로 Spreadsheet 또는 문서 Register를 먼저 운영한다.

| Field | 설명 |
|---|---|
| `source_id` | 내부 불변 식별자 |
| `source_name` | 공식 Source 명칭 |
| `source_type` | Official API/Open Data/Download 등 접근 유형 |
| `owner` | 데이터 소유·제공 주체 |
| `official_url` | 공식 설명·약관·다운로드 URL |
| `access_method` | API, File, User Input, Partner Transfer 등 |
| `api_available` | 확인된 API 제공 여부 |
| `download_available` | 확인된 공식 Download 여부 |
| `license` | License 이름·Version·URL |
| `commercial_use` | `ALLOWED / RESTRICTED / PROHIBITED / UNKNOWN` |
| `redistribution` | 원본·가공 데이터 재배포 조건 |
| `personal_data_risk` | `LOW / MEDIUM / HIGH / UNKNOWN` |
| `update_frequency` | 공식 갱신주기 또는 Unknown |
| `estimated_volume` | 근거가 확인된 경우에만 기록 |
| `cost` | 무료·구독·건별·계약·Unknown |
| `rate_limit` | 공식 Limit과 확인일 |
| `required_contract` | 별도 계약 필요 여부 |
| `required_attribution` | 출처표시 방식 |
| `data_fields` | 제공 Field와 개인정보 가능성 |
| `usage_scope` | BIZAITO에서 허용된 사용범위 |
| `last_reviewed_at` | 마지막 공식 검토일 |
| `legal_review_status` | 미검토·검토중·승인·조건부·반려 |
| `technical_review_status` | 미검토·PoC 가능·차단·승인 |
| `priority` | QUICK WIN/STRATEGIC/SUPPORTING/DEFER |
| `evidence_links` | 판단 근거가 되는 공식자료 |
| `review_notes` | 불확실성, 조건과 다음 확인사항 |

## 5. Access Method Taxonomy

| Code | Access Method | 기본 우선순위 | 주의사항 |
|---|---|---|---|
| A | Official API | 높음 | 약관, Rate Limit, 재배포 조건 확인 |
| B | Official Open Data | 높음 | Open License의 상업·가공·재배포 범위 확인 |
| C | Official Download | 높음 | Version, 갱신, 파일 License 확인 |
| D | Licensed Commercial Data | 조건부 | 계약, 비용, 파생물·Export 권리 확인 |
| E | User-provided Data | 조건부 높음 | 권리 보증, Consent, 삭제·수정권 |
| F | Partner-provided Data | 조건부 | DPA/계약, 목적, 보유·반환 조건 |
| G | Public Web Information | 낮음 | 공개성과 자동수집·상업·재판매 가능성은 별개 |
| H | Unknown / Review Required | 사용 보류 | Source와 권리를 확인하기 전 수집 금지 |

A/B/C를 우선 검토한다. G는 robots나 기술적 접근 가능 여부만으로 사용을 승인하지 않는다.

## 6. Legal / License Evaluation Matrix

각 질문은 `YES / CONDITIONAL / NO / UNKNOWN`과 Evidence URL로 기록한다.

| 검토항목 | 승인에 필요한 근거 | 미확인 시 상태 |
|---|---|---|
| 상업적 이용 | 공식 License/약관의 명시 | `LEGAL_REVIEW_REQUIRED` |
| 원본 재배포 | Download·Export 허용범위 | `LEGAL_REVIEW_REQUIRED` |
| 가공 후 판매 | Derived Data 조항 | `LEGAL_REVIEW_REQUIRED` |
| 출처표시 | 문구·링크·표시 위치 | `ATTRIBUTION_REQUIRED` 또는 미확인 |
| API 이용 | API Terms, Key 정책 | `TECHNICAL_AND_LEGAL_REVIEW_REQUIRED` |
| 이용량 제한 | Quota, Rate Limit | `UNKNOWN_LIMIT` |
| 개인정보 | Field와 정보주체 범위 | Privacy Review |
| DB 권리 | 편집물·Database 권리·계약 | `LEGAL_REVIEW_REQUIRED` |
| 자동수집 | robots가 아닌 공식 약관 근거 | 미확인 시 금지 |
| 계약 | 신청·심사·유료계약 조건 | `CONTRACT_REVIEW_REQUIRED` |
| 국외이전·위탁 | 처리 위치와 역할 | 해당 시 Privacy Review |

Legal 승인 전 Production 적재, 재배포, 판매, 자동 Enrichment와 Outreach에 사용하지 않는다.

## 7. Privacy Risk Matrix

| 등급 | 데이터 예 | 기본 처리방향 |
|---|---|---|
| LOW | 비식별 공공 통계, 법인·상품 중심 정보 | License와 정확성 확인 후 후보 유지 |
| MEDIUM | 대표자명, 담당자, 공개 연락처가 포함될 가능성 | Field 최소화, 목적·법적 근거·노출범위 검토 |
| HIGH | 개인 휴대전화·개인 이메일·식별정보·민감정보·사적 연락처 | 별도 승인 전 수집 후보에서 제외 |
| UNKNOWN | Field Sample과 정보주체를 확인하지 못함 | HIGH에 준해 보류 |

사업자 정보라도 개인사업자와 개인 연락처가 포함될 수 있으므로 자동으로 LOW로 분류하지 않는다.

## 8. Business Value Score Framework

각 항목을 Evidence 기반 `0~5`로 평가한다. 근거가 없으면 숫자 대신 `UNSCORED`를 사용한다.

- 고객발굴 직접성
- Product-to-Customer Matching 가능성
- 지역 Filter 가능성
- 업종 Filter 가능성
- 지속적 Update 가능성
- DATA 구독상품 가치
- AI Sales Engine 활용도
- PRO/PROJECTS/MARKET 연결성
- 경쟁 차별화 가능성
- Transaction Feedback 확장성

권장 합계는 50점이지만 점수 자체가 승인 근거는 아니다. Legal `NO`, Privacy `HIGH`, Provenance 미확인은 총점과 무관하게 Gate에서 차단한다.

## 9. Technical Difficulty Score Framework

Business Value와 분리해 각 항목을 `1(용이)~5(어려움)` 또는 `UNSCORED`로 평가한다.

- API/공식 Download 존재 여부
- 인증·계약 난이도
- Pagination·Bulk 처리
- Rate Limit
- 근거가 확인된 Volume
- Schema 안정성
- 정제·Normalization 난이도
- Entity Resolution·중복 문제
- Update·Deletion Sync 난이도
- 운영·저장·전송 비용
- Source Record ID 안정성
- 장애·변경 대응 부담

API가 존재한다는 사실만으로 난이도가 낮다고 판정하지 않는다. Documentation, Sample, Quota와 변경정책을 확인한다.

## 10. Priority Matrix와 Decision Gate

| 그룹 | 기준 | 실행 의미 |
|---|---|---|
| QUICK WIN | 높은 가치 + 낮은 구현난이도 + Legal/Privacy Gate 통과 | 제한 PoC 우선 후보 |
| STRATEGIC | 높은 가치 + 높은 난이도 또는 계약 필요 | 별도 예산·파트너·Architecture 검토 |
| SUPPORTING | 중간 가치 또는 보조 Enrichment | Core Source 이후 연결 |
| DEFER | 낮은 우선순위, HIGH/UNKNOWN Privacy, 권리 불확실 | 수집·구현 보류 |

### 현재 잠정 분류

외부 공식자료를 검증하지 않았으므로 **확정 QUICK WIN은 없다.** 다음은 Register 조사 순서를 위한 잠정 후보일 뿐이다.

- QUICK WIN 검증 후보: 공식 지역·업종 사업체 Source, 공식 정부지원사업 Source, 동의 기반 내부 상품·서비스 Source
- STRATEGIC 검증 후보: 전국 사업체, 제조업체, Licensed Commercial Data, 시장·가격 Data
- SUPPORTING 검증 후보: 교육기관, 콘텐츠·키워드, 검증된 AI Tool·SaaS Provider 제출 Data
- DEFER: 온라인 쇼핑몰 대량 DB, 광고주 후보 DB, 공개 Web 수집 기반 연락처, Source 불명 강사·전문가·매장 DB, HIGH Privacy Source

분류는 Evidence 확인 후 변경해야 하며 후보군 전체를 동일 Source로 일반화하지 않는다.

## 11. First Dataset Selection Gate

첫 Dataset은 다음 조건을 모두 또는 대부분 충족해야 한다.

- 공식 Source와 Owner 확인
- 상업적 활용조건 확인 가능
- 개인정보 위험 LOW 우선
- 구조화된 Schema
- Official API 또는 Download
- Source Record ID 존재
- 정기 Update와 삭제·정정 반영 가능
- 지역·업종 Filter 가능
- 고객발굴에 직접 활용 가능
- 과도하지 않은 초기 비용과 운영부담
- Provenance를 Record 단위로 유지 가능

`DATA_USE_ALLOWED`가 확정되지 않으면 PoC 외 적재를 시작하지 않는다.

## 12. First Dataset 후보 — 최대 3개

### 후보 1. 공식 지역·업종 기반 사업체 Dataset

**잠정 우선순위:** QUICK WIN 검증 후보  
**검증 상태:** `WEB / OFFICIAL SOURCE VERIFICATION REQUIRED`, `LEGAL_REVIEW_REQUIRED`

- 적합 이유: DATA Landing의 지역·업종 Discovery와 직접 연결될 가능성이 있다.
- 필요 Field: 공식 Record ID, 사업체명 또는 표시 가능한 명칭, 업종 Code, 지역 Code, 상태, Source, 기준일·갱신일. 연락처는 첫 MVP 필수 Field에서 제외한다.
- 연결 기능: DATA Search, 업종/지역 Filter, Lead Detail Foundation, 향후 Product Matching.
- 법적 확인: 상업 이용, 가공·재배포, 개인사업자 포함 여부, 표시 Field, Attribution, 보유·삭제 조건.
- 기술 확인: 공식 API/Download 존재, Pagination, Volume, Code Dictionary, 갱신·폐업/정정 반영, 안정적 ID.
- 개발순서: 공식 후보 탐색 → License Matrix → Field Sample → 소량 비Production PoC → 정제·중복 평가 → 승인 후 MVP.

### 후보 2. 공식 정부지원사업 Dataset

**잠정 우선순위:** QUICK WIN 또는 SUPPORTING 검증 후보  
**검증 상태:** `WEB / OFFICIAL SOURCE VERIFICATION REQUIRED`, `LEGAL_REVIEW_REQUIRED`

- 적합 이유: Opportunity Feed와 ACADEMY·PROJECTS 연결 가능성이 있고 개인 연락처 없이 구성될 가능성을 검토할 수 있다.
- 필요 Field: 공고 ID, 사업명, 주관기관, 대상, 지역, 업종·지원분야, 신청기간, 공식 URL, 상태, 갱신일.
- 연결 기능: DATA Opportunity, Global Search, MY BIZAITO Opportunity Feed, PROJECTS·ACADEMY.
- 법적 확인: 공고문·첨부문서 재사용, 상업적 표시, 원문 저장·재배포, Attribution.
- 기술 확인: 공식 API/Feed/Download, 종료·수정 동기화, 첨부파일 구조, 분류 Code.
- 개발순서: Source Register → License 확인 → Metadata-only PoC → Freshness 규칙 → 검색·상세 MVP.

### 후보 3. 동의 기반 BIZAITO 내부 상품·서비스 Dataset

**잠정 우선순위:** QUICK WIN 검증 후보이나 현재 Record가 충분하다는 근거는 없음  
**검증 상태:** 내부 Product/Consent/Terms 설계 필요

- 적합 이유: 외부 재배포 License보다 운영 통제가 가능하고 Product-first Discovery의 기준축이 된다.
- 필요 Field: Product ID, Owner ID, 공개 제목·설명, Category, 지역, 대상고객, 공개범위, 검수상태, 생성·갱신일.
- 연결 기능: Product Input, ICP Foundation, TOOLS·PRO·PROJECTS·MARKET, 향후 Matching.
- 법적 확인: 제출자 권리보증, 공개·추천 동의, 삭제·수정, 영업비밀·개인정보 최소화.
- 기술 확인: 실제 등록 Workflow, Validation, Moderation, Versioning, RLS와 공개 Projection.
- 개발순서: 최소 Product Schema Proposal → Consent/Terms Review → 등록 UI → 검수 → 실제 Record가 축적된 뒤 Matching 평가.

세 후보 모두 현재 확정 Dataset이 아니다. 후보 1·2의 구체적인 기관명, URL, API와 License는 공식 검증 이후 Register에 기록한다.

## 13. Data Provenance Contract

모든 외부 Record는 최소 다음을 잃지 않아야 한다.

- `source`
- `source_url`
- `source_record_id`
- `collected_at`
- `source_updated_at`
- `license_status`
- `verification_status`
- `usage_scope`

Source Record와 파생 Record의 Lineage를 연결한다. 출처가 유실된 Record는 핵심 Intelligence, Export와 Outreach에 사용하지 않는다.

## 14. RAW / CLEAN / ENRICHED Layer

```text
RAW       공식 원본과 수집 Metadata — 수정 대신 Version 보존
CLEAN     Schema 정규화, 중복 후보 처리, Code Mapping
ENRICHED  Rule/AI 분석과 Matching용 파생정보
```

ENRICHED 값은 RAW/CLEAN Fact를 덮어쓰지 않는다. Entity Merge에는 근거와 Reversal 가능성을 둔다.

## 15. AI Inference Contract

예시:

```text
RAW FACT: 공식 Source의 홈페이지 URL Field가 비어 있음
AI INFERENCE: 홈페이지 제작 수요 가능성이 있을 수 있음
```

Inference 후보 Field:

- `method`
- `model_or_rule`
- `version`
- `generated_at`
- `confidence`
- `evidence_record_ids`
- `review_status`

빈 Field를 실제 부재로 단정하지 않으며 Inference를 확인된 사실처럼 표시하지 않는다.

## 16. Data Freshness

| 상태 | 의미 |
|---|---|
| `FRESH` | Source별 유효기간 내 확인됨 |
| `AGING` | 재확인 시점이 가까움 |
| `STALE` | Source별 허용기간을 초과 |
| `UNKNOWN` | 기준일 또는 갱신정책을 확인할 수 없음 |

기간은 Source별 Update 특성, 사용자 영향과 공식 갱신주기를 확인한 뒤 결정한다. `STALE/UNKNOWN`을 현재 사실처럼 표시하지 않으며 필요 시 검색·Export에서 제외한다.

## 17. First DATA MVP Scope

### 포함 후보

- Keyword Search
- 업종 Filter
- 지역 Filter
- 최소 상세정보
- Source와 공식 URL
- Source 기준일·최근 동기화
- Freshness·Verification 상태
- License가 허용하는 제한 Export
- 향후 Save를 위한 안정적 Record ID

### 제외

- AI/Fit Scoring
- CRM
- 자동 Outreach
- 대규모 API 판매
- Similar Lead AI
- Transaction Feedback 자동화

## 18. Export Policy Direction

- 무제한 CSV/Excel Download를 기본값으로 하지 않는다.
- 회원등급과 Source별 License를 모두 확인한다.
- 일·월 Export Limit과 Record Limit을 둔다.
- Export 요청자, Source, Field, Record 수, 시각과 목적을 Audit한다.
- 대량 추출, Credential 공유와 반복 분할 Export를 탐지한다.
- Attribution과 재배포 제한을 Export에 함께 전달한다.
- HIGH/UNKNOWN Privacy Field는 Export 후보에서 제외한다.

이번 단계에서는 Export UI나 코드를 구현하지 않는다.

## 19. Compliance Gate 분리

다음 상태는 서로 독립적으로 관리한다.

- `DATA_ACCESS_ALLOWED`: Source 접근 허용
- `DATA_STORE_ALLOWED`: BIZAITO 저장 허용
- `DATA_USE_ALLOWED`: 정의된 Product 목적 이용 허용
- `DATA_EXPORT_ALLOWED`: 사용자 Export 허용
- `OUTREACH_ALLOWED`: 특정 채널의 마케팅 발송 허용

`DATA_USE_ALLOWED = true`여도 `OUTREACH_ALLOWED = false/unknown`일 수 있다. 공개 사업체 정보는 광고 이메일·SMS 발송 허가가 아니다. 기존 `GREEN/YELLOW/RED` Outreach Gate는 채널, 수신동의, 거래관계와 Opt-out을 별도로 평가한다.

## 20. ADMIN DATA SOURCE CENTER Roadmap

향후 ADMIN 후보 화면은 다음을 관리한다.

- Source와 Owner
- License·Usage Scope
- Legal/Technical Review Status
- Last Sync·Next Review
- 근거가 확인된 Record Count
- Sync Error와 Schema Change
- Freshness Distribution
- Rate Limit·Cost
- Export·Account Audit

현재 ADMIN UI, Sync Job과 DB Table은 구현하지 않는다.

## 21. 외부 공식자료 검증 Checklist

후보 1·2 및 모든 외부 Source에 대해 다음을 공식 Page에서 확인해야 한다.

1. 공식 Source Name, Owner, URL
2. API/Download 제공 여부와 Application 절차
3. License 원문과 Version
4. 상업 이용·가공·재배포·Export 조건
5. Attribution 요구사항
6. Field 목록, Sample, 개인정보 가능성
7. Update Frequency, History와 삭제·정정 방식
8. Stable Record ID와 Code Dictionary
9. Quota, Rate Limit, 비용과 계약
10. 자동수집·Caching·파생물 제한
11. 장애·변경·종료 공지 정책
12. BIZAITO 이용방식에 대한 Legal Review

검증 완료 전 Source Register의 관련 Field는 `UNKNOWN`을 유지한다.

## 22. 다음 실제 구현 Step

1. Source Register를 문서/Spreadsheet로 생성한다.
2. 후보 1·2에 대한 공식 Source Discovery를 별도 승인된 Web Research로 수행한다.
3. 공식 License와 Field Sample을 Legal/Privacy Matrix에 기록한다.
4. Business Value와 Technical Difficulty를 Evidence 기반으로 채점한다.
5. Privacy HIGH/UNKNOWN과 Legal 미확인 Source를 제외한다.
6. 최대 1개 Source를 제한된 비Production PoC 대상으로 승인한다.
7. 소량 Sample로 Schema, 중복, Freshness와 Update를 검증한다.
8. 결과를 검토한 뒤 First DATA MVP 구현 여부를 결정한다.

이번 단계에서는 Scraping, Download, API 호출, 개인 연락처 수집, Migration, Production 변경과 Outreach를 수행하지 않는다.

