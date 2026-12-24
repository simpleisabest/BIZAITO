import Link from "next/link";

import {
  magazineCategories,
  magazineDirectoryPath,
  magazinePath,
  type MagazineArticle,
  type MagazineCategory,
} from "@/lib/news/magazine";

/**
 * 2026-12-24 (2차) — 비자이토 매거진 디렉토리(/news/{id}) GEO·AEO 보강 블록.
 *
 *  · 질문형 H3 제목 + 바로 아래 40자 이상 직답 3개 — 디렉토리 안 글의 실제 FAQ 에서 고른다(새 문장 지어내지 않음).
 *  · 글 목록 비교표 1개 · 안쪽 링크 5개 이상 · Service · FAQPage · HowTo 구조화 데이터.
 *  · 기존 히어로·첫 글·글 목록·디자인은 그대로 두고 맨 아래에만 덧붙인다.
 */

type Faq = { q: string; a: string };

const HOW_TO_STEPS = [
  {
    name: "디렉토리에서 글 고르기",
    text: "이 디렉토리에 모인 글 중 지금 내 사업에 가장 가까운 제목 하나를 고릅니다.",
  },
  {
    name: "결론 3줄 먼저 읽기",
    text: "글 맨 위 '이 글의 결론 3줄'과 자주 묻는 질문을 먼저 읽고 내 업무에 해당하는지 확인합니다.",
  },
  {
    name: "오늘 하나만 바꾸기",
    text: "본문에서 오늘 바로 바꿀 수 있는 한 가지를 골라 적용한 뒤 결과를 확인합니다.",
  },
];

function compactLength(text: string): number {
  return text.replace(/\s+/g, "").length;
}

function isQuestionHeading(text: string): boolean {
  const value = (text ?? "").trim();
  if (!value) return false;
  if (/[?？]\s*$/.test(value)) return true;
  return /(?:인가요|일까요|할까요|되나요|있나요|없나요|건가요|나요|가요|까요)\s*$/.test(value);
}

export function MagazineDirectoryGuide({
  category,
  articles,
}: {
  category: MagazineCategory;
  articles: readonly MagazineArticle[];
}) {
  const faqs: Faq[] = [];
  const seen = new Set<string>();
  for (const article of articles) {
    for (const item of article.faq ?? []) {
      if (faqs.length >= 3) break;
      if (!item.question || !item.answer) continue;
      if (!isQuestionHeading(item.question) || compactLength(item.answer) < 40) continue;
      if (seen.has(item.question)) continue;
      seen.add(item.question);
      faqs.push({ q: item.question.trim(), a: item.answer.trim() });
    }
    if (faqs.length >= 3) break;
  }
  const first = articles[0];
  if (faqs.length < 3 && first) {
    const candidates: Faq[] = [
      {
        q: `${category.label} 디렉토리는 무엇을 다루나요?`,
        a: `${category.description} ${category.intro}`,
      },
      {
        q: `${category.label}에서는 무엇부터 보면 되나요?`,
        a: `대표 글 「${first.title}」 — ${first.excerpt}`,
      },
      {
        q: `${category.label} 글은 어떻게 활용하나요?`,
        a: `${category.metaDescription} 글 맨 위 결론 3줄을 읽고 오늘 바꿀 한 가지를 고르면 됩니다.`,
      },
    ];
    for (const candidate of candidates) {
      if (faqs.length >= 3) break;
      if (faqs.some((faq) => faq.q === candidate.q)) continue;
      if (compactLength(candidate.a) < 40) continue;
      faqs.push(candidate);
    }
  }
  if (faqs.length < 3 || !first) return null;

  const pageUrl = `https://www.bizaito.com${magazineDirectoryPath(category.id)}`;
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "비자이토(BIZAITO) 수익형 블로그 제작·자동 발행",
      serviceType: "수익형 블로그·홈페이지 제작과 매일 자동 발행",
      description:
        "비자이토는 1인 사업자·소상공인을 위한 수익형 블로그와 홈페이지를 제작하고, 매일 자동으로 글을 발행하는 서비스입니다.",
      url: pageUrl,
      provider: { "@type": "Organization", name: "비자이토(BIZAITO)", url: "https://www.bizaito.com" },
      areaServed: "KR",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `${category.label} 디렉토리 글 활용 순서`,
      description: `${category.label} 디렉토리 글을 읽고 오늘 하나를 바꾸는 3단계입니다.`,
      inLanguage: "ko",
      step: HOW_TO_STEPS.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    },
  ];

  const otherCategories = magazineCategories.filter((item) => item.id !== category.id).slice(0, 4);

  return (
    <section aria-label={`${category.label} 자주 묻는 질문과 글 목록`} className="mt-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-[10px] font-black tracking-[0.2em] text-orange-600">FAQ</p>
        <h2 className="mt-2 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
          {category.label} — 자주 묻는 질문
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {category.label} 디렉토리에서 많이 읽는 「{first.title}」의 질문과 답을 모았어요. 아래 표에서 글
          목록과 발행일, 읽는 시간을 한눈에 볼 수 있습니다.
        </p>

        <div className="mt-5 grid gap-4">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="text-[15px] font-black leading-snug text-slate-950">{faq.q}</h3>
              <p className="mt-1.5 text-sm leading-7 text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full border-collapse text-left text-[13px]">
            <caption className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-[12px] font-bold text-slate-500">
              {category.label} 글 한눈에 보기 · 2026년 12월 기준
            </caption>
            <thead>
              <tr className="bg-slate-50 text-slate-950">
                <th scope="col" className="px-3 py-2.5 font-black">글 제목</th>
                <th scope="col" className="whitespace-nowrap px-3 py-2.5 font-black">발행일</th>
                <th scope="col" className="hidden whitespace-nowrap px-3 py-2.5 font-black sm:table-cell">읽는 시간</th>
              </tr>
            </thead>
            <tbody>
              {articles.slice(0, 6).map((article) => (
                <tr key={article.slug} className="border-t border-slate-200 align-top">
                  <td className="px-3 py-2.5 leading-relaxed">
                    <Link className="font-semibold text-slate-900 underline underline-offset-2 hover:text-orange-600" href={magazinePath(article.slug)}>
                      {article.title}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-500">{article.publishedAt.slice(0, 10).replaceAll("-", ".")}</td>
                  <td className="hidden whitespace-nowrap px-3 py-2.5 text-slate-500 sm:table-cell">{article.readingMinutes}분</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="mt-4 flex flex-wrap gap-2">
          <li>
            <Link
              className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-white px-3.5 text-[12.5px] font-bold text-slate-600 hover:border-orange-300 hover:text-slate-950"
              href="/news"
            >
              매거진 전체 글 보기
            </Link>
          </li>
          {otherCategories.map((item) => (
            <li key={item.id}>
              <Link
                className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-white px-3.5 text-[12.5px] font-bold text-slate-600 hover:border-orange-300 hover:text-slate-950"
                href={magazineDirectoryPath(item.id)}
              >
                {item.label} 디렉토리
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <script
        type="application/ld+json"
        // 정적 데이터(디렉토리 글 FAQ)만 직렬화한다.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </section>
  );
}
