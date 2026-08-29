# SMS/문자 광고성 정보 수신 동의 — 운영용 초안

> STATUS: DRAFT · LEGAL REVIEW REQUIRED · OPTIONAL · NOT FOR PRODUCTION  
> VERSION: MISSING  
> EFFECTIVE DATE: MISSING  
> DB DOCUMENT TYPE: `sms_advertising`  
> PROPOSED PUBLIC PATH: `/legal#marketing-sms`

이 동의는 선택사항이다. 동의하지 않아도 BIZAITO 회원가입, 로그인 및 기본 서비스 이용을 제한하지 않는다.

| 항목 | 운영용 초안 |
|---|---|
| 전송 주체 | `[운영 사업자명]` |
| 목적 | BIZAITO 서비스, 콘텐츠, 혜택, 프로모션 및 이벤트에 관한 광고성 정보 안내 |
| 채널 | SMS/문자 |
| 이용 항목 | 휴대전화번호. 현재 Signup은 전화번호를 수집하지 않으므로 실제 수집 시점과 근거는 `MISSING` |
| 보유 및 이용기간 | `MISSING` |
| 동의 거부 권리 | 이용자는 동의를 거부할 수 있음 |
| 거부 시 불이익 | 없음. 회원가입, 로그인과 기본 서비스 이용 가능 |
| 철회 방법 | MY BIZAITO의 약관 및 동의 화면에서 철회 |

## 현재 구현 매핑

- `complete_signup.sms_advertising_accepted`
- `consent_records.consent_type = 'sms_advertising'`
- `required_or_optional = 'optional'`
- MY BIZAITO의 `set_optional_consent` 후속 migration과 연결 예정

현재 Signup은 휴대전화번호를 수집하지 않고 SMS 발송 Provider도 구성되지 않았으므로, 동의 증빙 외 실제 발송은 준비되지 않았다.

