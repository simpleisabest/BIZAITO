# BIZAITO Workspace Function Mapping

검토 기준: 2026-08-30. 이 문서는 코드에 실제로 존재하는 경로만을 근거로 한다. `backend_pending`은 UI와 인증 Route만 존재하며 실행 API, Server Action, Service, Repository, 전용 DB table이 없다는 뜻이다.

## Engine mapping

| UI Label | Icon | Route | Frontend Component | Client Action | API Endpoint | Server Action | Backend Service | Supabase Table | Auth Requirement | Permission | Loading State | Success State | Error State | Implementation Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AI 콘텐츠 만들기 / Content Engine | File edit | `/my/content` | `WorkspaceFeaturePlaceholder` | 없음 | 없음 | 없음 | 없음 | 없음 | `requireMemberSession('/my/content')` | authenticated owner scope 예정 | 실행 UI 없음 | 실행 UI 없음 | auth redirect만 존재 | `backend_pending` |
| 쇼츠 만들기 / Shorts Engine | Video frame/play | `/my/shorts` | `WorkspaceFeaturePlaceholder` | 없음 | 없음 | 없음 | 없음 | 없음 | `requireMemberSession('/my/shorts')` | authenticated owner scope 예정 | 실행 UI 없음 | 실행 UI 없음 | auth redirect만 존재 | `backend_pending` |
| 마케팅 전략 만들기 / Marketing Engine | Megaphone | `/my/marketing` | `WorkspaceFeaturePlaceholder` | 없음 | 없음 | 없음 | 없음 | 없음 | `requireMemberSession('/my/marketing')` | authenticated owner scope 예정 | 실행 UI 없음 | 실행 UI 없음 | auth redirect만 존재 | `backend_pending` |
| 자동화 만들기 / Automation Engine | Workflow arrows | `/my/automation` | `WorkspaceFeaturePlaceholder` | 없음 | 없음 | 없음 | 없음 | 없음 | `requireMemberSession('/my/automation')` | authenticated owner scope 예정 | 실행 UI 없음 | 실행 UI 없음 | auth redirect만 존재 | `backend_pending` |
| DB 분석하기 / Data Engine | Database | `/my/data` | `WorkspaceFeaturePlaceholder` | 없음 | 없음 | 없음 | 없음 | 없음 | `requireMemberSession('/my/data')` | authenticated owner scope 예정 | 실행 UI 없음 | 실행 UI 없음 | auth redirect만 존재 | `backend_pending` |
| 새 비즈니스 만들기 / Business Builder | Briefcase | `/my/business` | `WorkspaceFeaturePlaceholder` | 없음 | 없음 | 없음 | 없음 | 없음 | `requireMemberSession('/my/business')` | authenticated owner scope 예정 | 실행 UI 없음 | 실행 UI 없음 | auth redirect만 존재 | `backend_pending` |

Quick Start와 AI Engines는 `src/config/workspace/features.ts`의 단일 taxonomy를 사용하므로 route, icon, 상태가 중복 정의되지 않는다. 현재 카드는 backend 실행 버튼이 아니라 상태 페이지로 이동하는 링크다.

## Workspace control mapping

| UI | Icon | Canonical target/action | 실제 연결 | 상태 |
|---|---|---|---|---|
| Header 검색 | Search | `/search` | 공개 검색 page 및 검색 catalog | 연결됨 |
| Header 알림 | Bell | `/my/notifications` | `member_notifications`, session user 기반 select | 연결됨 |
| Header 도움말 | Circle help | `/legal` | 법적 문서 안내 page | 연결됨 |
| Header 프로필 | User avatar | `/my/profile` | profile server actions와 `profiles` ownership | 연결됨 |
| Sidebar 홈 | Home | `/my` | 회원 dashboard, server auth | 연결됨 |
| Sidebar 콘텐츠 제작 | File edit | `/my/content` | Content Engine 상태 page | backend pending |
| Sidebar 쇼츠 스튜디오 | Video frame/play | `/my/shorts` | Shorts Engine 상태 page | backend pending |
| Sidebar 마케팅 | Megaphone | `/my/marketing` | Marketing Engine 상태 page | backend pending |
| Sidebar 자동화 | Workflow arrows | `/my/automation` | Automation Engine 상태 page | backend pending |
| Sidebar DB & 데이터 | Database | `/my/data` | Data Engine 상태 page | backend pending |
| Sidebar 비즈니스 빌더 | Briefcase | `/my/business` | Business Builder 상태 page | backend pending |
| Sidebar 교육 | Academy cap | `/academy` | 공개 page | 연결됨 |
| Sidebar 파트너 | People | `/pro` | 공개 page | 연결됨 |
| Sidebar 내 프로젝트 | Folder | `/projects` | 공개 project catalog; user-owned project entity 없음 | backend pending |
| Sidebar 사용량 | Chart | `/my/credits` | Credit ledger, AI execution usage 아님 | 부분 연결 |
| Sidebar 설정 | Settings | `/my/settings` | consent/recovery/account actions | 연결됨 |
| Dashboard 최근 프로젝트 | Progress bars | 없음 | 정적 개발 예시, 저장 없음 | development mock 명시 |

## Existing backend boundaries

- `/my/communication`에는 `create_customer_group`, `create_communication_template`, `create_communication_campaign`, `create_communication_automation` RPC를 호출하는 Server Action이 있다. 이는 고객 커뮤니케이션 Draft domain이며 `/my/automation`의 generic workflow contract와 동일하지 않다.
- `/data` pipeline은 source ingestion/classification foundation이다. 현재 `MockPublicDataAdapter`는 `mock_only`, `review_required`, `isActive: false`, `PIPELINE_TEST_ONLY`로 표시되어 있으며 `/my/data`의 user-owned 분석 실행 backend가 아니다.
- 사용자별 CRM, activity, notification, credit query는 session에서 얻은 `user.id`로 `.eq('user_id', user.id)`를 적용하거나 ownership을 재검증하는 RPC를 사용한다.
- Admin과 Center authorization은 별도 policy/RPC 경계이며 Workspace 엔진 연결을 위해 변경하지 않는다.
- Client에 service-role key를 전달하거나 client-supplied `user_id`를 신뢰하는 Workspace 엔진 API는 존재하지 않는다.

## Project and usage findings

- Workspace용 user-owned project table/service/repository는 현재 없다. Dashboard의 최근 프로젝트는 개발 모드 예시로 명시하며 저장하지 않는다.
- AI engine execution usage table/service도 현재 없다. Credit ledger는 AI 실행량과 동일한 개념이 아니므로 usage 성공 수치로 표시하지 않는다.
- 향후 필요한 schema는 migration 전에 별도 검토해야 한다: owner-scoped project, engine execution, output artifact, safe usage metadata. 원문 prompt나 민감 데이터를 기본 로그로 저장하면 안 된다.

## Canonical backend contracts

Type-only contract는 `src/lib/workspace/contracts.ts`에 정의한다. runtime handler나 fake result는 없다.

- Content: `topic`, `goal`, `audience`, `format` → `title`, `body`, `metadata`, `status`
- Shorts: `topic`, `duration`, `style`, `platform` → `script`, `scenes`, `prompts`, `status`
- Marketing: `product`, `target`, `objective`, `channel` → `strategy`, `funnel`, `copy`, `actionItems`
- Automation: `trigger`, `action`, `destination` → `workflow`, `validation`, `executionStatus`
- Data: `datasetReference`, `analysisType` → `summary`, `insights`, `structuredResult`
- Business: `idea`, `targetCustomer`, `monetization` → `businessModel`, `offer`, `funnel`, `executionPlan`

## Required implementation gate

각 엔진을 `implemented`로 바꾸려면 server-side authentication, input schema validation, rate-limit 지점, owner-scoped repository, safe error mapping, idle/loading/success/error/disabled UI, idempotency 또는 중복 클릭 방지, usage 기록 정책, RLS 검증을 모두 갖춰야 한다.
