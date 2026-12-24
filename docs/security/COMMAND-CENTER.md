# 커맨드 센터 보안 (Command Center Security)

BIZAITO 운영자 콘솔은 **대표님 Google 계정 한 개**로만 열립니다.
비밀번호·운영자 토큰·데모 로그인·localStorage 우회는 모두 제거되었습니다.

## 1. 보호 대상 경로

| 구분 | 경로 | 보호 |
| --- | --- | --- |
| 화면 | `/admin`, `/admin/*` (대시보드·캠페인 스튜디오) | proxy 게이트 + `requireAdminAccess()` 확인 |
| 화면 | `/sponsor-admin` | proxy 게이트 + 서버 컴포넌트 인증 확인 |
| API | `/api/admin/sponsor` | `commandCenterApiGuard()` 필수 |
| 로그인 | `/command-center` | 공개(로그인 화면) · 어떤 데이터도 노출하지 않음 |
| 세션 | `/command-center/session` (POST 발급 / DELETE 폐기) | 같은 출처(Origin) 검증 + 시도 제한 |
| 로그아웃 | `/command-center/logout` | 세션 쿠키 삭제 |

`/admin-preview`, `/center-preview`는 개발 환경 전용 미리보기이며 운영 빌드에서는 404입니다(기존 정책 유지).
`/admin-login-preview`(지문/Passkey 데모 로그인)는 진입 수단이 아니어서 삭제했습니다.

검색엔진·공개 내비게이션·푸터에는 커맨드 센터 경로를 노출하지 않습니다(`robots: noindex, nofollow, noarchive`).

## 2. 인증 구조 (2중)

1. **Google 로그인 (1차 신원 확인)**
   - Google Identity Services에서 받은 ID 토큰을 **서버에서** 검증합니다:
     RS256 서명(Google JWKS), `iss` = accounts.google.com, `aud` = 이 사이트의 OAuth 클라이언트 ID,
     `email_verified` = true, `email` = 허용 계정.
   - 통과하면 HMAC-SHA256 서명 세션을 `HttpOnly; Secure; SameSite=Lax` 쿠키로 12시간 발급합니다.
   - 브라우저에는 비밀번호도, 원본 토큰도 저장하지 않습니다.
2. **Cloudflare Access (0차 엣지 차단, 선택이지만 권장)**
   - `Cf-Access-Jwt-Assertion` 헤더를 Access 공개키로 검증합니다(`iss` = 팀 도메인, `aud` = Access AUD, `email` = 허용 계정).
   - Access가 켜져 있으면 Google 화면조차 외부에 열리지 않습니다.

둘 중 하나라도 유효하면 통과하고, **아무것도 유효하지 않으면 403(또는 503)** 으로 닫힙니다.
설정이 없을 때 자동으로 열리는 경로는 존재하지 않습니다.

## 3. 환경변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `COMMAND_CENTER_GOOGLE_CLIENT_ID` | Google 로그인 사용 시 | `….apps.googleusercontent.com` 형식의 OAuth 웹 클라이언트 ID |
| `COMMAND_CENTER_SESSION_SECRET` | Google 로그인 사용 시 | 32자 이상 임의 문자열(세션 HMAC 키). `openssl rand -base64 48` 권장 |
| `COMMAND_CENTER_ALLOWED_EMAIL` | 선택 | 미설정 시 코드에 저장된 대표님 Google 계정의 SHA-256 지문과 대조(평문 이메일 없음) |
| `CF_ACCESS_TEAM_DOMAIN` | Cloudflare Access 사용 시 | 예: `simpleisabest.cloudflareaccess.com` |
| `CF_ACCESS_AUD` | Cloudflare Access 사용 시 | Access 애플리케이션 Audience(AUD) 태그 |

운영 배포(Cloudflare Workers)에서는 `wrangler secret put <이름>` 또는 대시보드 → Settings → Variables and Secrets 에 등록합니다.
값이 없으면 커맨드 센터는 **잠금 상태**로 남고, 잠금 화면에는 어떤 비밀 값도 표시되지 않습니다.

## 4. Google Cloud Console 설정 절차

1. <https://console.cloud.google.com/apis/credentials> → **OAuth 클라이언트 ID 만들기** → 애플리케이션 유형 **웹 애플리케이션**.
2. **승인된 JavaScript 원본**에 실제 도메인만 등록합니다(예: `https://bizaito.kr`, `https://<worker>.workers.dev`, 운영 도메인).
   - 리디렉션 URI는 필요하지 않습니다(ID 토큰 방식).
3. **OAuth 동의 화면** → 게시 상태가 “테스트”라면 테스트 사용자에 대표님 Google 계정만 등록합니다.
4. 발급된 클라이언트 ID를 `COMMAND_CENTER_GOOGLE_CLIENT_ID` 로 등록합니다. (클라이언트 보안 비밀은 쓰지 않습니다.)

## 5. Cloudflare Zero Trust(Access) 설정 절차

1. Zero Trust → **Access → Applications → Add an application → Self-hosted**.
2. 도메인에 사이트 도메인을, 경로에 `/admin`, `/sponsor-admin`, `/api/admin`, `/command-center` 를 각각 추가합니다.
3. **Identity provider**: Google 추가(대표님 Google 계정으로 로그인).
4. **Policy**: Action `Allow`, Include `Emails` = 대표님 Google 계정 (그 외 정책 없음).
5. 애플리케이션의 **Audience (AUD) Tag** 를 `CF_ACCESS_AUD`, 팀 도메인을 `CF_ACCESS_TEAM_DOMAIN` 으로 등록합니다.

## 6. 남용 방지

- 세션 발급 엔드포인트는 IP 기준 **10회/10분**으로 제한합니다.
- 세션 발급·폐기는 같은 출처(`Origin` = 요청 `Host`)에서만 허용합니다.
- 응답은 모두 `Cache-Control: private, no-store` 입니다.
- 인증 실패 사유는 세 가지로만 구분해 노출합니다(`not-configured`, `unauthenticated`, `forbidden`).

## 7. 점검 체크리스트

- [ ] `COMMAND_CENTER_GOOGLE_CLIENT_ID`, `COMMAND_CENTER_SESSION_SECRET` 등록됨
- [ ] Google Cloud Console 승인된 JavaScript 원본에 운영 도메인 등록됨
- [ ] Cloudflare Access 정책이 대표님 계정 1개만 허용
- [ ] 로그아웃 후 `/admin` 접근 시 `/command-center` 로 이동
- [ ] 다른 Google 계정으로 로그인 시 401 + `COMMAND_CENTER_ACCESS_DENIED`
- [ ] `/api/admin/*` 무인증 호출 시 403 JSON
- [ ] 공개 페이지 어디에도 “어드민/관리자 센터” 표기와 커맨드 센터 링크가 없음
