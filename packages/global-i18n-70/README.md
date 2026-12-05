# global-i18n-70

글로벌 서비스용 **70개 언어 공통 i18n 엔진**입니다.
정적 사전 + 영어 안전 폴백 + hreflang/canonical 자동 생성 + 검색형 언어 선택기를 한 패키지로 묶었습니다.
**런타임 번역 API 호출은 0원**이고, 외부 번역 서비스·유료 라이브러리에 의존하지 않습니다.

- 스택: TypeScript · React 18+ (선택) · Tailwind CSS · Next.js App Router 예시
- 크기: 런타임 의존성 없음(React는 peer, 선택). JSON 사전은 빌드 타임에 번들됨
- 검증: `tsc --noEmit` 통과 · 단위 테스트 60개 통과 · 사전 감사 100%

---

## 1. 왜 이 패키지인가

FIX-WORLD의 `More languages`(검색형 전체 언어 창) 패턴을 70개 언어로 확장해, 대표님이 운영하는 **글로벌 서비스에만** 같은 방식으로 붙일 수 있게 만든 공통 엔진입니다. 국내 전용 사이트는 건드리지 않습니다.

| 대표님 원칙 | 이 패키지에서의 구현 |
| --- | --- |
| **Simple is the best** | 파일 4개(`locales`·`engine`·`seo`·`picker`) + 사전 폴더. 상태 관리·미들웨어·코드 생성 없음. API는 `t()` 하나로 시작 |
| **법적 리스크 제로** | 번역 API·스크래핑·라이선스 데이터 없음. 언어명은 사실 정보. 기계번역을 몰래 섞지 않고, 미번역은 **영어 원문 그대로** 폴백 |
| **코스트 제로** | 빌드 타임 JSON만 사용. 런타임 과금·쿼터·API 키·서버 함수 없음. 정적 호스팅 그대로 동작 |

### 미리보기

같은 컴포넌트를 Next.js 16.4 실제 빌드(데스크톱)와 동일 컴포넌트 SSR 렌더(모바일)로 촬영했습니다.

| 데스크톱 (LTR) | 데스크톱 (RTL, ar) | 모바일 |
| --- | --- | --- |
| ![desktop en](docs/picker-desktop-en.png) | ![desktop ar](docs/picker-desktop-ar.png) | ![mobile](docs/picker-mobile-en.png) |

추가로 지켜지는 것:

- 지원하지 않는 로케일이 hreflang에 섞이면 **조용히 넘기지 않고 즉시 실패**합니다(잘못된 SEO 신호 방지).
- 로케일 사전에 키가 없거나 빈 문자열이면 영어로 폴백하고, 그 사실을 `onMissing`으로 보고합니다.
- 70개 언어의 `dir`·`hreflang`·지역·인기 그룹이 한 곳(`src/locales.ts`)에만 있습니다.

---

## 2. 구성

```text
packages/global-i18n-70/
├── src/
│   ├── locales.ts                 # 70개 언어 마스터 레지스트리 + 정규화·검색·Accept-Language
│   ├── engine.ts                  # 정적 사전, 영어 폴백, 누락 키 검출기
│   ├── seo.ts                     # hreflang 70개 + x-default + canonical 생성기
│   ├── UniversalLanguagePicker.tsx# 검색형 언어 선택 모달 (Tailwind, RTL)
│   ├── dictionaries/
│   │   ├── en.json                # 기준 사전 (모든 키의 원본)
│   │   ├── ko.json ja.json zh-CN.json zh-TW.json
│   │   ├── es.json pt.json fr.json de.json it.json ru.json ar.json
│   │   └── index.ts               # 정적 사전 등록소
│   └── index.ts
├── tests/                         # 60개 단위 테스트
├── scripts/audit.ts               # 번역률·누락 키 감사 CLI
├── docs/                          # 선택기 스크린샷 (LTR/RTL/모바일)
├── README.md
└── package.json
```

---

## 3. 70개 언어 기준

Google Play Console이 상점 번역에 지원하는 목록은 **86개 로케일**이고, 이를 언어 단위로 묶으면 정확히 **70개 언어**입니다.
이 패키지는 그 70개를 기준으로 하되, 실제 UI·SEO가 갈리는 중국어를 간체(`zh-CN`)·번체(`zh-TW`) 두 로케일로 나누고, 웹 서비스 수요가 없는 로만슈어(`rm`)를 제외해 다시 70개로 맞췄습니다.

- `en-US`·`en-GB`·`en-IN` 같은 지역 변형은 `en` 하나로, `es-ES`·`es-419`는 `es`, `pt-BR`·`pt-PT`는 `pt`, `fr-FR`·`fr-CA`는 `fr`로 통합
- 중국어는 UI·SEO가 실제로 갈리는 **간체(`zh-CN`)·번체(`zh-TW`)** 두 로케일로 분리
- Google Play에만 있고 Google 검색 UI·번역·웹 수요가 없는 로만슈어(`rm`)는 제외
- `iw`(히브리어)·`in`(인도네시아어)·`nb`(노르웨이어)·`tl`(타갈로그어) 같은 옛/별칭 코드는 자동 정규화
- 문서 방향은 **RTL 4개**(`ar`, `fa`, `he`, `ur`)를 정확히 표시

| # | 코드 | 자국명 | 영어명 | 방향 | 지역 | 인기 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `en` | English | English | LTR | Global | 1 |
| 2 | `zh-CN` | 简体中文 | Chinese (Simplified) | LTR | Asia-Pacific | 1 |
| 3 | `es` | Español | Spanish | LTR | Global | 1 |
| 4 | `hi` | हिन्दी | Hindi | LTR | Asia-Pacific | 1 |
| 5 | `ar` | العربية | Arabic | **RTL** | Middle East | 1 |
| 6 | `pt` | Português | Portuguese | LTR | Global | 1 |
| 7 | `ru` | Русский | Russian | LTR | Europe | 1 |
| 8 | `ja` | 日本語 | Japanese | LTR | Asia-Pacific | 1 |
| 9 | `de` | Deutsch | German | LTR | Europe | 1 |
| 10 | `fr` | Français | French | LTR | Europe | 1 |
| 11 | `ko` | 한국어 | Korean | LTR | Asia-Pacific | 1 |
| 12 | `id` | Bahasa Indonesia | Indonesian | LTR | Asia-Pacific | 1 |
| 13 | `it` | Italiano | Italian | LTR | Europe | 1 |
| 14 | `tr` | Türkçe | Turkish | LTR | Europe | 1 |
| 15 | `vi` | Tiếng Việt | Vietnamese | LTR | Asia-Pacific | 1 |
| 16 | `zh-TW` | 繁體中文 | Chinese (Traditional) | LTR | Asia-Pacific | 2 |
| 17 | `th` | ไทย | Thai | LTR | Asia-Pacific | 2 |
| 18 | `nl` | Nederlands | Dutch | LTR | Europe | 2 |
| 19 | `pl` | Polski | Polish | LTR | Europe | 2 |
| 20 | `uk` | Українська | Ukrainian | LTR | Europe | 2 |
| 21 | `fa` | فارسی | Persian | **RTL** | Middle East | 2 |
| 22 | `he` | עברית | Hebrew | **RTL** | Middle East | 2 |
| 23 | `ms` | Bahasa Melayu | Malay | LTR | Asia-Pacific | 2 |
| 24 | `fil` | Filipino | Filipino | LTR | Asia-Pacific | 2 |
| 25 | `bn` | বাংলা | Bangla | LTR | Asia-Pacific | 2 |
| 26 | `sw` | Kiswahili | Swahili | LTR | Africa | 2 |
| 27 | `ur` | اردو | Urdu | **RTL** | Asia-Pacific | 2 |
| 28 | `af` | Afrikaans | Afrikaans | LTR | Africa | 3 |
| 29 | `sq` | Shqip | Albanian | LTR | Europe | 3 |
| 30 | `am` | አማርኛ | Amharic | LTR | Africa | 3 |
| 31 | `hy` | Հայերեն | Armenian | LTR | Europe | 3 |
| 32 | `az` | Azərbaycan dili | Azerbaijani | LTR | Asia-Pacific | 3 |
| 33 | `eu` | Euskara | Basque | LTR | Europe | 3 |
| 34 | `be` | Беларуская | Belarusian | LTR | Europe | 3 |
| 35 | `bg` | Български | Bulgarian | LTR | Europe | 3 |
| 36 | `my` | မြန်မာ | Burmese | LTR | Asia-Pacific | 3 |
| 37 | `ca` | Català | Catalan | LTR | Europe | 3 |
| 38 | `hr` | Hrvatski | Croatian | LTR | Europe | 3 |
| 39 | `cs` | Čeština | Czech | LTR | Europe | 3 |
| 40 | `da` | Dansk | Danish | LTR | Europe | 3 |
| 41 | `et` | Eesti | Estonian | LTR | Europe | 3 |
| 42 | `fi` | Suomi | Finnish | LTR | Europe | 3 |
| 43 | `gl` | Galego | Galician | LTR | Europe | 3 |
| 44 | `ka` | ქართული | Georgian | LTR | Europe | 3 |
| 45 | `el` | Ελληνικά | Greek | LTR | Europe | 3 |
| 46 | `gu` | ગુજરાતી | Gujarati | LTR | Asia-Pacific | 3 |
| 47 | `hu` | Magyar | Hungarian | LTR | Europe | 3 |
| 48 | `is` | Íslenska | Icelandic | LTR | Europe | 3 |
| 49 | `kn` | ಕನ್ನಡ | Kannada | LTR | Asia-Pacific | 3 |
| 50 | `kk` | Қазақ тілі | Kazakh | LTR | Asia-Pacific | 3 |
| 51 | `km` | ខ្មែរ | Khmer | LTR | Asia-Pacific | 3 |
| 52 | `ky` | Кыргызча | Kyrgyz | LTR | Asia-Pacific | 3 |
| 53 | `lo` | ລາວ | Lao | LTR | Asia-Pacific | 3 |
| 54 | `lv` | Latviešu | Latvian | LTR | Europe | 3 |
| 55 | `lt` | Lietuvių | Lithuanian | LTR | Europe | 3 |
| 56 | `mk` | Македонски | Macedonian | LTR | Europe | 3 |
| 57 | `ml` | മലയാളം | Malayalam | LTR | Asia-Pacific | 3 |
| 58 | `mr` | मराठी | Marathi | LTR | Asia-Pacific | 3 |
| 59 | `mn` | Монгол | Mongolian | LTR | Asia-Pacific | 3 |
| 60 | `ne` | नेपाली | Nepali | LTR | Asia-Pacific | 3 |
| 61 | `no` | Norsk | Norwegian | LTR | Europe | 3 |
| 62 | `pa` | ਪੰਜਾਬੀ | Punjabi | LTR | Asia-Pacific | 3 |
| 63 | `ro` | Română | Romanian | LTR | Europe | 3 |
| 64 | `sr` | Српски | Serbian | LTR | Europe | 3 |
| 65 | `si` | සිංහල | Sinhala | LTR | Asia-Pacific | 3 |
| 66 | `sk` | Slovenčina | Slovak | LTR | Europe | 3 |
| 67 | `sl` | Slovenščina | Slovenian | LTR | Europe | 3 |
| 68 | `sv` | Svenska | Swedish | LTR | Europe | 3 |
| 69 | `ta` | தமிழ் | Tamil | LTR | Asia-Pacific | 3 |
| 70 | `te` | తెలుగు | Telugu | LTR | Asia-Pacific | 3 |

`tier` 1은 글로벌 핵심 15개, 2는 주요 시장 12개, 3은 롱테일 43개입니다. 언어 선택기의 "인기 언어" 섹션이 tier 1을 씁니다.

---

## 4. 적용 대상 / 제외 대상

**글로벌 서비스만** 적용합니다. 국내 전용 사이트는 이 패키지를 넣지 않습니다.

| 구분 | 서비스 | 도메인 | 적용 범위 | 비고 |
| --- | --- | --- | --- | --- |
| ✅ 적용 | FIX-WORLD | fixworld.app | 전체 | 첫 적용 대상. 기존 15개 언어 + `More languages`를 70개 선택기로 교체 |
| ✅ 적용 | INDEX_WORLD | indexworld.app | 콘텐츠·가이드 | 공공데이터 가이드는 영어 수요가 큼 |
| ✅ 적용 | NEOS-TOOLS | neostools.com | 도구 UI 전체 | 계산기·변환기 UI 문자열부터 |
| ✅ 적용 | BACKLINK-SIGNAL | backlinksignal.com | 랜딩·가격·가이드 | 로그인 후 대시보드는 한국어 우선(단계 적용) |
| ✅ 적용 | BIZAITO `/store` | bizaito.com/store | **`/store`만** | 구글 플레이스토어형 마켓. 상담·1:1 신청 페이지는 한국어 유지 |
| ✅ 적용 | SOUND-TALK-TALK | (도메인 미정) | 공개 웹앱 | 실험 저장소. 공개 시점에 적용 |
| ✅ 적용 | 애드센스 1호기 SOLOPAYCALC | solopaycalc.com | 전체 | 계산기 UI·설명 |
| ✅ 적용 | 애드센스 2호기 AIMODELFEE | aimodelfee.com | 전체 | AI 가격 비교 — 해외 유입 비중 높음 |
| ✅ 적용 | 애드센스 3호기 RATEPAYCALC | ratepaycalc.com | 전체 | 환율·수수료 계산기 |
| ⛔ 제외 | 지원금365 | — | — | 한국 정부지원금·공고 전용. 원문이 한국어 행정문 |
| ⛔ 제외 | primecodinglab.com | — | — | 한국 오프라인 강의·수강 접수 전용 |
| ⛔ 제외 | KKOTBARO | — | — | 국내 꽃 주문·배송 전용 |

적용 원칙:

1. **사이트 전체가 아니라 글로벌 수요가 있는 화면부터** 붙입니다. 로그인 후 관리 화면은 한국어로 남겨도 됩니다.
2. 상담·계약·개인정보 수집 화면은 번역을 서두르지 않습니다. 법적 고지(이용약관·개인정보 처리방침)는 **영어 원문을 기준본**으로 두고, 번역본에는 "영문본이 우선" 문구를 넣습니다.
3. 도메인마다 `baseUrl`과 라우트 규칙만 다르고, 엔진·사전·선택기는 같은 것을 씁니다.

---

## 5. 5분 연동 가이드 (Next.js App Router)

### 1단계 — 패키지 넣기 (1분)

```bash
cp -r /workspace/packages/global-i18n-70 ./packages/
npm pkg set dependencies.global-i18n-70="file:packages/global-i18n-70"
npm install
```

`next.config.ts`에 TS 소스 패키지 컴파일을 허용합니다.

```ts
const nextConfig: NextConfig = {
  transpilePackages: ["global-i18n-70"],
};
```

Tailwind CSS v4는 `node_modules`를 자동 스캔하지 않으므로, 선택기의 클래스가 생성되도록 `globals.css`에 한 줄을 추가합니다.

```css
@import "tailwindcss";
@source "../../node_modules/global-i18n-70/src";
```

> Tailwind v3라면 `tailwind.config.ts`의 `content`에 `"./node_modules/global-i18n-70/src/**/*.{ts,tsx}"`를 추가하세요.
> FIX-WORLD처럼 유틸리티 클래스 대신 자체 CSS를 쓰는 사이트는 클래스 이름만 맞춰 주면 됩니다(선택기 마크업은 시맨틱 HTML).

### 2단계 — 로케일 해석 + 사전 (1분)

`src/lib/i18n.ts`

```ts
import {
  baseMessages,
  catalogs,
  createI18n,
  DEFAULT_LOCALE,
  getLocale,
  normalizeLocale,
} from "global-i18n-70";

export function resolveLocale(value: string): string {
  return normalizeLocale(value) ?? DEFAULT_LOCALE;
}

export function i18nFor(locale: string) {
  const code = resolveLocale(locale);
  return createI18n({
    locale: code,
    messages: catalogs[code] ?? {},
    fallbackMessages: baseMessages,
    // 개발 중 번역 누락을 바로 보고 싶으면:
    // onMissing: (event) => console.warn("[i18n]", event),
  });
}

/** 번역이 준비된 언어만 선택기에 노출하고 싶을 때 */
export function enabledLocales() {
  return Object.keys(catalogs).filter((code) => getLocale(code));
}
```

### 3단계 — `[locale]` 라우트 + `<html lang dir>` (1분)

`src/app/[locale]/layout.tsx` — 이 파일이 루트 레이아웃이 됩니다(`app/layout.tsx`는 두지 않음).

```tsx
import { notFound } from "next/navigation";
import { LOCALES, htmlLang, normalizeLocale } from "global-i18n-70";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map(({ code }) => ({ locale: code }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const code = normalizeLocale(locale);
  if (!code) notFound();

  const { lang, dir } = htmlLang(code);
  return (
    <html lang={lang} dir={dir}>
      <body>{children}</body>
    </html>
  );
}
```

루트(`/`)는 자동 감지 대신 **`/en`으로 301**을 권장합니다(검색 엔진에 중복 URL을 만들지 않음).

```ts
// next.config.ts
async redirects() {
  return [{ source: "/", destination: "/en", permanent: true }];
}
```

> `output: "export"`로 정적 내보내기를 하는 사이트는 `redirects()`가 동작하지 않습니다. 이 경우 호스팅(Vercel `vercel.json`·Cloudflare `_redirects`)의 리디렉트 규칙을 쓰세요. 루트 `app/layout.tsx`를 따로 만들면 `[locale]` 레이아웃의 `<html>`과 충돌하므로 권장하지 않습니다.

### 4단계 — 페이지 메타데이터 (1분)

```tsx
// src/app/[locale]/tools/page.tsx
import type { Metadata } from "next";
import { buildAlternates } from "global-i18n-70";

const SITE = "https://fixworld.app";

export const metadata: Metadata = {
  alternates: buildAlternates({ baseUrl: SITE, pathname: "/tools" }),
  // 결과: canonical https://fixworld.app/en/tools
  //       languages: 70개 hreflang + x-default (총 71개)
};

export default function ToolsPage() {
  return <main>{/* ... */}</main>;
}
```

사이트맵에도 같은 대체 URL을 넣습니다.

```ts
// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { LOCALES, buildAlternates, localizedUrl } from "global-i18n-70";

const SITE = "https://fixworld.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/tools", "/pricing"].flatMap((pathname) => {
    const { languages } = buildAlternates({ baseUrl: SITE, pathname });
    return LOCALES.map(({ code }) => ({
      url: localizedUrl({ baseUrl: SITE, pathname, locale: code }),
      alternates: { languages },
    }));
  });
}
```

### 5단계 — 화면에서 번역 사용 (30초)

```tsx
import { i18nFor } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = i18nFor(locale);

  return (
    <main>
      <h1>{t.t("nav.tools")}</h1>
      <p>{t.t("footer.copyright", { year: 2026, site: "FIX WORLD" })}</p>
    </main>
  );
}
```

### 6단계 — 헤더에 언어 선택기 (30초)

```tsx
"use client";

import { UniversalLanguagePicker } from "global-i18n-70/picker";
import { usePathname } from "next/navigation";

export function LanguageMenu({ locale }: { locale: string }) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/[^/]+/, ""); // 현재 로케일 접두사 제거

  return (
    <UniversalLanguagePicker
      currentLocale={locale}
      hrefFor={(code) => `/${code}${rest}`}
      labels={{ title: "언어를 선택하세요" }} // 각 사이트 사전 값으로 교체
    />
  );
}
```

`hrefFor`를 주면 각 언어가 실제 `<a href>`가 되어 크롤러가 따라갈 수 있습니다. `onSelect`만 주면 버튼으로 동작합니다(클라이언트 라우팅용).

끝입니다. 번역이 없는 언어는 자동으로 영어로 표시되고, 선택기는 70개 전체를 보여 줍니다.
번역 품질이 확보되기 전에는 선택기 `locales` prop에 번역된 언어만 넘겨도 됩니다.

```tsx
import { LOCALES, translatedLocales } from "global-i18n-70";
<UniversalLanguagePicker locales={LOCALES.filter((l) => translatedLocales.includes(l.code))} ... />
```

---

## 6. API

### `global-i18n-70/locales`

| 함수 | 설명 |
| --- | --- |
| `LOCALES` | 70개 언어 정의(불변). `code`, `nativeName`, `englishName`, `dir`, `hreflang`, `region`, `tier` |
| `LOCALE_COUNT` | `70` (테스트가 레지스트리 길이와 함께 검증) |
| `RTL_LOCALES` | `["ar","fa","he","ur"]` |
| `getLocale(code)` | 별칭·지역 변형을 정규화해 정의 반환 |
| `normalizeLocale(value)` | `en-US → en`, `zh-Hant → zh-TW`, `nb → no`, `xx → null` |
| `matchLocale(acceptLanguage)` | 브라우저 언어/헤더에서 첫 지원 로케일 |
| `parseAcceptLanguage(header)` | q 값 정렬 파서(길이 제한 4KB) |
| `searchLocales(query, locales?)` | 자국명·영어명·코드 검색(발음기호 무시, 관련도 정렬) |
| `htmlLang(code)` | `{ lang, dir }` — `<html>`에 그대로 |
| `isRtl(code)` / `directionOf(code)` / `localesByTier` / `localesByRegion` | 보조 |

### `global-i18n-70/engine`

```ts
const t = createI18n({
  locale: "ko",
  messages: { nav: { tools: "도구" } },   // 중첩/평면 모두 가능
  fallbackMessages: baseMessages,          // 보통 패키지 기준 사전
  fallbackLocale: "en",
  onMissing: (event) => {},                // { key, locale, fallbackLocale, reason: "missing" | "empty" }
  strict: false,                           // true면 폴백/누락 즉시 throw (개발·CI)
});

t.t("nav.tools");                   // "도구"
t.t("nav.blog");                    // "Blog" (영어 폴백)
t.t("greeting", { name: "광호" });  // "{name}" 치환
t.coverage();                       // 0~1
t.missingKeys();                    // 폴백 대비 누락 + 실행 중 누락
```

| 함수 | 설명 |
| --- | --- |
| `flattenMessages(input)` | 중첩 사전 → `nav.tools` 평면 키 |
| `findMissingKeys(base, target)` | 기준 대비 누락/빈 키 |
| `findExtraKeys(base, target)` | 오타·구 키 감지 |
| `auditCatalogs(base, catalogs)` | 로케일별 `{ translated, total, coverage, missing, extra, empty }` |
| `assertComplete(audits, opts)` | CI 게이트. `minCoverage`, `forbidExtra`, `ignore` |
| `TranslationGapError` | 위 함수들이 던지는 오류 |

### `global-i18n-70/seo`

```ts
const { canonical, languages } = buildAlternates({
  baseUrl: "https://fixworld.app",
  pathname: "/tools",              // 기본 "/"
  locales: LOCALES.map((l) => l.code), // 기본 70개 전체
  defaultLocale: "en",             // canonical 기준
  localizedPath: (locale, path) => `/${locale}${path}`, // 기본값
  trailingSlash: false,
  hreflangMap: { "zh-CN": "zh-Hans" }, // 선택: hreflang만 스크립트 코드로
  xDefaultPath: "/",               // 선택: x-default 경로 재정의
});
// canonical: "https://fixworld.app/en/tools"
// languages: { en: "...", ..., "x-default": "https://fixworld.app/en/tools" } // 71개
```

- `buildHreflangLinks(options)` — Next 밖에서 `<link rel="alternate">`를 직접 렌더할 때
- `localizedUrl(options)` — 한 로케일의 절대 URL(사이트맵용)
- 잘못된 `baseUrl`, 지원 밖 로케일, 중복 hreflang은 **throw**합니다.

### `global-i18n-70/picker`

| prop | 기본값 | 설명 |
| --- | --- | --- |
| `locales` | 70개 전체 | 노출할 언어 목록 |
| `currentLocale` | `"en"` | 체크 표시·방향·추천 제외 기준 |
| `hrefFor` | — | 주면 각 행이 `<a href>` |
| `onSelect` | — | 주면 각 행이 버튼(클라이언트 라우팅) |
| `labels` | 영어 | `title`, `search`, `popular`, `all`, `empty`, `suggested`, `current`, `close`, `trigger` |
| `trigger` / `triggerLabel` | 지구본+라벨 | 트리거 버튼 내용/접근성 라벨 |
| `suggestedLocale` | 자동 감지 | `undefined`: 열 때 `navigator.languages` 감지, `null`: 표시 안 함 |
| `persistKey` | `"global-i18n-70.locale"` | localStorage 저장 키. `null`이면 저장 안 함 |

선택기는 `<dialog>` + `showModal()`을 쓰므로 포커스 트랩, `ESC` 닫기, 배경 클릭 닫기가 브라우저 기본 동작으로 처리됩니다. 검색은 자국명·영어명·코드를 대상으로 하며, 행마다 `<bdi lang dir>`을 적용해 RTL 언어명이 LTR 문맥에서 깨지지 않습니다.

---

## 7. 사전 추가 · 검증

1. `src/dictionaries/ja.json`처럼 파일을 만들고 `src/dictionaries/index.ts`의 `catalogs`에 한 줄 등록합니다.
2. 키 집합은 `en.json`과 **정확히 같아야** 합니다(추가 키도 오타로 간주).
3. `npm run audit`으로 번역률과 누락 키를 확인합니다.

```bash
npm run audit
# 레지스트리 : 70개 언어 (RTL 4개)
# 기준 키    : 24개
# 번역 사전  : 12개
# 영어 폴백 대상: 58개 언어
# ✓ 번역이 있는 모든 사전이 기준 키와 100% 일치합니다.
```

사이트 CI에는 이런 테스트 한 개를 넣으면 번역 공백이 배포되지 않습니다.

```ts
import { auditCatalogs, assertComplete, baseMessages, catalogs } from "global-i18n-70";

it("번역 누락 없음", () => {
  assertComplete(auditCatalogs(baseMessages, catalogs), { minCoverage: 1, forbidExtra: true });
});
```

> 번역은 사람이 검토한 값만 넣습니다. 기계번역을 그대로 붙이면 "법적 리스크 제로" 원칙과 어긋납니다. 특히 이용약관·개인정보·환불·의료/금융 고지는 번역 후 원문 우선 문구를 둡니다.

---

## 8. 설계 노트

- **왜 서버 API가 아닌가**: 70개 언어를 실시간 번역하면 호출량·지연·요금·장애 지점이 생깁니다. 화면 문자열은 빌드 타임에 고정하고, 새 언어는 배포로 추가합니다.
- **왜 영어 폴백인가**: 빈 화면·키 노출보다 원문이 낫고, 어떤 언어가 아직 번역되지 않았는지 사용자에게 거짓말하지 않습니다. `coverage()`와 `onMissing`으로 관리합니다.
- **hreflang**: 70개 언어 + `x-default`(기본 로케일). canonical은 항상 기본 로케일 URL입니다. 언어 자동 리다이렉트는 하지 않습니다(검색 엔진·사용자 선택 우선).
- **중국어**: `zh-CN`/`zh-TW` 두 로케일. 필요하면 `hreflangMap`으로 `zh-Hans`/`zh-Hant`를 쓸 수 있습니다.
- **RTL**: `dir`은 레지스트리에서 오고, 선택기·문서 모두 `dir`을 전파합니다. Tailwind는 논리 속성(`ms-*`, `ps-*`, `text-start`)을 사용해 미러링됩니다.
- **의존성**: React는 peer(선택)입니다. 서버에서 메타데이터·사전만 쓸 때 React 설치가 필요 없습니다.

---

## 9. 검증 결과

| 항목 | 결과 |
| --- | --- |
| `npm run typecheck` (`tsc --noEmit`, strict + noUncheckedIndexedAccess) | 통과 |
| `npm test` (Vitest) | **60개 통과 / 6개 파일** |
| `npm run audit` | 번역 사전 12개 100% 일치, 영어 폴백 58개 확인 |
| **Next.js 16.4.0 실제 통합 빌드** | 70개 로케일 정적 페이지 생성, `hreflang` 71개(x-default 포함) 출력, Tailwind 클래스 생성 확인 |

테스트가 고정하는 것:

- 레지스트리 정확히 70개, 코드·hreflang·영어명 중복 없음, BCP-47 정규형
- RTL은 `ar`, `fa`, `he`, `ur` 정확히 4개
- 지역·인기 그룹 합이 70
- `en-US→en`, `zh-Hant→zh-TW`, `nb→no`, `tl→fil` 등 정규화
- Accept-Language q 정렬, 지원 밖 언어 건너뛰기
- 폴백 값·`onMissing` 사유(`missing`/`empty`)·strict 동작
- hreflang 71개(70+x-default), canonical, 쿼리/해시/후행 슬래시, 커스텀 경로
- 잘못된 baseUrl·중복 로케일·중복 hreflang 거부
- 사전 12개가 기준 키와 100% 일치, `{year}`·`{site}` 자리표시자 보존
- 선택기 SSR 마크업 70행, RTL `dir`, `aria-current`, 링크/버튼 모드

```bash
cd packages/global-i18n-70
npm run check     # typecheck + test + audit
```

---

## 10. 데이터·라이선스

- 언어 코드·자국명·영어명은 공개 표준(BCP-47, ISO 639, Google Play 지원 언어 목록)에 기반한 사실 정보입니다.
- 외부 번역 메모리·사전·폰트를 포함하지 않습니다.
- 코드 라이선스: MIT.
- 사전 번역문은 이 패키지에서 직접 작성한 것이며, 사이트별 브랜드 용어는 각 사이트에서 덮어쓰는 것을 권장합니다.
