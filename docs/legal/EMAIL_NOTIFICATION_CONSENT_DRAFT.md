# 이메일 알림 수신 동의 — 매핑 보류 초안

> STATUS: DRAFT · DATA MAPPING REQUIRED · NOT FOR PRODUCTION  
> VERSION: MISSING  
> EFFECTIVE DATE: MISSING  
> DB DOCUMENT TYPE: MISSING — DO NOT CREATE OR ASSUME  
> CURRENT UI LINK: `/legal#marketing-sms`

현재 이메일 가입 UI에는 “[선택] 이메일 알림 수신 동의”가 표시되지만 연결 state는 `smsAdvertising`이고 DB/RPC의 두 번째 선택 유형은 `sms_advertising`이다.

이를 `sms_advertising`으로 저장하면 표시 채널과 증빙이 다르고, `email_advertising`은 이미 “마케팅 정보 수신 동의”에 매핑돼 있다. 기존 구조를 보존하고 새 document type을 임의 생성하지 않기 위해 매핑을 확정하지 않는다.

## 선택동의 공통 원칙

- 거부로 회원가입을 제한하지 않는다.
- 거부로 로그인을 제한하지 않는다.
- 거부로 기본 서비스 이용을 제한하지 않는다.
- 광고성 정보와 필수적인 거래·보안 알림은 목적과 법적 근거를 구분한다.

## 확정 필요

- 의도한 채널이 Email인지 SMS인지
- “알림”이 광고성 정보인지 필수 서비스 알림인지
- 기존 `email_advertising` 또는 `sms_advertising` 중 대응 유형
- 이용 항목, 목적, 보유기간, 철회 경로, 공개 경로

