# BIZAITO Smart Launcher Standard

## 적용 범위

- 로그인 상태가 서버와 Supabase `getUser()`로 검증된 회원에게만 상단 Launcher와 Profile Menu를 표시한다.
- Guest의 Question-First Home, 공개 가치 경험, 기존 Auth/RLS 경계는 변경하지 않는다.
- 앱 정보는 `src/config/capabilities.ts`의 Capability Registry에서 읽는다. 표시명, route, availability, owner domain, mobile priority, keyword와 icon key를 별도 복제하지 않는다.

## 실제 구현

- Desktop 우측 패널, Mobile full-height sheet
- 즐겨찾기 추가·제거·순서 변경과 브라우저 로컬 저장
- Preview/준비 중 상태 표시
- Escape 닫기, 열림 시 focus 이동, 닫힘 시 trigger focus 복귀, dialog/menu ARIA
- 실제 존재하는 Profile/Account/Projects/Settings/Help 링크와 POST logout

## 정직한 미연결 상태

- 자주 사용: 실제 사용 집계가 없으므로 빈 상태
- 최근 작업: 저장 작업 read model이 없으므로 빈 상태
- 전체 기능: 기본 접힘 상태에서 Capability Registry 전체를 표시하며, Vertical도 사용자가 명시적으로 펼쳤을 때만 발견된다.
- 추천: 개인화가 아닌 Capability Registry 기반 `RECOMMENDED · 기본 추천`
- 즐겨찾기: 계정 동기화가 아닌 현재 브라우저 저장임을 명시
- 구독·결제: 실행 가능한 회원 화면이 확인되지 않아 Profile Menu에서 노출하지 않음

## 보안 경계

- localStorage에는 Capability ID 배열만 저장한다. Auth token, 개인정보, 작업 내용은 저장하지 않는다.
- Remote DB, Auth policy, RLS, 결제, 정산, Production 변경 없음.

## Vertical discovery

Network/Web3는 일반 회원 추천 Grid에 자동 삽입하지 않는다. 자연어 질문, 검색 또는 사용자가 직접 펼친 전체 기능에서 Capability Registry entry point로 발견한다.
