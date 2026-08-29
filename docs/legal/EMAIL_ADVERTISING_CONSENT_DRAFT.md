# 이메일 광고성 정보 수신 동의 — 운영용 초안

> STATUS: DRAFT · LEGAL REVIEW REQUIRED · OPTIONAL · NOT FOR PRODUCTION  
> VERSION: MISSING  
> EFFECTIVE DATE: MISSING  
> DB DOCUMENT TYPE: `email_advertising`  
> PROPOSED PUBLIC PATH: `/legal#marketing-email`

이 동의는 선택사항이다. 동의하지 않아도 BIZAITO 회원가입, 로그인 및 기본 서비스 이용을 제한하지 않는다.

| 항목 | 운영용 초안 |
|---|---|
| 전송 주체 | `[운영 사업자명]` |
| 목적 | BIZAITO 서비스, 콘텐츠, 혜택, 프로모션 및 이벤트에 관한 광고성 정보 안내 |
| 채널 | 이메일 |
| 이용 항목 | 이메일 주소 |
| 보유 및 이용기간 | `MISSING` |
| 동의 거부 권리 | 이용자는 동의를 거부할 수 있음 |
| 거부 시 불이익 | 없음. 회원가입, 로그인과 기본 서비스 이용 가능 |
| 철회 방법 | `MISSING` — MY BIZAITO 또는 고객센터에 철회 절차 필요 |

## 현재 구현 매핑

- `complete_signup.email_advertising_accepted`
- `consent_records.consent_type = 'email_advertising'`
- `required_or_optional = 'optional'`
- 동의 시 `agreed=true`, `agreed_at=now()`
- 거절 시 `agreed=false`, `agreed_at=null`

현재 별도 변경·철회 RPC는 구현되지 않았다.

