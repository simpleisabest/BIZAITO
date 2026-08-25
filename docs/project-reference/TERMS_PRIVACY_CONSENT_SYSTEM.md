# BIZAITO(비자이토) TERMS / PRIVACY / CONSENT DOCUMENT SYSTEM

## 문서 지위

이 문서는 회원가입, 역할별 계약, 동의 증빙과 전자적 고지의 공식 요구사항 및 향후 구현 계획이다. 법률적으로 확정되지 않은 문안은 실서비스 공개 전 대한민국 최신 법령과 전문가 검토가 필요한 `LEGAL REVIEW REQUIRED` 상태로 관리한다.

공식 문서에서는 서비스 명칭을 **BIZAITO(비자이토)**로 사용한다. 현재 LESSON 07에서는 UI 골격만 제공하며 최종 법률문안, DB, ADMIN과 계약 발송을 구현하지 않는다.

## 1. 회원가입 문서 체계

### 필수

- BIZAITO(비자이토) 이용약관
- 개인정보처리방침 고지
- 개인정보 수집·이용 관련 필수 고지 또는 동의
- 연령 및 가입자격 확인·정책
- 서비스 이용에 필수적인 전자적 고지 사항

### 선택 또는 해당 시

- 이메일 광고·마케팅 정보 수신 동의
- SMS/전화번호 기반 광고·마케팅 정보 수신 동의
- 선택적 개인정보 수집·이용 동의
- 실제 제3자 제공이 발생할 때 별도 동의
- 비필수 Analytics/Personalization/Advertising Tracking 목적별 동의

필수와 선택을 명확히 표시하며 선택 거부만으로 일반 회원가입을 막지 않는다.

개인정보처리방침은 처리 전반을 알리는 공개 문서이고, 개별 수집·이용 및 제3자 제공 동의는 특정 목적의 의사표시다. 서로 같은 문서나 하나의 동의로 취급하지 않는다.

## 2. 회원가입 Consent UI

- 전체 동의는 편의 기능이며 개별 동의 상태를 각각 관리한다.
- 필수 이용약관과 필수 개인정보 동의가 없으면 가입 진행을 막는다.
- 이메일·SMS 마케팅 등 선택 동의가 없어도 가입할 수 있다.
- 각 항목은 “보기” 등 상세 확인 진입점을 제공한다.
- 일반 무료가입에서 과도한 강제 스크롤을 요구하지 않는다.
- 가입은 이메일/소셜 → 필수·선택 동의 → 이메일 인증 → 단계형 Onboarding 흐름을 유지한다.

현재 UI의 링크는 문서 Route 확장 지점이며 법률문안이 확정됐음을 의미하지 않는다.

현재 `/legal` Route는 각 “보기”가 실제 문서 안내로 연결되도록 제공하는 `DRAFT · LEGAL REVIEW REQUIRED` 화면이다. 승인된 전문, Version과 시행일이 준비되기 전 이 초안을 Production 약관으로 사용하지 않는다. 가입·Provider·Account Linking·탈퇴와 Security Gate는 `AUTH_LEGAL_SECURITY_GATE.md`를 따른다.

## 3. 중요 계약과 역할별 문서

금전 또는 중요한 계약관계는 일반 가입과 분리하고 조건을 확인·동의해야 다음 단계로 진행하게 한다.

| 대상 | 독립 문서 후보 |
|---|---|
| GENERAL MEMBER | 기본 이용약관 |
| PRO | PRO 운영정책·추가 약정, 유료서비스 조건 |
| MARKET SELLER | 판매자 정책, 수수료, 정산, 환불·분쟁, 지식재산권 |
| PROJECTS | 거래, 계약, 납품, 검수와 분쟁 정책 |
| ADVERTISER | 광고 계약·운영정책, 심사, 노출, 취소·환불, 금지광고 |
| REPORTER / CREATOR | 콘텐츠 정책, 원고료·수익배분, 저작권, 표절·AI 작성지원 |
| ACADEMY | 교육서비스 이용·환불 정책 |

유료회원과 기타 지급·정산 대상도 실제 관계에 맞는 별도 문서를 사용한다. 일반 이용약관 하나에 모든 거래조건을 넣지 않는다.

## 4. Document Versioning

문서 후보 속성은 `document_id`, `document_type`, `version`, `effective_date`, `published_at`, `status`, 적용 서비스·대상과 재동의 필요 여부다.

```text
DRAFT → LEGAL_REVIEW → PUBLISHED → SUPERSEDED → ARCHIVED
```

`LEGAL_REVIEW`는 운영 상태이며 미승인 문안의 표시 기준은 `LEGAL REVIEW REQUIRED`다. 새 버전이 과거 동의·계약 문서를 덮어쓰지 않으며 회원이 동의한 당시 버전을 재현할 수 있어야 한다.

## 5. Consent Audit Record

후보 기록:

- `user_id`, `document_type`, `document_id`, `document_version`
- `consent_status`, `required_or_optional`
- `agreed_at`, `withdrawn_at`, `consent_method`
- `applicable_service`
- 해당 시 `transaction_id` 또는 `contract_id`
- 필요한 최소 audit metadata

분쟁 시 문서·버전·동의 시각·필수/선택·적용 서비스/거래·철회/변경·발송 여부를 확인할 수 있어야 한다. 개인정보와 Device/IP 원문을 증빙 명목으로 과다 기록하지 않는다.

## 6. 마케팅·제3자 제공·Tracking Consent

- `EMAIL_MARKETING`, `SMS_MARKETING` 등 채널별 선택 동의를 독립 관리한다.
- 허용되는 범위에서 MY BIZAITO에서 변경·철회하고 이력을 보존한다.
- 제3자 제공은 전체 동의에 묶지 않고 실제 제공받는 자, 목적, 항목, 보유·이용기간과 거부 안내를 별도 관리한다.
- 관계가 확정되지 않은 가상 업체를 문서에 넣지 않는다.
- Tracking은 ESSENTIAL, ANALYTICS, PERSONALIZATION, ADVERTISING으로 분리하고 `AUDIENCE_ANALYTICS_ENGINE.md`의 Consent Gate를 따른다.
- 마케팅 수신동의와 웹 분석·광고 Tracking 동의를 같은 것으로 처리하지 않는다.

## 7. 만 14세 미만

법정대리인 동의 시스템을 구축할지 초기 가입을 제한할지는 현재 확정하지 않는다. 대한민국 최신 법령, 서비스 위험과 사업정책 검토 후 결정하며 현재 상태는 **LEGAL / BUSINESS DECISION REQUIRED**다.

## 8. MY BIZAITO와 전자적 고지

향후 “계약 및 동의”에서 이용약관·개인정보 동의내역, 마케팅 설정, 계약서, 광고 계약, MARKET·PROJECTS 거래문서와 지급·정산 문서를 확인하게 한다. 관련 문서는 필요한 범위에서 열람·출력·다운로드할 수 있게 한다.

중요 계약 확정 시 문서 버전을 고정하고 계약기록과 MY BIZAITO 사본을 저장한 뒤 등록 이메일로 계약문서 또는 적절한 전자적 고지를 발송하고 발송기록을 남길 수 있게 한다. 실제 이메일 발송은 별도 Phase다.

## 9. ADMIN Document Management

향후 ADMIN은 문서 생성, Draft, 법무검토, Version, 시행일, Publish, 이전 Version 보존, 대상 회원·서비스, 재동의, 동의·철회 현황과 계약 검색을 관리한다. 문안과 정책값을 페이지 코드에 하드코딩하지 않는다.

## 10. LESSON 07 경계

현재 반영 범위는 필수 동의, 선택 동의, 전체 동의, 상세보기 진입점, 필수 미동의 시 진행 방지와 선택 미동의 시 가입 허용이다.

최종 법률문서 전문, Consent DB, 문서 Route 전문, ADMIN, 역할별 계약, 출력·다운로드와 이메일 발송은 구현하지 않는다. Auth Foundation migration과 Production DB를 변경하지 않는다.

## 11. 단계별 구현 계획

| Phase | 범위 |
|---|---|
| Legal / Business Decision | 문서 목록, 만 14세 미만, 필수·선택 기준, 법률 검토 |
| Document Publishing | 문서·버전·상태·시행일과 공개 Route |
| Consent Evidence | 동의·철회 증빙, 재동의, 권한·RLS와 보존정책 |
| Role / Transaction Contracts | PRO, MARKET, PROJECTS, 광고, 콘텐츠, ACADEMY 계약 |
| Delivery / MY BIZAITO | 계약 사본, 이메일 고지, 발송기록, 열람·다운로드 |
| ADMIN Governance | 문서 작성·승인·배포·검색·Audit와 운영 절차 |

각 Phase는 별도 법률·개인정보 검토, 데이터 설계, migration, 테스트, 운영·롤백 및 Production 승인을 거친다.

구체적인 DB 후보와 선행 결정은 `AUTH_CONSENT_MIGRATION_PROPOSAL.md`에 기록하며 현재 migration을 생성·수정·적용하지 않는다. 외부사업자는 `THIRD_PARTY_PROCESSOR_REGISTER.md`에서 실제 사용 여부와 계약 상태를 검토한다.
