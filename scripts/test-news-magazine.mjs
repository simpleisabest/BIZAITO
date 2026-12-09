import assert from "node:assert/strict";
import test from "node:test";

import {
  allMagazineArticles,
  findMagazineArticle,
  findMagazineCategory,
  listMagazineArticles,
  magazineCategories,
  magazineCtas,
  magazineFamilyExcludedIds,
  relatedMagazineArticles,
  sponsoredDisclosure,
  validateMagazineArticle,
} from "../src/lib/news/magazine.ts";
import {
  magazineArticleSchema,
  magazineBreadcrumbSchema,
  magazineCollectionSchema,
  magazineFaqSchema,
  magazineSitemapEntries,
} from "../src/lib/news/magazine-seo.ts";
import sitemap from "../src/app/sitemap.ts";

const REQUIRED_MIN_ARTICLES = 6;

test("매거진 글은 6편 이상이고 slug가 유일하다", () => {
  assert.ok(allMagazineArticles.length >= REQUIRED_MIN_ARTICLES, `글 ${allMagazineArticles.length}편`);
  const slugs = allMagazineArticles.map((article) => article.slug);
  assert.equal(new Set(slugs).size, slugs.length, "slug 중복");
});

test("모든 글이 최소 요건(섹션 4개·핵심 3개·FAQ 2개·CTA)을 통과한다", () => {
  const errors = allMagazineArticles.flatMap((article) => validateMagazineArticle(article).errors);
  assert.deepEqual(errors, []);
});

test("모든 글에 표와 체크리스트가 있고, 스토어·클라우드템 CTA가 함께 있다", () => {
  for (const article of allMagazineArticles) {
    const blocks = article.sections.flatMap((section) => section.body);
    assert.ok(
      blocks.some((block) => block.type === "table"),
      `${article.slug}: 표 없음`,
    );
    assert.ok(
      blocks.some((block) => block.type === "checklist"),
      `${article.slug}: 체크리스트 없음`,
    );
    const ctaIds = [article.primaryCta, article.secondaryCta, article.inlineCta?.cta].filter(
      (value) => typeof value === "string",
    );
    const hrefs = ctaIds.map((id) => magazineCtas[id].href);
    assert.ok(
      hrefs.some((href) => href.startsWith("/store")),
      `${article.slug}: 스토어 CTA 없음`,
    );
    // 클라우드템 CTA는 전환 퍼널(/cloudtem/trial)로 연결된다. 경로가 바뀌어도
    // '클라우드템 CTA가 있다'는 의도를 검사하도록 접두사로 확인한다.
    assert.ok(
      hrefs.some((href) => href.startsWith("/cloudtem")),
      `${article.slug}: 클라우드템 CTA 없음`,
    );
  }
});

test("CTA 링크는 BIZAITO 내부 경로이고, 클라우드템에는 제휴 고지가 붙는다", () => {
  for (const [id, cta] of Object.entries(magazineCtas)) {
    assert.match(cta.href, /^\/(store|cloudtem)/, `${id}: 내부 경로가 아님`);
    assert.ok(cta.label.length > 0 && cta.description.length > 0, `${id}: 문구 없음`);
  }
  assert.equal(magazineCtas.cloudtem.sponsored, true);
  assert.ok(sponsoredDisclosure.includes("제휴(추천)"), "제휴 고지 문구");
  assert.ok(sponsoredDisclosure.includes("0원") || sponsoredDisclosure.includes("결제가 발생하지"));
});

test("카테고리 필터가 실제로 글을 나눈다", () => {
  for (const category of magazineCategories) {
    const filtered = listMagazineArticles(category.id);
    assert.ok(filtered.length >= 1, `${category.label}: 글이 없음`);
    assert.ok(
      filtered.every((article) => article.category === category.id),
      `${category.label}: 다른 카테고리 글이 섞임`,
    );
    assert.ok(filtered.length < allMagazineArticles.length || magazineCategories.length === 1);
  }
  assert.equal(listMagazineArticles(null).length, allMagazineArticles.length);
});

test("Article JSON-LD는 화면의 제목·부제와 같다", () => {
  for (const article of allMagazineArticles) {
    const schema = magazineArticleSchema(article);
    assert.equal(schema["@type"], "Article");
    assert.equal(schema.headline, article.title);
    assert.equal(schema.description, article.subtitle);
    assert.equal(schema.datePublished, article.publishedAt);
    assert.equal(schema.dateModified, article.updatedAt);
    assert.equal(schema.articleSection, findMagazineCategory(article.category).label);
    assert.equal(schema.url, `https://bizaito.com/news/${article.slug}`);
  }
});

test("BreadcrumbList는 화면의 홈 > 매거진 > 카테고리 > 글 순서와 같다", () => {
  for (const article of allMagazineArticles) {
    const schema = magazineBreadcrumbSchema(article);
    assert.equal(schema["@type"], "BreadcrumbList");
    const names = schema.itemListElement.map((item) => item.name);
    assert.deepEqual(names, ["홈", "매거진", findMagazineCategory(article.category).label, article.title]);
    const positions = schema.itemListElement.map((item) => item.position);
    assert.deepEqual(positions, [1, 2, 3, 4]);
  }
});

test("FAQPage는 화면에 보이는 질문·답변과 글자까지 같다", () => {
  for (const article of allMagazineArticles) {
    const schema = magazineFaqSchema(article);
    assert.equal(schema["@type"], "FAQPage");
    assert.equal(schema.mainEntity.length, article.faq.length);
    schema.mainEntity.forEach((entry, index) => {
      assert.equal(entry.name, article.faq[index].question);
      assert.equal(entry.acceptedAnswer.text, article.faq[index].answer);
    });
  }
});

test("목록 CollectionPage ItemList는 지금 보이는 글과 순서가 같다", () => {
  const filtered = listMagazineArticles("funnel");
  const schema = magazineCollectionSchema(filtered, {
    categoryLabel: "마케팅 퍼널",
    url: "https://bizaito.com/news?category=funnel",
  });
  assert.equal(schema["@type"], "CollectionPage");
  assert.equal(schema.mainEntity.numberOfItems, filtered.length);
  assert.deepEqual(
    schema.mainEntity.itemListElement.map((item) => item.name),
    filtered.map((article) => article.title),
  );
});

test("sitemap.xml에 모든 /news/[slug]가 들어간다", async () => {
  const siteUrl = "https://bizaito.com";
  const entries = await sitemap();
  const urls = entries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length, "사이트맵 URL 중복");
  assert.ok(urls.includes(`${siteUrl}/news`), "/news 없음");
  for (const article of allMagazineArticles) {
    assert.ok(urls.includes(`${siteUrl}/news/${article.slug}`), `${article.slug} 없음`);
  }
  const fromHelper = magazineSitemapEntries(siteUrl);
  assert.equal(fromHelper.length, allMagazineArticles.length);
  for (const entry of fromHelper) {
    assert.ok(entry.lastModified.length >= 10, "lastModified 없음");
    assert.equal(entry.priority, 0.75);
  }
});

test("관련 글은 자기 자신을 포함하지 않고 최대 3편이다", () => {
  for (const article of allMagazineArticles) {
    const related = relatedMagazineArticles(article, 3);
    assert.ok(related.length <= 3);
    assert.ok(related.every((item) => item.slug !== article.slug));
    assert.ok(related.every((item) => findMagazineArticle(item.slug) !== undefined));
  }
});

test("매거진 글 하단 추천 카드에는 오마이렌탈을 넣지 않는다", () => {
  assert.ok(
    magazineFamilyExcludedIds.includes("ohmyrental"),
    "매거진 추천 카드 제외 목록에 오마이렌탈이 있어야 한다",
  );
  for (const article of allMagazineArticles) {
    for (const id of article.familySiteIds ?? []) {
      assert.ok(
        !magazineFamilyExcludedIds.includes(id),
        `${article.slug}: 추천 카드에 제외 대상 ${id}`,
      );
    }
  }
});

test("본문 이미지 블록은 public/news에 실제 파일이 있다", async () => {
  const { existsSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const publicDir = fileURLToPath(new URL("../public", import.meta.url));
  for (const article of allMagazineArticles) {
    const images = article.sections
      .flatMap((section) => section.body)
      .filter((block) => block.type === "image");
    for (const block of images) {
      assert.ok(existsSync(`${publicDir}${block.src}`), `${article.slug}: 본문 이미지 파일 없음 ${block.src}`);
      if (block.link) {
        assert.ok(
          existsSync(`${publicDir}${block.link.logoSrc}`),
          `${article.slug}: 카드 로고 파일 없음 ${block.link.logoSrc}`,
        );
      }
    }
  }
});

test("법적 리스크 문구 — 수익·순위 보장 표현이 없다", () => {
  const banned = ["수익 보장", "원금 보장", "무조건 1위", "확정 수익", "100% 보장"];
  // '쓰지 않는 문장 목록'은 금지 표현을 예시로 보여 주는 섹션이라 검사에서 뺀다.
  const exampleSectionBySlug = { "legal-risk-zero-checklist": "no-these-words" };
  for (const article of allMagazineArticles) {
    const excludedId = exampleSectionBySlug[article.slug];
    const text = [
      article.title,
      article.subtitle,
      article.excerpt,
      ...article.keyPoints,
      ...article.sections
        .filter((section) => section.id !== excludedId)
        .flatMap((section) => [
          section.heading,
          ...section.body.flatMap((block) => {
            if (block.type === "paragraph") return [block.text];
            if (block.type === "list" || block.type === "checklist") return [...block.items];
            if (block.type === "table") return block.rows.flat();
            return [block.title, block.text];
          }),
        ]),
      ...article.faq.flatMap((item) => [item.question, item.answer]),
    ].join(" ");
    for (const phrase of banned) {
      assert.ok(!text.includes(phrase), `${article.slug}: 금지 표현 "${phrase}"`);
    }
  }

  const exampleSection = findMagazineArticle("legal-risk-zero-checklist").sections.find(
    (section) => section.id === "no-these-words",
  );
  const examples = exampleSection.body.flatMap((block) => (block.type === "table" ? block.rows.flat() : []));
  assert.ok(examples.includes("무조건 1위"), "금지 표현 예시가 화면에 보여야 한다");
});
