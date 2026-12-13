"use client";

/**
 * 머리말 라이트 / 소프트 다크(대표님 확정 `#1E2433`) 토글.
 *
 * 2026-12-11 대표님 지시
 *  - bizaito.com · seo.bizaito.com 머리말에 같은 토글을 둔다(같은 Header 컴포넌트).
 *  - 처음에는 라이트. 누르면 소프트 다크로 바뀌고, 고른 값은 이 브라우저에 남는다.
 *  - `<html data-theme="dark">` 한 곳만 바꾸므로 모든 화면 색이 CSS 변수로 함께 따라온다.
 *
 * 상태를 React에 두지 않는다. 첫 화면은 레이아웃의 인라인 스크립트가 이미 칠해 두었고,
 * 아이콘은 CSS(`[data-theme="dark"]`)가 바꾼다. 그래서 새로고침 때 깜빡임도,
 * 서버·브라우저 화면 불일치도 생기지 않는다.
 */
const THEME_STORAGE_KEY = "bizaito-theme";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    if (next === "dark") root.dataset.theme = "dark";
    else delete root.dataset.theme;
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // 저장이 막힌 브라우저에서도 이번 화면은 그대로 바뀐다.
    }
  }

  return (
    <button
      aria-label="화면 밝기 전환 (라이트 · 다크)"
      className="theme-toggle-btn"
      onClick={toggle}
      title="화면 밝기 전환 (라이트 · 다크)"
      type="button"
    >
      {/* 라이트일 때는 달(어둡게), 다크일 때는 해(밝게) 보인다. 표시는 CSS가 정한다. */}
      <svg aria-hidden="true" className="theme-icon theme-icon-light size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} viewBox="0 0 24 24">
        <path d="M20.5 14.3A8.5 8.5 0 1 1 9.7 3.5a7 7 0 0 0 10.8 10.8Z" />
      </svg>
      <svg aria-hidden="true" className="theme-icon theme-icon-dark size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.1 5.1l1.4 1.4M17.5 17.5l1.4 1.4M18.9 5.1l-1.4 1.4M6.5 17.5l-1.4 1.4" />
      </svg>
    </button>
  );
}
