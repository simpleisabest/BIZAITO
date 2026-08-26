# BIZAITO ADS MONETIZATION

## 1. 광고상품 Ladder

1. **ENTRY — BIZAITO Ticker Ads:** 짧은 Sponsored 문구와 승인된 Landing URL
2. **STANDARD — Promotion Card:** 제목, 설명과 CTA를 포함한 카드
3. **PREMIUM — Featured Sponsored:** 주요 영역의 고가시성 Sponsored 노출
4. **PLATFORM — Self-Service Ads:** 광고주 신청, 결제, 심사, 게시와 성과관리

Ticker Ads는 HOME Promotion Card 하단의 작은 공간을 활용하는 저가 Entry 광고상품 후보다. 실제 가격은 Traffic, 노출, CTR, 운영·심사 비용을 측정한 뒤 정책으로 정하며 코드에 하드코딩하지 않는다.

## 2. Ticker Ads Product

여러 광고주의 짧은 광고문구를 방해되지 않는 간격으로 한 건씩 순환하고, 클릭하면 심사를 통과한 HTTPS 또는 안전한 내부 Landing으로 이동한다. Promotion 콘텐츠와 Ticker Placement를 시각·데이터·회계상 분리한다.

광고가 없으면 Placement를 숨기거나 명시적인 BIZAITO 자체 Promotion을 표시할 수 있다. 실제 광고주가 없는 상태에서 허위 광고주, 할인이나 성과를 만들지 않는다. 광고에는 `광고` 또는 `Sponsored`를 표시해 일반 콘텐츠처럼 위장하지 않는다.

## 3. 데이터와 상태 후보

```text
advertiser  campaign  ad  placement
title       short_text  target_url
start_at    end_at      status      priority
impressions clicks
```

상태 후보는 `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `ACTIVE`, `PAUSED`, `REJECTED`, `EXPIRED`다. 승인과 게시 활성화를 분리하며 승인되지 않은 광고를 자동 공개하지 않는다. 이번 UI 단계에서는 DB나 migration을 만들지 않는다.

## 4. 심사와 안전

초기 관련 카테고리 후보는 AI, SaaS, IT, 컴퓨터, 교육, 마케팅, 디자인, 영상, 콘텐츠 제작, 업무자동화와 기업 서비스다. 허용·금지 업종, 표현, 증빙과 Landing 기준은 운영정책 및 법률 검토 후 확정한다. 광고비 지급만으로 게시를 보장하지 않는다.

- URL 구문 및 위험 Scheme 검증
- 외부 URL의 HTTPS 요구와 Redirect 악용 점검
- 광고주, 문구, 이미지와 Landing 일치 심사
- 신고, 긴급 일시중지와 만료 처리
- 변경 시 재심사 여부와 Audit

## 5. Analytics와 ADMIN

Event 후보는 `ticker_ad_impression`과 `ticker_ad_click`이다. 광고·기간·Placement·Device·광고주별 노출, 클릭과 CTR을 집계할 수 있으나 불필요한 개인정보를 Event에 넣지 않는다.

향후 ADMIN은 광고주, 광고, Campaign, Placement, 기간, URL, 우선순위, 승인·거절·중지, 노출, 클릭과 CTR을 관리한다. 가격, 기간, 활성 Placement와 심사정책은 권한·승인·Audit이 있는 정책값으로 관리한다.

## 6. Self-Service 확장

```text
회원가입 → 광고상품 선택 → 문구·Landing 등록 → 기간 선택
→ 결제 → 심사 → 승인 → 게시 → 성과 Dashboard → 연장·재구매
```

결제 완료와 광고 게시를 같은 상태로 취급하지 않는다. Payment 성공 후에도 심사·승인 Gate를 유지하며 거절·환불·취소 정책을 별도로 둔다. Ticker Ads의 광고비·Campaign 회계는 회원 추천과 성과 Reward를 다루는 Referral System과 분리한다.

