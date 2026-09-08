# BIZAITO Multi-Role Unified Workspace Standard

## 원칙

`ONE PERSON · ONE IDENTITY · MULTIPLE BUSINESS ROLES · ONE WORKSPACE · STRICT SERVER SCOPES`

로그인에서 역할을 선택하지 않는다. 통합 Home은 하나지만 권한은 Resource마다 `ACTOR + ROLE + CONTEXT + RESOURCE + SERVER PERMISSION`으로 판정한다. 여러 역할을 단순 합산해 DATA 권한을 확장하지 않는다.

## Backend inventory — 2026-09-02

| 영역 | 상태 | 근거/경계 |
|---|---|---|
| Center memberships | REUSABLE / MIGRATION CODED | `center_memberships`, `get_accessible_centers()` |
| Center permissions | REUSABLE / MIGRATION CODED | membership permission과 `get_current_center_context` |
| Multiple centers | REUSABLE FOUNDATION | RPC가 복수 Center를 반환하지만 Center 선택 routing integration은 남음 |
| Last Manager | REUSABLE / E2E REQUIRED | `protect_last_center_manager_assignment` trigger; 실제 Actor E2E 별도 Gate |
| Customer member scope | APPLIED CODE PATH | `crm_customers.user_id = auth.uid()` 기반 현재 회원 scope |
| Consultant role | MISSING | 실제 Role vocabulary/assignment contract 없음 |
| Consultant assignment | MISSING / PROPOSAL REQUIRED | 담당 고객·업무 scope 테이블/RPC 없음 |
| Instructor | PROPOSAL ONLY | `instructor_profiles` proposal 존재, Remote Applied 검증 없음 |
| Creator | PARTIAL / PROPOSAL | Marketplace creator identity/recipient proposal, 통합 workspace 연결 전 |
| Revenue recipient | PARTIAL / PROPOSAL | CENTER/CREATOR 등 provenance 초안 존재; 실제 정산 실행 아님 |

Remote 적용 상태는 migration 파일 존재와 구분한다. 이번 작업은 Remote history를 변경하거나 적용하지 않는다.

## 현재 Frontend

- `/my` 단일 Home에 실제 member-scoped Today를 표시한다.
- 실제 `get_accessible_centers()` 결과만 Center context inventory로 표시한다.
- Consultant는 `SYNTHETIC PREVIEW`이며 숫자·고객·권한을 만들지 않는다.
- Context Filter는 현재 inventory UI다. Resource query filter 연결 전에는 선택으로 DATA scope를 바꾸지 않는다.
- Loading, empty, error 상태는 추정 권한 없이 표시한다.

## Permission integration gate

다음 E2E를 통과하기 전 Consultant/다중 Center 통합 DATA를 활성화하지 않는다.

1. Center A Manager → Center A allowed
2. Center A Manager → Center B denied
3. Consultant A → assigned customer allowed
4. Consultant A → foreign customer denied
5. Center Manager + Consultant → resource별 exact allowed union only
6. Unrelated role → denied

## Revenue

`CONTENT_REVENUE_V1`은 `CONTENT_SALE`, `EDUCATION_FEE`, `MARKETPLACE_TRANSACTION` 세 종류만 허용한다. 거래 당시 recipient role/provenance를 유지하고 `EXACTLY ONE DISTRIBUTION TYPE · EXACTLY ONCE`를 지킨다.
