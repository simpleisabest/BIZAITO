/**
 * 30개 언어 공통 엔진의 언어 레지스트리를 BIZAITO에서 한 곳으로만 가져온다.
 *
 * - 언어 코드·자국명·영어명·방향(RTL)·인기 그룹은 `packages/global-i18n-70/src/locales.ts`가 유일한 원본이다.
 * - 화면 코드는 이 파일을 통해서만 엔진을 참조해, 손으로 만든 목록이 엔진과 어긋나지 않게 한다.
 */
export {
  DEFAULT_LOCALE,
  LOCALE_COUNT,
  LOCALES,
  RTL_LOCALES,
  directionOf,
  getLocale,
  htmlLang,
  isRtl,
  matchLocale,
  normalizeLocale as normalizeEngineLocale,
  searchLocales,
  type Direction,
  type LocaleDefinition,
} from "global-i18n-70/locales";
