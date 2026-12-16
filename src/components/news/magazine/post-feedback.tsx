"use client";

import Script from "next/script";

/**
 * 글 끝 반응 위젯 — 원탭 공감(👍 도움 됐어요 · 🔥 바로 써봤어요) + 비로그인 한 줄 후기 (2026-12-16).
 *
 * 화면·검증·저장은 stats.bizaito.com 의 `/f.js` 와 `/api/feedback` 이 맡는다.
 * 매거진 글에는 자리(div)와 스크립트 한 줄만 둔다 — 기존 CTA·작성자 카드는 건드리지 않는다.
 *
 * 이 앱은 서버 하이드레이션이 있어서 script 를 직접 넣으면 React 가 정리해 버린다(#418).
 * 그래서 next/script(afterInteractive)로 하이드레이션이 끝난 뒤 불러온다.
 */
export function PostFeedback({ slug }: { slug: string }) {
  return (
    <section aria-label="글 반응" className="mt-10">
      <div data-bz-feedback="" data-site="biz" data-slug={slug} data-lang="ko" />
      <Script src="https://stats.bizaito.com/f.js" strategy="afterInteractive" />
    </section>
  );
}
