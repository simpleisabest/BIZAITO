# 월간 스폰서 입찰 운영 가이드 (BIZAITO)

1개월 단위 광고 자리를 "회사가 정한 가격"이 아니라 **광고주가 제시한 최고가**로 배정하는 기능이다.
관련 코드는 `src/lib/sponsor/` 한 곳에 모여 있고, 화면은 `/sponsor`, 관리자 화면은 `/sponsor-admin` 이다.

## 1. 무엇을 파는가

| 슬롯 | 위치 | 기본 월 최저 입찰가 | 공실 시 노출 |
| --- | --- | --- | --- |
| `home-hero` | bizaito.com 홈 히어로 아래 | 100,000원 | 오토디비 마스터 안내 |
| `news-top` | /news 상단 | 150,000원 | 클라우드템(제휴 표시) |
| `market-top` | /market 상단 | 100,000원 | 클라우드템(제휴 표시) |

- 최저 입찰가는 관리자 화면에서 슬롯별로 바꿀 수 있고, 바꾼 값은 `sponsor_slot_settings` 에 남는다.
- 유효 입찰이 없는 달은 자체 배너가 그 자리를 채운다. 빈칸으로 두지 않는다.

## 2. 규칙 (엔진 한 곳에만 있음: `src/lib/sponsor/engine.ts`)

- **입찰 기간**: 게재 월의 전월 1일 00:00 ~ 전월 20일 23:59:59 (Asia/Seoul)
- **결제 기한**: 전월 25일 23:59:59
- **게재 시작**: 게재 월 1일 00:00 (관리자 검수 승인 + 결제 확인 후)
- **순위**: 금액 내림차순, 같은 금액이면 먼저 접수한 입찰이 앞선다. 같은 입찰자가 여러 번 넣으면 가장 높은 한 건만 순위에 든다.
- **최소 인상 폭**: 10,000원 (`BID_STEP_KRW`)
- **승계**: 1위가 결제 기한 안에 결제하지 않거나 검수에서 거절되면 2위에게 넘어간다. 승계 결제 기한은 승계 시점 +3일(게재 전날까지).
- **공개 범위**: 금액·순위·참여 광고주 수·마감 시각만 공개. 다른 광고주의 상호·연락처는 어떤 API에서도 내보내지 않는다. 게재가 확정된 광고의 상호만 배너에 표시한다.

## 3. 필요한 환경변수

| 이름 | 용도 | 없을 때 |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | 입찰 저장(운영) | 메모리 저장소로 뜨고 **입찰 접수는 503으로 닫힘** |
| `SPONSOR_ADMIN_TOKEN` | `/sponsor-admin` 로그인 (16자 이상) | 관리자 화면 자체가 열리지 않음 |
| `SPONSOR_CRON_SECRET` | `/api/sponsor/settlement` 호출 인증 | 정산 API 호출 불가(수동 실행만) |
| `SPONSOR_EMAIL_FROM` | 알림 메일 발신 주소 | `RECOVERY_EMAIL_FROM` → 둘 다 없으면 DB에 `queued` 로만 기록 |
| `SPONSOR_STORE=memory` | 로컬 미리보기 강제 | 운영에서는 두지 않는다 |
| `SPONSOR_DEMO=1` | 미리보기용 예시 입찰 채우기 | 운영에서는 두지 않는다 |

알림 메일은 Resend(`RESEND_API_KEY`) 하나만 쓴다. 추가 결제·도메인·라이브러리 없음.

## 4. DB 마이그레이션

`supabase/migrations/20261205000100_sponsor_auction.sql`

- 새 표 4개: `sponsor_slot_settings`, `sponsor_bids`, `sponsor_awards`, `sponsor_notifications`
- RLS 켜고 anon·authenticated 권한 전부 회수, service_role 만 접근. 공개 화면도 서버에서 service role 로 읽어 필요한 값만 내보낸다.
- 기존 표를 바꾸지 않는다(DROP·DELETE 없음). 정적 감사(`npm run db:audit`)에서 보안 지적 0건.

적용 순서(운영):

```bash
npx supabase link --project-ref <BIZAITO production ref>
npx supabase db push        # 또는 대시보드 SQL Editor 에 파일 붙여넣기
```

적용 전에는 `/sponsor` 화면이 "미리보기" 안내와 함께 열리고 입찰 접수는 503으로 거절된다. 광고주 입찰이 사라지지 않게 하려는 의도된 동작이다.

## 5. 하루 1회 정산

`GET /api/sponsor/settlement` (Authorization: Bearer `${SPONSOR_CRON_SECRET}`)

하는 일:
1. 마감된 회차의 1위를 결제 대기로 확정하고 낙찰 메일을 만든다.
2. 결제 기한이 지난 건을 이탈 처리하고 다음 순위를 올린다(같은 실행에서 두 번 돌아 승계까지 끝난다).
3. 결제·검수가 끝난 건이 게재일에 닿으면 게재 확정(PUBLISHED)으로 바꾸고 배너에 건다.

`vercel.json` 의 cron 설정(`0 15 * * *` = 한국 0시)으로 하루 한 번 돈다. Hobby 플랜에서도 하루 1회는 허용된다.

## 6. 관리자 화면 `/sponsor-admin`

- `SPONSOR_ADMIN_TOKEN` 으로 로그인한다. 브라우저에는 HMAC 서명만 httpOnly 쿠키로 남고 토큰 원문은 저장하지 않는다.
- 회차별 입찰 목록(상호·담당자·연락처·이메일·업종·검수 결과), 최저 입찰가 변경, 결제 확인, 검수 승인, 검수 거절(→ 차순위 승계), 정산 수동 실행.

운영 순서:

1. 마감 다음 날 정산이 1위를 결제 대기로 잡는다(낙찰 메일 발송).
2. 입금 확인 → **결제 확인** 버튼.
3. 랜딩 페이지·광고 문구·업종 확인 → **검수 승인**.
4. 게재일 0시 이후 자동으로 배너에 걸린다.
5. 결제가 없으면 25일 밤 정산이 이탈 처리하고 2위에게 승계 메일을 보낸다.

## 7. 법적 안전장치

- 이 절차는 **경매가 아니다**. `/sponsor#terms` 에 "B2B 월간 광고 지면 배정 절차"임을 명시하고, 계약은 검수·결제 후 성립한다고 적었다.
- 금액은 부가세 별도로 표시한다.
- 사전 검수: 사행성·도박, 불법 리딩·유사투자자문, 성인·유흥, 불법 상품, 다단계, 원금·수익 보장 문구는 **접수 단계에서 차단**한다. 금융·대출·의료 등 규제 업종은 `REVIEW` 로 표시해 관리자가 한 번 더 본다.
- 표시광고: 배너에 `광고` 라벨과 광고주 상호를 함께 노출한다. 제휴 링크는 "제휴(추천) 링크"를 함께 표시한다.
- 개인정보: 입찰 정보는 입찰 관리·순위 안내·세금계산서 목적으로만 쓰고 게재 확정 전에는 공개하지 않는다(약관 7항). IP 원문은 저장하지 않는다.
- 남용 방지: 입찰 API는 IP당 10분 8회로 제한한다(메모리 카운터). 대량 자동 입찰이 보이면 Vercel 방화벽 규칙을 추가한다.

## 8. 검증

```bash
npm run test:sponsor-auction   # 순수 엔진 9개 테스트
npm run check:type
npm run check:lint
npm run check:build
npm run db:audit
```

`test:sponsor-auction` 은 엔진을 CommonJS 로 컴파일해 마감·순위·승계·게재·비공개 규칙을 검사한다.
