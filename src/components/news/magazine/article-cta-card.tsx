import type { MagazineArticle } from "@/lib/news/magazine";
import { magazineCtas, sponsoredDisclosure } from "@/lib/news/magazine";
import {
  resolveArticleCta,
  type ArticleCtaPart,
} from "@/lib/news/article-cta";
import { magazineArticleUrl } from "@/lib/news/magazine-seo";

import { ArticleCtaActions } from "./article-cta-actions";

/**
 * 글별 맞춤 전환 카드 (2026-12-16 · 3단계).
 *
 * - `mid`  : 본문 45% 지점에 한 번. 그 글의 고민을 바로 해결하는 행동 문구.
 * - `end`  : 글 끝에서 한 번. 순서를 실행으로 옮기는 마무리 문구.
 * - 문구는 `src/lib/news/article-cta.ts`에 글마다 따로 쓴다(템플릿 돌려쓰기 없음).
 * - 클릭은 `data-cta="bizaito:{mid|end}:{slug}:{ctaId}"` 로 남아 stats.bizaito.com에서
 *   어떤 글·어떤 문구가 눌렸는지 역추적할 수 있다.
 */
export function ArticleCtaCard({
  article,
  variant,
}: {
  article: MagazineArticle;
  variant: "mid" | "end";
}) {
  const copy = resolveArticleCta(article);
  const part: ArticleCtaPart = variant === "mid" ? copy.mid : copy.end;
  const ctaId =
    part.cta ??
    (variant === "mid" ? article.inlineCta?.cta : undefined) ??
    article.primaryCta;
  const cta = magazineCtas[ctaId];
  const kicker = variant === "mid" ? "여기까지 읽었다면" : "이 글의 마지막 단계";
  const kickerNote = variant === "mid" ? "본문 절반 지점" : "순서를 실행으로";

  const button = (
    <>
      <span>{part.label}</span>
      <span aria-hidden="true">{cta.external ? "↗" : "→"}</span>
    </>
  );
  const buttonClass = "article-cta-button";
  const dataCta = `bizaito:${variant}:${article.slug}:${ctaId}`;

  return (
    <aside
      aria-label={`${kicker} — ${part.hook}`}
      className={`article-cta is-${variant}`}
    >
      <p className="article-cta-kicker">
        <span>{kicker}</span>
        <span aria-hidden="true" className="article-cta-kicker-note">
          {kickerNote}
        </span>
      </p>
      <h2 className="article-cta-hook">{part.hook}</h2>
      <p className="article-cta-body">{part.body}</p>

      {cta.external ? (
        <a
          className={buttonClass}
          data-cta={dataCta}
          href={cta.href}
          rel="noopener noreferrer"
          target="_blank"
        >
          {button}
        </a>
      ) : (
        <a className={buttonClass} data-cta={dataCta} href={cta.href}>
          {button}
        </a>
      )}

      <ArticleCtaActions
        slug={article.slug}
        summary={copy.summary}
        title={article.title}
        url={magazineArticleUrl(article)}
        variant={variant}
      />

      <p className="article-cta-note">
        {cta.description}
        {cta.sponsored ? ` ${sponsoredDisclosure}` : ""}
      </p>
    </aside>
  );
}
