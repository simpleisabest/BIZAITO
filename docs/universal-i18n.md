# 30개 언어 공통 엔진 연결 (global-i18n-70)

BIZAITO는 글로벌 서비스라서 `packages/global-i18n-70`(표준 30개 언어 정적 엔진)을 그대로 쓰고,
라우트 규칙만 BIZAITO에 맞춘다. 번역 API 호출은 0원이다.

## 구조

| 파일 | 역할 |
| --- | --- |
| `packages/global-i18n-70/` | 공통 엔진 원본(TS 소스). `package.json`의 `file:` 의존성 + `next.config.ts`의 `transpilePackages`로 연결 |
| `src/lib/i18n/universal.ts` | 엔진 레지스트리(표준 30개 언어·RTL 2개)를 BIZAITO가 참조하는 유일한 통로 |
| `src/lib/i18n/language-targets.ts` | 주소 ↔ 언어 규칙(순수 함수). `scripts/test-universal-i18n.mjs`가 검증 |
| `src/components/layout/global-language-picker.tsx` | 선택기 본체. 헤더 드롭다운·모바일 메뉴·푸터에서 같이 쓴다 |
| `src/app/globals.css` | `@source "../../packages/global-i18n-70/src"` — 엔진이 쓰는 Tailwind 클래스를 생성 |

## 언어를 골랐을 때

- **언어별 페이지가 있는 8개**(`ko` `en` `ja` `zh-CN` `es` `de` `fr` `vi`)는 해당 언어 주소로 이동한다.
  - 홈(`/{locale}`)과 뉴스(`/{locale}/news`, `/{locale}/news/{slug}`)만 번역 페이지가 있다.
  - `/store`처럼 번역 페이지가 없는 화면에서 언어를 바꾸면 그 언어의 **홈**으로 보낸다.
    존재하지 않는 `/{locale}/store`를 만들어 404를 내지 않는다.
- **나머지 22개 언어**는 선택만 기억하고(`localStorage: bizaito.language`) "번역은 준비 중입니다" 안내를 띄운다.
  번역되지 않은 화면을 번역본처럼 보여 주지 않는다.

## 언어를 더 번역하려면

1. `src/lib/i18n/config.ts`의 `supportedLocales`에 언어를 추가한다(엔진 레지스트리에 있는 코드여야 한다).
2. `src/app/[locale]/` 아래에 그 언어의 화면을 만든다. 이때 다른 화면으로 가는 링크가 404를 만들지 않게 확인한다.
3. `pnpm run test:universal-i18n`으로 규칙과 연결을 확인한다.

## 확인 명령

```bash
pnpm run test:universal-i18n   # 30개 언어·RTL·주소 규칙·배선·신뢰 문구
pnpm run check:type && pnpm run check:lint && pnpm run check:build
```
