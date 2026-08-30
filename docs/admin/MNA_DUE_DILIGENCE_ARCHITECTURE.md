# BIZAITO M&A Due Diligence Architecture

> 상태: MNA-00 설계 문서. Production Data Room, export, 외부 공유, Remote DB 변경은 구현하거나 수행하지 않았다.

## 목적과 원칙

BIZAITO의 회원, 센터, Marketplace, 재무, 계약, 법무, 보안, AI 운영 근거를 투자·전략적 제휴·기업가치 평가·M&A 실사 시 검증 가능한 형태로 재구성하기 위한 장기 설계다. 화면 숫자보다 출처, 계산 규칙, 기간, 변경 이력과 검토 상태를 우선한다.

- Aggregate 우선, 개인 식별정보는 기본 비노출
- 역할이 아니라 명시적 permission과 목적 제한으로 접근 통제
- 화면 조회, 보고서 생성, export, 외부 공유를 서로 다른 권한으로 분리
- 실제 사실이 없는 값은 `NOT CONNECTED`, `미검증`, `준비 중`으로 표시
- 일반 관리자는 감사 증거를 수정하거나 삭제할 수 없음
- Super Admin도 고위험 게이트를 우회할 수 없음

## 실사 정보 구조

| 영역 | 핵심 자료 | 검증에 필요한 근거 |
| --- | --- | --- |
| 기업 개요 | 센터, 회원, 서비스, 성장률 | 센터·회원 원장, 계산 기간 |
| 재무 | 총매출, 플랫폼·센터 매출, 미정산, 환불 | payments/settlements 등 확정 원장 |
| 고객·성장 | MAU, 활성률, 유지율, 재구매, 센터 전환 | 이벤트 정의, 코호트 규칙, 동의 상태 |
| 센터 네트워크 | 유형, 상태, 평균 성과, 상·하위 센터 | center_id 집계와 tenant isolation |
| 계약·법무 | 계약 상태, 약관·정책 버전, 동의 | versioned source of truth와 효력일 |
| 기술·보안 | 시스템, 배포, 백업, 복구, 사고 | 배포·백업·보안 이벤트 증거 |
| AI 운영 | HQ/Center Agent 실행, 승인, 실패 | actor, permission, center_id, task, audit |

## Data Room 분류

1. `01 Corporate`
2. `02 Financial`
3. `03 Customers`
4. `04 Centers`
5. `05 Contracts`
6. `06 Legal`
7. `07 Technology`
8. `08 Security`
9. `09 Intellectual Property`
10. `10 Operations`
11. `11 AI Systems`
12. `12 Audit Logs`

향후 문서 레지스트리는 `document_type`, `version`, `owner`, `created_at`, `updated_at`, `review_status`, `confidentiality_level`, `source`, `checksum/integrity metadata`를 고려한다. 이번 단계에서는 DB schema를 만들지 않는다.

## Permission 모델

후속 migration에서 아래 namespace를 독립적으로 검토한다.

- `due_diligence.read`, `due_diligence.manage`
- `investor_report.read`, `investor_report.generate`
- `dataroom.read`, `dataroom.manage`, `dataroom.export`, `dataroom.share`

`finance.read`는 PII export를 의미하지 않는다. `admin.access`는 Data Room 공유를 의미하지 않는다. 읽기·생성·export·공유는 분리하고, 권한은 ADMIN-00의 DB 기반 permission 구조에서 server-side로 계산한다. Client가 보낸 role, permission, document scope를 신뢰하지 않는다.

## 감사 요구사항

기존 append-only `admin_audit_log` 방향을 유지하며 다음 사건의 확장성을 확보한다.

- 관리자 권한 변경
- 센터 생성·정지·폐쇄, 센터장 지정·해제
- 계약 변경, 정산 확정, 환불
- 법률 문서 버전 변경과 Production publish
- 데이터 export, Data Room 접근·공유
- AI Agent 실행·승인·실패
- 시스템 설정, migration, deployment

감사 metadata에는 password, token, API key, authorization code, 원문 PII를 저장하지 않는다. 접근·export 이벤트에는 목적, 범위, 승인 참조, 결과, 레코드 수의 최소 메타데이터만 기록한다.

## 개인정보 보호

- 회원 이메일·전화번호 등 PII는 기본 실사 화면과 기본 Data Room에서 제외
- 고객 지표는 집계·최소화·마스킹을 우선
- 재식별 위험이 있는 작은 집단에는 최소 집계 단위 적용
- 예외 접근에는 목적 제한, 재인증, 명시적 permission, 승인, 감사가 필요
- export 파일은 보존기간, 암호화, 키 분리, 다운로드 횟수 및 폐기 증거가 필요

## 고위험 업무 게이트

다음 작업은 `재인증 + 명시적 permission + 승인 workflow + reason/approval_reference + append-only audit`를 기본으로 한다.

- 관리자 권한 부여 및 마지막 Super Admin 변경
- 센터 폐쇄
- 개인정보 대량 export
- 정산 확정·재처리
- 보안 정책 변경
- Data Room 외부 공유
- 법률 문서 Production publish
- secret/API key 관련 작업
- migration/deployment

승인자와 실행자는 가능한 경우 분리하며, self-approval을 금지한다. Break-glass 사용은 사후 검토와 별도 사건 기록이 필요하다.

## 지표 품질과 증거

각 Investor/M&A KPI는 다음 계약을 가져야 한다.

- `source`: 원장/table/view 또는 검증된 외부 시스템
- `calculation_rule`: 포함·제외·중복 제거 규칙과 버전
- `period`: 기준 시각과 timezone
- `last_updated`: 마지막 계산 시각
- `reviewer`: 검토 주체
- `quality_status`: `UNVERIFIED`, `REVIEW_REQUIRED`, `VERIFIED`, `STALE`
- `evidence_reference`: 재현 가능한 snapshot/checksum 위치

`VERIFIED`는 값이 존재한다는 뜻이 아니라 근거, 계산, 기간과 검토가 모두 확인됐음을 뜻한다.

## 보고서 구조

후속 리포트 후보는 Investor Summary, Monthly Business Report, Center Network Report, AI Operations Report, Security & Compliance Report, Due Diligence Summary다.

상단은 KPI, 성장, 센터, 매출 구성, 고객 유지, 리스크를 시각화하고 반드시 표·텍스트 대체 수단을 제공한다. 본문은 Executive Summary, Growth, Revenue, Center Network, Customer Metrics, Technology, Security, Legal/Compliance, AI Operations, Key Risks, Required Follow-up 순서로 구성한다.

## 단계별 구현

1. **MNA-00 — Architecture & Preview:** 정보 구조, 권한, 감사, 개인정보, 준비도 UI
2. **MNA-01 — Investor KPI Engine:** versioned metric definition, source lineage, quality review
3. **MNA-02 — Data Room Foundation:** document registry, confidentiality, integrity, retention
4. **MNA-03 — Audit & Evidence Export:** 통제된 evidence bundle, redaction, export audit
5. **MNA-04 — Report Engine:** 검증 상태를 포함한 재현 가능한 보고서
6. **MNA-05 — Controlled External Sharing:** 만료, 수신자 제한, watermark, revoke, access audit

각 단계는 Remote backup, drift와 migration history, ACL/RLS/RPC 정적·실DB 검증, recovery test를 통과하기 전 Production에 적용하지 않는다.

## 현재 미해결 사항

- CENTER-00 migration은 Remote에 적용되지 않아 센터 지표를 검증할 수 없음
- 재무·계약·법무 source of truth가 확정되지 않음
- 데이터 품질 reviewer와 승인 책임 분리 정책 미정
- Data Room 암호화, key custody, retention, legal hold 정책 미정
- 외부 실사자 identity federation과 접근 회수 방식 미정
