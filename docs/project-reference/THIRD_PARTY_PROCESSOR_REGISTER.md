# THIRD PARTY / PROCESSOR REGISTER

## 문서 지위

`DRAFT GOVERNANCE REGISTER — LEGAL REVIEW REQUIRED`

이 Register는 실제 사용 관계를 검토하기 위한 내부 Governance 문서다. UI 후보나 Package 설치만으로 개인정보처리방침에 확정 기재하지 않는다.

| 사업자/범주 | 현재 상태 | 목적 | 처리정보 | 역할·계약 | 데이터 위치·보유/삭제 | 정책 URL | 검토일 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Supabase | Local 개발 사용, Production 미연결 | Auth·DB·Storage 후보 | 실제 Production 범위 미확정 | 계약·DPA 검토 필요 | Region·보존 미확정 | `supabase.com/privacy` | Production 전 재검토 |
| Google | UI 후보, 미연결 | Social Auth 후보 | email/profile 최소 후보 | OAuth 설정·정책 검토 필요 | 미확정 | Google Privacy/OAuth 정책 | 연동 전 |
| Kakao | UI 후보, 미연결 | Social Auth 후보 | Developer 동의항목에 따른 최소정보 | 설정·정책 검토 필요 | 미확정 | Kakao Developers/Privacy | 연동 전 |
| Naver | UI 후보, 미연결 | Social Auth 후보 | Profile API 최소정보 후보 | 별도 Adapter·계약 검토 | 미확정 | Naver Developers/Privacy | 연동 전 |
| Apple | UI 후보, 미연결 | Social Auth 후보 | Identifier, email/relay, 최초 name 후보 | Services ID·Relay 정책 검토 | 미확정 | Apple Privacy/Developer | 연동 전 |
| Hosting | 미확정 | Application Hosting | 미확정 | 계약 검토 | 미확정 | 미확정 | 선정 전 |
| Email/SMS | 미확정 | 인증·고지·선택 광고발송 | 수신주소·발송기록 후보 | 위탁·광고정책 검토 | 미확정 | 미확정 | 선정 전 |
| Analytics/Advertising | 미사용 | 분석·광고 후보 | Consent 후 최소 Event | Consent·국외 이전 검토 | 미확정 | 미확정 | 도입 전 |
| Payment | 미사용 | 결제 후보 | PG 처리 최소 거래정보 | 계약·세무·보안 검토 | 미확정 | 미확정 | 도입 전 |
| AI Provider | 미사용 | 승인된 AI 기능 후보 | 기능별 최소 데이터 | DPA·학습사용·보존 검토 | 미확정 | 미확정 | 도입 전 |

각 항목은 Owner, 계약상 지위, 실제 Subprocessor, 보안자료, Incident 통지, 삭제·반환, 국외 이전 근거와 마지막 검토일을 향후 확장한다.
