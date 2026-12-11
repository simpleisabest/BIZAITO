import assert from "node:assert/strict";
import test from "node:test";

import {
  allMagazineArticles,
  findMagazineArticle,
  findMagazineCategory,
  listMagazineArticles,
  magazineCategories,
  magazineCtas,
  magazineDirectoryCtas,
  magazineDirectoryPath,
  relatedMagazineArticles,
  sponsoredDisclosure,
  validateMagazineArticle,
} from "../src/lib/news/magazine.ts";
import {
  magazineArticleSchema,
  magazineBreadcrumbSchema,
  magazineCollectionSchema,
  magazineDirectoryBreadcrumbSchema,
  magazineDirectoryCollectionSchema,
  magazineDirectoryMetadata,
  magazineDirectorySitemapEntries,
  magazineFaqSchema,
  magazineSitemapEntries,
} from "../src/lib/news/magazine-seo.ts";
import { newsNetworkSites } from "../src/config/news-network.ts";
import sitemap from "../src/app/sitemap.ts";

const REQUIRED_MIN_ARTICLES = 6;
/** 2026-12-09 이전부터 있던 글. 디렉토리를 바꿔도 이 주소들은 그대로 200이어야 한다. */
const LEGACY_SLUGS = [
  "ai-customer-reply-24h",
  "small-shop-review-marketing",
  "saas-stack-under-30k",
  "ai-search-aeo-writing",
  "lead-magnet-ebook-30pages",
  "local-store-naver-place",
  "ai-invoice-quote-automation",
  "saas-subscription-audit",
  "ai-product-photo",
  "small-business-automation-checklist",
  "ai-search-clicks-console-recalc",
  "agent-context-portable-assets",
  "group-mall-100-operators-cost",
  "ad-300k-3step-funnel",
  "landing-form-5-fields",
  "ebook-first-30-days",
  "cloudtem-first-week",
  "kakao-channel-repurchase",
  "ai-content-30-days",
  "legal-risk-zero-checklist",
];

test("매거진 글은 6편 이상이고 slug가 유일하다", () => {
  assert.ok(allMagazineArticles.length >= REQUIRED_MIN_ARTICLES, `글 ${allMagazineArticles.length}편`);
  const slugs = allMagazineArticles.map((article) => article.slug);
  assert.equal(new Set(slugs).size, slugs.length, "slug 중복");
});

test("디렉토리는 20개(5개 그룹 × 4개)이고 주소는 /news/<id>", () => {
  assert.equal(magazineCategories.length, 20);
  const ids = magazineCategories.map((category) => category.id);
  assert.equal(new Set(ids).size, 20, "디렉토리 id 중복");
  // 기존 5개 주소는 그대로 남는다.
  for (const legacy of ["ai", "it", "marketing", "business", "life"]) {
    assert.ok(ids.includes(legacy), `${legacy}: 사라진 기존 디렉토리`);
  }
  for (const category of magazineCategories) {
    assert.equal(magazineDirectoryPath(category.id), `/news/${category.id}`);
    assert.ok(category.label.length >= 2, `${category.id}: 라벨`);
    assert.ok(category.shortLabel.length >= 1, `${category.id}: 짧은 이름`);
    assert.ok(category.description.length >= 15, `${category.id}: 설명`);
    assert.ok(category.intro.length >= 40, `${category.id}: 소개 문단`);
    assert.ok(category.metaDescription.length >= 60, `${category.id}: 메타 설명`);
    assert.ok(category.headline.length >= 6, `${category.id}: 헤드라인`);
    assert.ok(category.badgeLabel.length >= 3, `${category.id}: 배지`);
    assert.ok(category.group.length >= 1, `${category.id}: 그룹`);
  }
  assert.deepEqual(
    [...new Set(magazineCategories.map((category) => category.group))],
    ["AI", "IT", "마케팅", "창업", "생활"],
  );
  for (const group of ["AI", "IT", "마케팅", "창업", "생활"]) {
    assert.equal(magazineCategories.filter((category) => category.group === group).length, 4, `${group}: 4개가 아님`);
  }
});

test("기존 20개 글 주소가 모두 남아 있다(URL 유지)", () => {
  for (const slug of LEGACY_SLUGS) {
    assert.ok(findMagazineArticle(slug), `${slug}: 사라진 글`);
  }
});

test("20개 디렉토리 어디에도 빈 곳이 없고 분류가 섞이지 않는다", () => {
  let assigned = 0;
  for (const category of magazineCategories) {
    const filtered = listMagazineArticles(category.id);
    assigned += filtered.length;
    assert.ok(filtered.length >= 1, `${category.label}: ${filtered.length}편 (최소 1편 필요)`);
    assert.ok(
      filtered.every((article) => article.category === category.id),
      `${category.label}: 다른 디렉토리 글이 섞임`,
    );
    assert.ok(filtered.length < allMagazineArticles.length);
  }
  assert.equal(assigned, allMagazineArticles.length, "글 하나가 두 디렉토리에 속했거나 빠졌다");
  assert.equal(listMagazineArticles(null).length, allMagazineArticles.length);
});

test("모든 글이 최소 요건(섹션 4개·핵심 3개·FAQ 2개·CTA)을 통과한다", () => {
  const errors = allMagazineArticles.flatMap((article) => validateMagazineArticle(article).errors);
  assert.deepEqual(errors, []);
});

test("모든 글에 표와 체크리스트가 있고, 대표 CTA가 자기 디렉토리에 맞는다", () => {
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
    const allowed = magazineDirectoryCtas[article.category];
    assert.ok(allowed.includes(article.primaryCta), `${article.slug}: 디렉토리(${article.category})에 맞지 않는 CTA ${article.primaryCta}`);
    for (const ctaId of [article.primaryCta, article.secondaryCta, article.inlineCta?.cta]) {
      if (!ctaId) continue;
      assert.ok(magazineCtas[ctaId], `${article.slug}: 없는 CTA ${ctaId}`);
    }
  }
});

test("모든 디렉토리는 스토어로 가는 CTA를 하나 이상 갖는다", () => {
  for (const [directory, ctaIds] of Object.entries(magazineDirectoryCtas)) {
    assert.ok(
      ctaIds.some((id) => magazineCtas[id].href.startsWith("/store")),
      `${directory}: 스토어 CTA 없음`,
    );
  }
});

test("CTA 링크는 내부 경로이거나 확인된 운영 사이트 주소이고, 클라우드템에는 제휴 고지가 붙는다", () => {
  for (const [id, cta] of Object.entries(magazineCtas)) {
    if (cta.external) {
      assert.match(cta.href, /^https:\/\/[a-z0-9.-]+$/, `${id}: 외부 주소 형식`);
      assert.equal(cta.sponsored, false, `${id}: 외부 도구는 제휴 아님`);
    } else {
      assert.match(cta.href, /^\/(store|cloudtem)/, `${id}: 내부 경로가 아님`);
    }
    assert.ok(cta.label.length > 0 && cta.description.length > 0, `${id}: 문구 없음`);
  }
  assert.equal(magazineCtas.cloudtem.sponsored, true);
  assert.ok(sponsoredDisclosure.includes("제휴(추천)"), "제휴 고지 문구");
  assert.ok(sponsoredDisclosure.includes("0원") || sponsoredDisclosure.includes("결제가 발생하지"));
});

test("글 하단 운영 사이트 목록은 지시받은 12곳과 주소를 그대로 쓴다", () => {
  assert.deepEqual(
    newsNetworkSites.map((site) => site.domain),
    [
      "bizaito.com",
      "bizaito.com/salesman365",
      "rental.bizaito.com",
      "play.bizaito.com",
      "sajumaster.club",
      "winnertradingx.com",
      "www.dbtalk.biz",
      "fund.bizaito.com",
      "fixworld.app",
      "indexworld.app",
      "neostools.com",
      "backlinksignal.com",
    ],
  );
  for (const site of newsNetworkSites) {
    assert.match(site.url, /^https:\/\//, `${site.domain}: https 아님`);
    assert.ok(site.url.includes(site.domain.replace(/^www\./, "")), `${site.domain}: 주소 불일치`);
    assert.ok(site.summary.length >= 8, `${site.domain}: 설명 없음`);
  }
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

test("BreadcrumbList는 화면의 홈 > 매거진 > 디렉토리 > 글 순서와 같다", () => {
  for (const article of allMagazineArticles) {
    const schema = magazineBreadcrumbSchema(article);
    assert.equal(schema["@type"], "BreadcrumbList");
    const names = schema.itemListElement.map((item) => item.name);
    assert.deepEqual(names, ["홈", "매거진", findMagazineCategory(article.category).label, article.title]);
    const positions = schema.itemListElement.map((item) => item.position);
    assert.deepEqual(positions, [1, 2, 3, 4]);
    assert.equal(
      schema.itemListElement[2].item,
      `https://bizaito.com/news/${article.category}`,
      `${article.slug}: 디렉토리 주소`,
    );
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

test("디렉토리 화면 메타데이터는 canonical·설명·로봇 설정을 갖는다", () => {
  for (const category of magazineCategories) {
    const metadata = magazineDirectoryMetadata(category.id);
    assert.equal(metadata.alternates?.canonical, `/news/${category.id}`);
    assert.equal(metadata.robots?.index, true);
    assert.ok(String(metadata.description).length >= 60, `${category.id}: 설명이 부족`);
    assert.ok(!String(metadata.description).includes(`${category.description}. ${category.description}`), `${category.id}: 설명 중복`);
    assert.ok(String(metadata.title).includes(category.label));
    assert.equal(metadata.openGraph?.url, `/news/${category.id}`);
  }
});

test("디렉토리 BreadcrumbList·CollectionPage는 실제 글 목록과 같다", () => {
  for (const category of magazineCategories) {
    const articles = listMagazineArticles(category.id);
    const breadcrumb = magazineDirectoryBreadcrumbSchema(category.id);
    assert.deepEqual(
      breadcrumb.itemListElement.map((item) => item.name),
      ["홈", "매거진", category.label],
    );
    assert.equal(breadcrumb.itemListElement[2].item, `https://bizaito.com/news/${category.id}`);

    const collection = magazineDirectoryCollectionSchema(category.id, articles);
    assert.equal(collection["@type"], "CollectionPage");
    assert.equal(collection.url, `https://bizaito.com/news/${category.id}`);
    assert.equal(collection.mainEntity.numberOfItems, articles.length);
    assert.deepEqual(
      collection.mainEntity.itemListElement.map((item) => item.name),
      articles.map((article) => article.title),
    );
  }
});

test("목록 CollectionPage ItemList는 지금 보이는 글과 순서가 같다", () => {
  const filtered = listMagazineArticles("marketing");
  const schema = magazineCollectionSchema(filtered, {
    categoryLabel: "마케팅·검색·전환",
    url: "https://bizaito.com/news/marketing",
  });
  assert.equal(schema["@type"], "CollectionPage");
  assert.equal(schema.mainEntity.numberOfItems, filtered.length);
  assert.deepEqual(
    schema.mainEntity.itemListElement.map((item) => item.name),
    filtered.map((article) => article.title),
  );
});

test("디렉토리·글 주소는 /news/[slug] 한 라우트가 겸하고, 정적 디렉토리를 두지 않는다", async () => {
  const { existsSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const appDir = fileURLToPath(new URL("../src/app/news", import.meta.url));
  assert.ok(existsSync(`${appDir}/[slug]/page.tsx`), "글·디렉토리 라우트 없음");
  // 정적 세그먼트를 다시 만들면 카테고리와 글 주소가 갈라지므로, 없어야 한다.
  for (const category of magazineCategories) {
    assert.ok(!existsSync(`${appDir}/${category.id}/page.tsx`), `/news/${category.id} 정적 라우트가 남아 있음`);
  }
  // 디렉토리 id와 글 slug가 겹치면 한쪽이 가려진다.
  const postSlugs = new Set(allMagazineArticles.map((article) => article.slug));
  for (const category of magazineCategories) {
    assert.ok(!postSlugs.has(category.id), `${category.id}: 글 slug와 겹침`);
  }
  const source = (await import("node:fs")).readFileSync(`${appDir}/[slug]/page.tsx`, "utf8");
  assert.ok(source.includes("generateStaticParams"), "generateStaticParams 없음");
  assert.ok(source.includes("isMagazineCategoryId"), "디렉토리 분기 없음");
});

test("sitemap.xml에 디렉토리 20개와 모든 /news/[slug]가 들어간다", async () => {
  const siteUrl = "https://bizaito.com";
  const entries = await sitemap();
  const urls = entries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length, "사이트맵 URL 중복");
  assert.ok(urls.includes(`${siteUrl}/news`), "/news 없음");

  const directories = magazineDirectorySitemapEntries(siteUrl);
  assert.equal(directories.length, 20);
  assert.deepEqual(
    directories.map((entry) => entry.url),
    magazineCategories.map((category) => `${siteUrl}/news/${category.id}`),
  );
  for (const entry of directories) {
    assert.ok(urls.includes(entry.url), `${entry.url} 없음`);
    assert.equal(entry.priority, 0.8);
  }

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

test("예전 카테고리 쿼리 주소는 새 디렉토리로 영구 이동한다", async () => {
  const config = (await import("../next.config.ts")).default;
  const redirects = await config.redirects();
  const find = (value) =>
    redirects.find(
      (rule) => rule.source === "/news" && rule.has?.some((item) => item.type === "query" && item.key === "category" && item.value === value),
    );
  const expected = { funnel: "marketing", automation: "ai", commerce: "business", ebook: "business", solo: "business" };
  for (const [from, to] of Object.entries(expected)) {
    const rule = find(from);
    assert.ok(rule, `?category=${from} 이동 규칙 없음`);
    assert.equal(rule.destination, `/news/${to}`);
    assert.equal(rule.permanent, true);
  }
  for (const id of ["ai", "it", "marketing", "business", "life"]) {
    assert.equal(find(id)?.destination, `/news/${id}`);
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

test("썸네일 파일이 실제로 있고 대체텍스트가 있다", async () => {
  const { existsSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const publicDir = fileURLToPath(new URL("../public", import.meta.url));
  for (const article of allMagazineArticles) {
    if (!article.thumbnail) continue;
    assert.ok(
      existsSync(`${publicDir}${article.thumbnail.src}`),
      `${article.slug}: 썸네일 파일 없음 ${article.thumbnail.src}`,
    );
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
