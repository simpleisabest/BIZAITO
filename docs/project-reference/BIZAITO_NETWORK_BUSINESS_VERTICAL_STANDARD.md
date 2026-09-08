# BIZAITO Network Business Vertical Standard

## 목적

합법적인 상품·서비스 판매조직이 고객, 파트너, 교육, 콘텐츠, 행사, 공지와 판매실적을 운영하도록 기존 BIZAITO 기능을 연결한다.

## Source Owner 재사용

- CRM/고객: `customers`
- 교육: `academy`
- 콘텐츠: `content`
- 홍보: `marketing`
- 분석: `data`
- 상품 발견: `market`

별도 CRM, LMS, DATA Engine, Marketplace, 결제·정산 Source of Truth를 만들지 않는다.

## Safety boundary

- 모집 자체에 따른 수익
- 신규 참여자 자금의 기존 참여자 자동분배
- 미등록·불법 다단계 운영
- 실제 보상·지급 실행

위 영역은 일반 Network Business에서 제외한다. 법률·보안·재무 검토와 명시적 승인이 없는 지급엔진 구현을 금지한다.

## 현재 상태

Local Frontend Preview와 Capability routing만 구현. Remote DB, RLS, Payment, Settlement는 변경하지 않았다.
