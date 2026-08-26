# BIZAITO PAYMENT / TRANSACTION ARCHITECTURE

## 1. 목적과 현재 범위

이 문서는 BIZAITO(비자이토)의 향후 결제·거래·정산 아키텍처 기준을 정의한다. 기본 방향은 PortOne V2를 결제 연동 경계로 사용하고 토스페이먼츠를 최초 PG 후보로 검토하는 것이다. 현재 LESSON 07에서는 SDK, API, 자격증명, 결제 UI, DB 또는 Production 연결을 구현하지 않는다.

지원 기능, 수수료, 지급주기와 계약조건은 변할 수 있으므로 이 문서의 결제수단과 기능 목록은 목표 또는 검토 후보이며 지원 확정 선언이 아니다. 실제 구현 직전에 PortOne, 토스페이먼츠와 관련 사업자의 최신 공식 문서 및 BIZAITO 계약을 확인한다.

## 2. 기본 결제 아키텍처

```text
BIZAITO Service Domain
  → Payment Service / PG-neutral Port
  → PortOne V2 Adapter
  → Toss Payments 우선 PG 연결
  → 계약으로 활성화된 실제 결제수단
```

ACADEMY, MARKET, PROJECTS, PRO, 광고와 기타 유료 서비스는 PG SDK를 직접 호출하지 않는다. 각 서비스는 주문과 거래 의도를 Payment Service에 전달하고, Payment Service가 Provider별 Adapter를 선택한다. PortOne V2 또는 토스페이먼츠를 교체·추가해도 핵심 주문·권한·정산 규칙이 바뀌지 않아야 한다.

PortOne V2는 BIZAITO와 PG 사이의 결제 연동·검증 Adapter 경계 후보다. 토스페이먼츠는 첫 PG 후보지만 BIZAITO Domain의 상태명과 업무 규칙을 토스페이먼츠 상태나 SDK 타입에 직접 종속시키지 않는다.

## 3. 결제수단과 결제 유형

실제 계약과 최신 지원 범위 확인 후 신용·체크카드, 계좌이체, 가상계좌, 간편결제, 정기결제와 기타 결제수단을 선택적으로 활성화한다. 간편결제는 토스페이, 카카오페이, 네이버페이, Apple Pay 등을 후보로 검토하되 PG·가맹점·기기·브라우저·심사 조건을 확인하기 전 지원을 보장하지 않는다.

결제 유형은 최소 다음 경계로 분리한다.

| 유형 | 적용 후보 |
| --- | --- |
| `ONE_TIME_PAYMENT` | ACADEMY, MARKET, 광고상품, 일반 유료서비스 |
| `SUBSCRIPTION` | 유료회원, SaaS, 정기 서비스 |
| `PLATFORM_TRANSACTION` | MARKET, PROJECTS, PRO 및 중개형 거래 |
| `B2B_PAYMENT` | 광고주, 기업고객, 홈페이지 제작대행 등 사업자 거래 |

## 4. 결제 처리 흐름과 서버 검증

```text
주문 생성 → 결제 요청 → PG 승인 → 서버 검증 → 결제 확정
→ 주문/거래 상태 변경 → 증빙 처리 → 정산대기 → 정산/지급 → 세무자료
```

브라우저의 성공 Callback이나 화면만으로 결제를 확정하지 않는다. 서버는 주문번호, 사용자, 상품, 통화, 결제금액, 결제 Provider 식별자와 현재 주문 상태를 신뢰 가능한 원본과 대조한다. 검증되지 않은 금액이나 상품정보를 Client에서 받아 원장에 확정하지 않는다.

Payment Domain 상태 후보는 `PENDING`, `READY`, `PAID`, `FAILED`, `CANCEL_REQUESTED`, `CANCELLED`, `PARTIALLY_CANCELLED`, `REFUND_REQUESTED`, `REFUNDED`다. 구현 시 PortOne/PG 원본 상태와 BIZAITO 상태를 별도 저장·매핑하며, 지원되지 않는 전환과 중복 전환을 거부한다.

## 5. Domain 분리

- **Order:** 누가 무엇을 어떤 조건으로 구매하는가
- **Payment:** 어떤 수단으로 얼마가 승인·취소·환불되었는가
- **Transaction:** BIZAITO 내부에서 어떤 거래와 권리·의무가 발생했는가
- **Settlement:** 수수료와 공제 후 누구에게 얼마를 지급해야 하는가
- **Tax Document:** 거래 성격에 따라 어떤 세무·거래 증빙이 필요한가

Order와 Payment를 동일 객체로 만들지 않는다. 하나의 Order에 재시도된 여러 Payment 시도가 존재할 수 있고, Payment 성공과 서비스 권한 부여도 별도 상태 및 Audit으로 관리한다.

## 6. 취소·환불과 연계 조정

전체취소와 부분취소를 고려한다. 환불은 Payment만 변경하는 작업이 아니라 Order, Transaction, 판매자 Settlement, Referral Reward, Point/Credit와 Tax Document에 미치는 영향을 하나의 검증된 업무 절차로 조정해야 한다.

이미 지급된 Reward나 정산금이 있으면 취소, 회수, 차감 또는 다음 정산 상계 정책이 필요하다. 부분취소 가능 범위, 환불 우선순위와 증빙 수정 방식은 서비스·상품·결제수단·계약별 정책으로 확정한다. 실패 시 재처리와 관리자 검토가 가능하도록 각 단계의 결과를 기록한다.

## 7. MARKET / PROJECTS 정산과 지급대상자

PG 결제와 판매자·전문가 지급은 동일 기능이 아니다.

```text
구매자 결제 → BIZAITO 거래확정 → 수수료 계산
→ 판매자 지급예정액 → 정산대기 → 지급 → 세무자료
```

분할정산, 파트너정산과 외부 지급은 PortOne·PG의 실제 지원 범위, 계약조건, BIZAITO의 계약당사자 및 중개자 지위와 최신 법률·세무 검토 후 확정한다.

지급 기록은 지급받는 개인·사업자, 회원 ID, 지급사유, 거래 ID, 총액, 수수료, 공제액, 실지급액, 지급상태·지급일, 세무처리 상태와 관련 증빙을 연결할 수 있어야 한다. 필요 이상의 개인정보는 결제 Domain에 복제하지 않고 권한이 제한된 지급대상자 관리 경계에서 참조한다.

## 8. 세무·거래 문서

거래 성격에 따라 세금계산서, 거래명세표, 현금영수증, 영수증, 결제내역, 정산내역과 지급명세 관련 자료를 연결할 수 있게 한다. ADMIN은 거래에서 적절한 문서 발행 절차로 이동할 수 있어야 한다.

공급자, 계약당사자와 발행주체는 거래 유형과 BIZAITO의 법적 지위에 따라 달라질 수 있으므로 일괄 확정하지 않는다. 문서 상태·버전·발송·Audit은 `TERMS_PRIVACY_CONSENT_SYSTEM.md`와 세무 정책을 따르며 실제 도입 전 법률·세무 전문가 검토를 거친다.

## 9. ADMIN Payment Center와 MY BIZAITO

향후 ADMIN Payment Center는 결제, 주문, 취소, 환불, 구독, 거래, 정산, 지급, 세무문서, PG 대사와 이상거래를 통합 조회한다. 회원, 주문·결제·거래번호, 기간, 상품·서비스, 결제·정산·지급상태로 검색할 수 있게 한다.

운영정책 후보인 활성 결제수단, 서비스별 결제정책, 최소·최대 금액, 환불정책 연결, 수수료, 정산주기, PG 상태와 Maintenance 설정은 권한·승인·Audit을 갖춘 ADMIN 정책값으로 관리한다. Secret은 일반 ADMIN 화면에 노출하지 않는다.

MY BIZAITO는 역할과 권한에 따라 주문·결제, 구매·판매, 구독, 취소·환불, 정산, 지급내역과 증빙·거래문서를 제공한다. 다른 회원이나 판매자의 거래정보를 노출하지 않는다.

## 10. Analytics 연결

중앙 Event Taxonomy에서 다음 후보 이벤트를 정의할 수 있다.

- `product_view`
- `checkout_start`
- `payment_method_selected`
- `payment_started`
- `payment_succeeded`
- `payment_failed`
- `checkout_abandoned`
- `refund_requested`
- `refund_completed`

결제 전환·이탈, 결제수단·Device별 성공률, 상품 전환, 환불·재구매, 거래액, 수수료와 정산액을 분석할 수 있다. Analytics Event는 비밀번호, 카드·계좌 정보, 인증값, PG Secret과 불필요한 개인정보를 포함하지 않는다. 분석 이벤트는 결제·정산 원장을 대신하지 않는다.

## 11. 보안, Webhook과 대사

- PG Secret과 API Secret을 Client Bundle에 포함하지 않는다.
- `.env.example`에는 구현 시 확정된 변수 이름과 설명만 두고 실제 값은 저장하지 않는다.
- 결제 확정과 환불 권한을 서버에서 재검증한다.
- Webhook 서명, 발행자, Event ID와 Payload를 검증한다.
- 고유 Event ID와 업무 Idempotency Key로 중복 처리를 방지한다.
- 재시도 가능한 처리와 실패 격리, 관리자 재처리 절차를 둔다.
- 원본 Event, 검증 결과와 상태 전환 Audit을 변경 불가능한 방식으로 보존한다.
- PG 승인·취소 내역과 BIZAITO 원장을 정기 대사하고 차이를 조사한다.
- 금액, 수수료, 환불과 정산 기록은 임의 수정·물리 삭제하지 않는다.

## 12. 코드 경계

```text
payments/
  domain/
  application/
  adapters/
    portone/
    toss/
  webhooks/
  refunds/
  subscriptions/
  reconciliation/
```

실제 Repository 구조에 맞게 조정하되 Provider SDK 호출, Domain 상태 매핑, Webhook, 환불, 정기결제와 대사를 분리한다. ACADEMY, MARKET과 PROJECTS는 Payment Service의 안정된 Port만 사용한다. 한 Provider 장애가 이메일 Auth나 결제와 무관한 서비스에 전파되지 않도록 실패 경계를 둔다.

## 13. 구현 전 공식 확인사항

각 구현 Phase 시작 시 최신 공식 문서와 체결된 계약을 기준으로 다음을 재검증한다.

- PortOne V2 SDK·API·결제수단·Webhook·취소·정기결제·대사 지원 범위
- 토스페이먼츠 결제수단, 간편결제, Apple Pay 조건, 정기결제와 부분취소
- 가맹점 심사, PG 계약조건, 수수료, 한도와 지급주기
- 분할·파트너 정산 및 플랫폼·중개형 거래 지원조건
- Sandbox와 Production 환경 분리 및 자격증명 관리
- 장애·취소·환불·Webhook 재시도 정책
- 전자금융, 전자상거래, 개인정보, 세무·회계와 거래문서 의무

확인되지 않은 기능을 지원된다고 표시하거나 코드에 확정 사실로 반영하지 않는다.

## 14. 향후 구현 Phase

1. Payment Domain과 PG-neutral Port/Adapter 설계
2. PortOne V2 Sandbox/Test 연결
3. 토스페이먼츠 Test 결제
4. 서버 검증, Webhook, Idempotency와 대사
5. 전체·부분 취소와 환불
6. ADMIN Payment Center
7. 세무·거래문서 연결
8. MARKET/PROJECTS 정산과 지급대상자 연결
9. Subscription
10. Production PG 계약·심사·법률·세무·보안 검토 후 실제 결제 활성화

각 Phase는 이전 단계의 Test 환경 검증, 권한·Audit·복구 절차와 명시적 사업 승인을 통과해야 한다. Production 결제 활성화는 별도 최종 Gate다.

