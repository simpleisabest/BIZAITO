# BIZAITO GLOBAL UI DESIGN SYSTEM

적용 기준: 2026-08-26  
범위: 공통 UI 및 신규 화면

## Control

- Search: 42–44px, `--radius-pill`
- Input/Select: 40–44px, `--radius-control`
- Button: 36–44px, `--radius-button`
- Primary CTA: 최대 46px
- 일반 본문: 14–15px, 보조 문구: 12–13px

## Tokens

반경은 `src/app/globals.css`의 `--radius-*` 토큰을 사용합니다.
버튼은 `Button` 또는 `interactive-button`을 우선 사용하며, 페이지별 임의 radius/height 하드코딩을 추가하지 않습니다.

## Responsive QA

필수 viewport: 360, 375, 390, 393, 412, 430, 768, 1024, 1366, 1440, 1920px.
모바일에서 overflow, clipping, button wrap, logo distortion, excessive whitespace가 없어야 합니다.

## 보호 규칙

Auth, Provider, DB, Referral, Profile 비즈니스 로직은 UI 토큰 변경과 분리합니다.
새 컴포넌트는 기존 Button/Card/Form/Paper Motion을 재사용합니다.
## BIZAITO Notification Mark

- Full Logo: website, Admin, and major brand surfaces.
- Orange A: notification, PWA, and compact digital identity.
- Official Orange: `#FF7A00`.
- Android notification icon: monochrome Orange A silhouette variant; OS tinting may apply.
