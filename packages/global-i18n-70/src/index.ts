/**
 * global-i18n-70 — 70개 언어 공통 i18n 엔진
 *
 * React 선택기는 `global-i18n-70/picker`에서 별도로 가져온다(서버 전용 사용 시 React 불필요).
 */
export * from "./locales";
export * from "./engine";
export * from "./seo";
export { flagFor } from "./flags";
export { baseMessages, catalogs, getMessages, translatedLocales } from "./dictionaries";
