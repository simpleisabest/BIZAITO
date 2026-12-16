"use client";

import { useState } from "react";

/**
 * '내 조건 1줄 요약' 복사 · 카톡 · 문자 (2026-12-16 · 3단계 CTA).
 *
 * - 기본 문장은 그 글에 맞춰 서버가 넣어 준다. 방문자가 자기 조건으로 고쳐 쓴다.
 * - 복사는 마크다운 기호 없는 순수 텍스트 한 줄(`요약 · 글 주소`)만 넣는다.
 *   (대표님 지시: 복사해서 쓰는 글에는 #·** 같은 기호가 붙지 않게)
 * - 카톡: 공유 시트가 있으면 그대로 띄우고, 없으면 같은 문장을 복사해 준다.
 * - 문자: 문자 앱에 본문이 채워진 채로 열린다.
 */
export function ArticleCtaActions({
  summary,
  url,
  title,
  slug,
  variant,
}: {
  summary: string;
  url: string;
  title: string;
  slug: string;
  variant: "mid" | "end";
}) {
  const [line, setLine] = useState(summary);
  const [status, setStatus] = useState<"" | "copied" | "share" | "failed">("");

  const plain = `${line.trim()} · ${url}`;

  async function writeClipboard(text: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* 아래 예비 경로로 */
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function copy() {
    const ok = await writeClipboard(plain);
    setStatus(ok ? "copied" : "failed");
    window.setTimeout(() => setStatus(""), 2600);
  }

  async function share() {
    const payload = { title: `${title} · BIZAITO`, text: plain };
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        setStatus("");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    const ok = await writeClipboard(plain);
    setStatus(ok ? "share" : "failed");
    window.setTimeout(() => setStatus(""), 3200);
  }

  function sms() {
    window.location.href = `sms:?body=${encodeURIComponent(plain)}`;
  }

  return (
    <div className="article-cta-actions">
      <label className="article-cta-actions-label" htmlFor={`cta-line-${variant}-${slug}`}>
        내 조건 1줄 요약 <span aria-hidden="true">(고쳐 쓰셔도 됩니다)</span>
      </label>
      <input
        className="article-cta-actions-input"
        id={`cta-line-${variant}-${slug}`}
        name="cta-summary"
        onChange={(event) => setLine(event.target.value)}
        spellCheck={false}
        type="text"
        value={line}
      />
      <div className="article-cta-actions-buttons">
        <button
          className="article-cta-actions-btn is-primary"
          data-cta={`bizaito:share:${slug}:copy`}
          onClick={copy}
          type="button"
        >
          요약 복사
        </button>
        <button
          className="article-cta-actions-btn"
          data-cta={`bizaito:share:${slug}:kakao`}
          onClick={share}
          type="button"
        >
          카톡 보내기
        </button>
        <button
          className="article-cta-actions-btn"
          data-cta={`bizaito:share:${slug}:sms`}
          onClick={sms}
          type="button"
        >
          문자 보내기
        </button>
      </div>
      <p aria-live="polite" className="article-cta-actions-status" role="status">
        {status === "copied" && "복사했습니다. 카톡·문자에 붙여넣으세요."}
        {status === "share" && "공유 창을 열 수 없어 문장을 복사했습니다."}
        {status === "failed" && "복사가 막혔습니다. 위 문장을 길게 눌러 직접 복사해 주세요."}
      </p>
    </div>
  );
}
