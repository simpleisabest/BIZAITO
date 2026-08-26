# NAVER AUTH 작업 전 안정 Checkpoint

기록일: 2026-08-26 (Asia/Seoul)  
Checkpoint: `CHECKPOINT-NAVER-AUTH-PRE`  
다음 작업: Naver Auth (HIGH 위험도)

## 기준 상태

- Branch: `master`
- 기준 commit: `0dc3ddc`
- 현재 변경 파일: 112개 (기존 작업 트리 변경을 보존하며 되돌리지 않음)
- Production: 변경 없음. 배포·remote push·commit을 수행하지 않음.
- Local Web App: `http://localhost:3000` 응답 200
- Local Supabase Auth health: `http://127.0.0.1:54321/auth/v1/health` 응답 200
- Migration 파일: 20개 존재. 이 checkpoint에서는 migration을 추가·수정·적용하지 않음.
- Secret/API key/client secret: 문서와 로그에 기록하지 않음.

## 복구 가능성 검증

- `HEAD`(0dc3ddc)는 복원 가능한 Git 기준점이다.
- 그러나 현재 112개 변경 중 tracked 변경과 untracked 파일이 모두 존재하며 아직 commit되지 않았다. 따라서 `HEAD`로 되돌리면 현재 정상 기능에 포함된 변경분이 사라질 수 있다.
- tracked 변경은 `git diff`로 패치화할 수 있지만, untracked 소스·migration은 별도 보관 없이는 Git 기준점에 포함되지 않는다. 이 checkpoint에서는 비밀값을 포함할 수 있는 무차별 patch/archive를 만들지 않았다.
- 결론: **CODE RECOVERY = NOT READY**. Naver Auth 전에 사용자가 변경분 전체를 검토·승인하여 별도 commit 또는 안전한 외부 백업을 만들어야 한다.
- Migration 파일과 Local DB 데이터의 독립 백업은 수행하지 않았다. **DATABASE SCHEMA RECOVERY = PARTIAL**, **DATABASE DATA RECOVERY = NOT READY**.
- Google/Kakao 설정과 환경변수 이름·PRESENT 상태는 문서화했으나 credential 원문은 보관하지 않았다. **OAUTH CONFIG RECOVERY = DOCUMENTED**, **ENV RECOVERY = DOCUMENTED (값 복구는 사용자 관리)**.

## 환경변수 상태 (값 비공개)

- `NEXT_PUBLIC_SUPABASE_URL` = PRESENT
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = PRESENT
- `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` = PRESENT
- `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET` = PRESENT
- `SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_ID` = PRESENT
- `SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_SECRET` = PRESENT

## 기능 기준선

| 영역 | 기준 상태 | 비고 |
| --- | --- | --- |
| Google Auth | IMPLEMENTED (이전 수동 E2E PASS 기준) | Signup/Login, Logout, 회원탈퇴, 탈퇴 후 재가입. 이번 checkpoint에서 외부 계정으로 재실행하지 않음. |
| Kakao Auth | IMPLEMENTED (이전 수동 E2E PASS 기준) | Signup/Login, Logout, Local Provider 연동. OAuth scope 및 Redirect 설정은 기존 구성을 보존. |
| 공통 Member/Profile | IMPLEMENTED | MY BIZAITO, Profile, Profile Photo, Profile 저장, Activity 연계 구조 존재. |
| Public Profile | IMPLEMENTED/PARTIAL | 공개 프로필 경로·공개 필드 구조는 존재하며, 외부 공유/모바일 세부 검증은 MANUAL REQUIRED. |
| Social Links | PARTIAL | 공개 링크/프로필 연계 Foundation을 보존하며, 전체 플랫폼·공개 정책의 수동 검증이 남음. |
| Profile Share | PARTIAL | 공유/미리보기 Foundation을 보존하며, 실제 메시지 앱·OG/QR 표시는 MANUAL REQUIRED. |
| Referral | PARTIAL | referral Foundation과 attribution 구조를 보존하며, 실제 유입·가입 추적은 MANUAL REQUIRED. |
| UI/Responsive | PARTIAL | Mobile layout, typography/button, settings Foundation 변경이 존재. 360–1440px 실제 브라우저 검증은 MANUAL REQUIRED. |
| Settings | PARTIAL | Theme/font/density 등 Foundation이 존재하나 모든 채널·접근성의 실기기 검증은 남음. |

위 상태는 코드와 이전 작업에서 확인된 기준을 기록한 것이며, 이 문서 작성 중 외부 OAuth 계정을 조작해 새 PASS를 만들지 않았다.

## Quality Gate

`npm run check` 실행 결과:

- TypeScript: PASS
- ESLint: PASS (기존 warning 4건, 오류 없음)
- Production Build: PASS
- `git diff --check`: PASS (개행 변환 warning만 존재)

## 보호 및 복구

- 기존 dirty worktree와 데이터는 그대로 보존한다. 자동 reset/checkout/delete를 하지 않는다.
- 복구 기준점은 이 문서의 branch `master`와 commit `0dc3ddc`, 그리고 기록 당시의 변경 파일 목록이다.
- Naver Auth 시작 전 `git status`, `git diff --check`, migration 상태와 Auth 회귀 검사를 다시 수행한다.
- Naver Auth 변경 후 Google/Kakao/Email 및 공통 Profile·Consent·Session 회귀 검사를 완료하기 전에는 다음 기능으로 진행하지 않는다.

## Known Issues / Manual Checks

- 실제 Google/Kakao 계정 기반 전체 E2E는 이 checkpoint에서 재실행하지 않았으므로 `MANUAL E2E REQUIRED`이다.
- Public Profile, Share, Referral, Mobile responsive는 브라우저/실기기 확인이 필요하다.
- ESLint warning 4건은 기존 코드에 남아 있으며 이번 checkpoint에서 무관한 코드 수정은 하지 않았다.
