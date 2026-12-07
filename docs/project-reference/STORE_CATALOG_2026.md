# BIZAITO 스토어 단일 카탈로그 (2026-12-05)

## 1. 결정

2026-12-05 대표님 확정 사항에 따라 `/market`과 `/store`를 **`/store` 하나**로 통합했다.

- 상단 내비게이션·푸터·내부 링크에서 MARKET을 없애고 **STORE**만 쓴다.
- `/market`(과거 주소)은 `next.config.ts`의 영구 이동(308)으로 `/store`에 넘긴다.
  페이지(`src/app/market/page.tsx`)는 리다이렉트 설정을 우회한 요청의 안전망이다.
- 모델은 **구글 플레이스토어형 오픈 쇼핑몰**이다. 판매자가 늘어나도 화면 코드를 고치지 않고
  상품만 등록하면 카테고리 섹션에 자동으로 진열된다.

## 2. 구조

| 파일 | 역할 |
|---|---|
| `src/config/store-categories.ts` | 카테고리 6종의 정본·진열 순서, 최저 유료가(9,900원)와 가격 검사 |
| `src/config/store.ts` | BIZAITO가 직접 파는 상품(전자책·세팅·강의)의 판매·결제 정본 |
| `src/config/marketplace.ts` | 외부 SaaS·웹 서비스 카탈로그(공식 사이트로 연결) |
| `src/config/store-catalog.ts` | 위 셋을 **하나의 진열 단위(StoreListing)** 로 합치는 카탈로그 + 검색·필터·정렬·섹션 |
| `src/components/store/store-listing-card.tsx` | 플레이스토어형 상품 카드(내부 상세/외부 사이트/준비 중) |
| `src/components/store/store-search-bar.tsx` | 통합 검색창(가격·정렬·카테고리 유지한 채 `?q=` 이동) |
| `src/app/store/page.tsx` | 검색·필터 탭·정렬·카테고리 자동 진열 섹션 |

카테고리는 `전자책·가이드 / AI 에이전트 / SaaS·웹앱 / PWA·모바일앱 / 자동화·마케팅 / 교육·강의` 6종이며,
상품의 `category` 값만 바꾸면 해당 섹션으로 자동 이동한다. 화면 코드에 카테고리 이름을 직접 쓰지 않는다.

## 3. 가격 규칙

- **무료(0원)** 또는 **유료 9,900원 이상**만 판매한다. (`STORE_MIN_PAID_PRICE_KRW = 9900`)
- 무료 상품은 결제 없이 즉시 체험·다운로드 흐름으로 연결하고, 유료 상품은 기존
  당근 스타일 옵션 시트 → 포트원 V2 검증 → 24시간·3회 다운로드 엔진을 그대로 쓴다.
- 확인되지 않은 가격은 만들지 않고 `quote`(별도 견적)로 표시한다. 무료·유료 탭에 끼지 않는다.
- 입점 안내(`/seller`)와 FAQ(`/faq#store`)에도 같은 규칙을 적었다.

## 4. 다상품 공존

한 그리드에 서로 다른 종류의 상품이 함께 진열된다.

- 내부 판매: 오토디비 마스터 4단(39,000 / 99,000 / 600,000 / 1,900,000원)
- 외부 SaaS(노출 금지 3곳 — 지원금365·꽃바로·드림트리아 — 제외): 프라임코딩랩, 클라우드템, 백링크 시그널, 디비톡, 위너 트레이딩 X, 네오스 툴즈, 픽스 월드, 인덱스 월드
- 무료 PWA: 사운드 톡톡(SOUND TALK TALK), 솔로페이캘크(SoloPayCalc), 에이아이모델피(AIModelFee)

`status: "preparing"` 상품은 링크를 만들지 않고 "출시 준비 중"으로만 보여 준다(깨진 링크 금지 원칙).
배포 도메인이 확정되면 `freeAppListings`의 `status`·`linkKind`·`href`만 채우면 카드가 바로 "무료로 체험"으로 바뀐다.

## 5. 70개 언어 확장 대비

- 상품 스키마(`StoreProduct`, `StoreListing`)에 `translations?: Record<string, { title; summary }>`를 둔다.
- 조회는 `localizeStoreProduct()` / `localizeStoreListing()`이 사전 캐싱된 값을 꺼내고,
  없는 언어는 한국어 원문으로 폴백한다. **런타임 번역 API 호출은 0회**다.
- 언어를 늘릴 때는 번역문을 미리 채워 두기만 하면 되고, 조회 비용은 그대로 0원이다.
- 지금은 전자책·세팅 4종에 `en`·`ja` 문안을 채워 구조를 검증했고, 화면 언어 전환(로케일 라우팅)은
  다음 단계다. 관리자 화면에서 언어별 문안을 입력·검수하는 구조가 붙을 자리도 이 맵이다.

## 6. 검증

- `pnpm test:store` — 주문·결제·다운로드 엔진 8건 + 카탈로그 13건(카테고리·가격 규칙·검색·정렬·번역 폴백)
- `pnpm check:type`, `pnpm check:lint`, `pnpm check:build`
