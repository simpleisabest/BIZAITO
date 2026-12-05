# BIZAITO /store 무인 판매 시스템 (2026-12-05)

## 1. 요약

`bizaito.com/store`에서 전자책·진단·세팅·창업반을 **비회원 결제 → 서버 검증 → 24시간·3회 다운로드**로
무인 판매한다. 구매 UI는 당근마켓 커머스 스타일(하단 고정 CTA → 옵션·수량 바텀시트 → 장바구니/구매)로
구현했고, PC에서는 같은 옵션·수량·요약·2버튼 경험이 중앙 모달로 표시된다.

- 결제 경계: **포트원 V2** (`requestPayment` → 서버 결제 단건 조회 → 웹훅 재검증)
- 상품·가격 정본: `src/config/store.ts` (서버가 금액을 확정, 클라이언트 금액은 받지 않음)
- DB 초안: `supabase/migrations/20261205120000_create_store_unmanned_sales.sql` (**운영 미적용**)
- 테스트: `pnpm test:store` (node --test, 9개)

## 2. 확정 상품·가격 (VAT 포함)

| SKU | 상품 | 가격 | 전달 |
| --- | --- | --- | --- |
| `AUTODB-2026-SET` | 오토디비 마스터 전자책 세트 | 39,000원 | 결제 즉시 PDF + 세팅 키트 |
| `AUTODB-2026-COACH` | 전자책 + 30분 1:1 진단 | 99,000원 | PDF 즉시 + 1영업일 내 일정 안내 |
| `AUTODB-2026-FUNNEL` | 퍼널 페이지 + DB 수집·자동 발송 세팅 대행 | 600,000원 | 1영업일 내 착수 상담, 7~10영업일 작업 |
| `AUTODB-2026-ACADEMY` | 1인 자동화 창업반 | 1,900,000원 | 상담·계약·분납 병행, 개강 안내 |

- VAT 분리: 39,000 → 공급가 35,455 + 부가세 3,545 (원 단위 반올림). 99,000 → 90,000 + 9,000.
- 전자책 파일: `assets/store/autodb-master-2026-12-05.pdf` (A4 60쪽, 388KB). `public/`에 두지 않아
  직접 URL로 받을 수 없다. `next.config.ts`의 `outputFileTracingIncludes`로 `/store/download` 번들에 포함된다.
- 미리보기: `public/store/autodb-master/preview-{cover,toc,page}.png` (PDF 1·5·11쪽 렌더).

## 3. 사용자 흐름

1. `/store` 카탈로그 또는 `/store/autodb-master` 상세(6블록)에서 `구매하기`
2. **바텀시트**: 옵션 선택(4개 SKU) → 담긴 옵션 카드에서 수량 `- 1 +`, `X` 삭제 → 주문금액/부가세/배송비(무료)
   → `장바구니 담기` / `구매하기`
3. `/store/cart`(선택) → `/store/checkout` 주문서: 이름·이메일·휴대폰(선택), 필수 동의 2개(청약철회 제한·개인정보)
4. 서버 `POST /api/store/orders` → 주문번호 `A-YYYYMMDD-XXXXXXXX` 발급(PENDING)
5. `/store/checkout/[orderNo]`: 금액·주문자 확인 → 카드/간편결제 → 포트원 V2 결제창
6. `/store/complete/[orderNo]`: 서버 결제 검증 → PAID → 다운로드 버튼(24시간·3회)
7. `/store/orders/lookup`: 주문번호 + 결제 이메일로 조회, 링크 재발급

## 4. URL · API

| 경로 | 역할 |
| --- | --- |
| `/store` | 상품 카탈로그(4개 사다리), 사업자 정본, FAQ |
| `/store/[slug]` | 상세 6블록(제안·목차·미리보기·대상/비대상·가격/환불·구매/상담) |
| `/store/checkout` | 주문서(장바구니 기반) |
| `/store/checkout/[orderNo]` | 결제 화면 |
| `/store/complete/[orderNo]` | 결제 결과·다운로드 |
| `/store/orders/lookup` | 비회원 주문조회·재발급 |
| `/store/download?token=…` | 서명 다운로드(24h·3회) — route handler |
| `/store/cart`, `/store/refund` | 장바구니, 환불·청약철회 규정 |
| `POST /api/store/orders` | 주문 생성(서버 금액 확정) |
| `POST /api/store/payments/prepare` | paymentId 서버 고정(웹훅 대비) |
| `POST /api/store/payments/verify` | 포트원 결제 조회·금액 대조·PAID 전환(멱등) |
| `POST /api/store/webhook` | 포트원 V2 웹훅(Standard Webhooks 서명 검증) |
| `GET /api/store/orders/lookup` | 주문번호+이메일 조회 |
| `POST /api/store/downloads/issue` | 링크 발급/재발급(주문당 최대 5개) |

## 5. 결제 모드

`getStorePaymentMode()` (`src/lib/store/portone.ts`)

| 모드 | 조건 | 동작 |
| --- | --- | --- |
| `live` | `PORTONE_STORE_ID` + `PORTONE_CHANNEL_KEY` + `PORTONE_API_SECRET` 모두 존재 | 실제 결제창, 서버 결제 조회로 금액·상태 대조 |
| `test` | 키 없음 + `STORE_TEST_MODE=1`(또는 개발 서버) | 모의 결제로 PAID 처리, 화면에 테스트 배너 |
| `unavailable` | 그 외(운영에 키 없음) | 결제 버튼 잠금, 이메일 문의 안내 |

**안전 가드**: 테스트 모드는 `STORE_TEST_MODE=1`을 명시해야만 켜진다. 운영에서 키가 없으면 결제가
잠기고, PG 키를 채우면 재배포 없이(환경변수 반영 시) 실결제로 전환된다.

### 환경변수

```
PORTONE_STORE_ID=            # 포트원 콘솔 상점 ID
PORTONE_CHANNEL_KEY=         # 채널 키(토스페이먼츠 등)
PORTONE_API_SECRET=          # 서버 결제 조회/취소용
PORTONE_WEBHOOK_SECRET=      # whsec_... 웹훅 서명 검증(없으면 웹훅 거부)
STORE_DOWNLOAD_SECRET=       # 다운로드 토큰 해시 시크릿(32바이트 이상)
STORE_TEST_MODE=             # 검수 시에만 1
STORE_EMAIL_FROM=            # Resend 발신자(도메인 인증 필요)
```

`RESEND_API_KEY`가 있으면 결제 완료 메일을 보낸다. 없으면 화면 다운로드만 제공하고 `mail_failed`/
생략 이벤트를 남기지 않는다(전송 시도 자체를 하지 않음).

## 6. 보안·멱등 규칙

- 클라이언트는 `{sku, quantity}`만 보낸다. 금액은 `priceOrderLines()`가 서버 가격표로 계산한다.
- 결제 확정은 브라우저 콜백이 아니라 **포트원 결제 단건 조회**(`GET /payments/{id}`)로 한다.
  `status=PAID`, `amount.total === 주문금액`, `currency=KRW`, `storeId` 일치를 확인한다.
- `store_orders.pg_payment_id` unique + `confirmStorePayment`의 상태 검사로 중복 결제 확정을 막는다.
- 웹훅은 `webhook-id.timestamp.body` HMAC-SHA256(Standard Webhooks) 검증, 타임스탬프 ±5분.
- 다운로드 토큰은 32바이트 난수, DB에는 SHA-256 해시만 저장. 24시간·3회, 주문당 링크 5개.
- 주문번호는 32진 8자리 난수(`A-YYYYMMDD-XXXXXXXX`)로 비회원 접근 키를 겸한다.
- 주문·다운로드·이벤트 테이블은 RLS로 브라우저 접근을 막고 서비스 롤만 사용한다.

## 7. 저장소

- `getStoreRepository()`는 `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`가 있으면
  Supabase 어댑터, 없으면 **프로세스 메모리** 어댑터를 쓴다. 메모리 어댑터는 화면 검수용이며
  서버 재시작 시 사라진다(운영 사용 금지).
- 마이그레이션은 **초안이며 운영 DB에 적용하지 않았다**. 적용 순서:
  1) Supabase 백업 → 2) SQL 검토 → 3) 스테이징 적용 → 4) `pnpm test:store`, 결제 1건 테스트 →
  5) 운영 적용. 상품 seed는 `on conflict do nothing`이라 기존 가격을 덮어쓰지 않는다.
- 상품 정본은 코드(`src/config/store.ts`)다. `store_products`는 운영 조회·정산 참고용 사본이다.

## 8. 테스트

```bash
pnpm test:store     # 도메인·주문·다운로드·웹훅 서명 9개
pnpm check:type
pnpm check:lint
pnpm check:build
```

`scripts/test-store.mjs`는 `scripts/test-loader.mjs`(+`ts-extension-resolver.mjs`)로 Next의 확장자 없는
상대 import를 node에서 해석한다.

로컬 화면·플로우 검수:

```bash
STORE_TEST_MODE=1 NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
STORE_DOWNLOAD_SECRET=local-preview-secret-0123456789 \
NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=dummy-anon-key \
pnpm start
# 이어서 scripts/verify-store-local.sh (주문→결제→다운로드 3회→410 확인)
```

## 9. 오픈 체크리스트

- [ ] 포트원 콘솔: 상점·채널(토스) 등록, `PORTONE_*` 환경변수 반영
- [ ] 포트원 콘솔 웹훅 URL `https://www.bizaito.com/api/store/webhook` 등록, 시크릿 발급
- [ ] Supabase 마이그레이션 적용(백업 후)
- [ ] Resend 도메인 인증 + `RESEND_API_KEY`(선택)
- [ ] 실결제 1건(본인 카드) → 취소 1건 테스트
- [ ] PG 심사 요건: 사업자 정보(푸터·스토어), 비회원 구매, 약관·개인정보 링크, 판매 상품 1개 이상
- [ ] 카카오 채널(유입 창구) 메뉴 1번을 `/store/autodb-master`로 교체 — 채널은 결제·상담 창구가 아니라 유입 링크로만 쓴다

## 10. 한계·다음 단계

- PDF 워터마크(주문번호 삽입)는 아직 없다. 필요하면 다운로드 시 `pdf-lib`로 사본을 만들어 넣는다.
- 관리자 주문 목록·환불 실행 화면은 없다(현재는 Supabase 콘솔/포트원 콘솔).
- 문자(솔라피)·알림톡 발송, 1·3·7·30·180일 스텝, 세금계산서 발급은 다음 단계다.
- 다운로드 IP·주문 조회에 대한 레이트리밋은 프로세스 단위 간이 제한이다. 운영 트래픽이 늘면
  Supabase 기반으로 옮긴다.
