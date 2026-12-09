/**
 * BIZAITO 매거진 — 마케팅 스토리 & AI 비즈니스 (/news)
 *
 * 원칙
 * - 글은 정적 TypeScript 데이터다. DB·CMS 없이 빌드에 포함되어 비용이 0원이다.
 * - 화면(목록·본문·목차·FAQ)과 JSON-LD(Article·BreadcrumbList·FAQPage)는
 *   **같은 객체 하나**에서 만든다. (src/lib/news/magazine-seo.ts)
 * - 확인되지 않은 수치를 사실처럼 쓰지 않는다. 계산 예시는 '가정'을 화면에 밝힌다.
 * - 모든 글은 /store 또는 /cloudtem 전환 CTA를 갖는다. 클라우드템은 제휴(추천)
 *   링크이므로 CTA 옆에 고지 문구를 함께 출력한다. (표시광고법)
 */
import { magazineArticles } from "./magazine-articles";

export type MagazineCategoryId = "funnel" | "automation" | "commerce" | "ebook" | "solo";

export type MagazineCategory = Readonly<{
  id: MagazineCategoryId;
  label: string;
  /** 카드·배지에 쓰는 짧은 이름 */
  shortLabel: string;
  description: string;
  /** Tailwind 색 조합(배지·점) */
  tone: string;
}>;

export const magazineCategories: readonly MagazineCategory[] = [
  {
    id: "funnel",
    label: "마케팅 퍼널",
    shortLabel: "퍼널",
    description: "광고 클릭을 DB와 결제까지 잇는 동선 설계",
    tone: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  {
    id: "automation",
    label: "AI 자동화",
    shortLabel: "자동화",
    description: "폼·문자·카톡·콘텐츠를 손 대지 않고 돌리는 구조",
    tone: "bg-sky-50 text-sky-700 ring-sky-100",
  },
  {
    id: "commerce",
    label: "쇼핑몰",
    shortLabel: "쇼핑몰",
    description: "상품 등록과 홍보를 시스템에 맡기는 커머스",
    tone: "bg-orange-50 text-orange-700 ring-orange-100",
  },
  {
    id: "ebook",
    label: "전자책·디지털 상품",
    shortLabel: "전자책",
    description: "한 번 만들어 계속 파는 디지털 상품 만들기",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  {
    id: "solo",
    label: "1인 창업",
    shortLabel: "1인 창업",
    description: "혼자 광고·상담·판매·법적 고지까지 처리하는 법",
    tone: "bg-slate-100 text-slate-700 ring-slate-200",
  },
] as const;

export const magazineAuthor = {
  name: "유광호",
  role: "비자이토(BIZAITO) 대표 · 1인 자동화 운영",
  bio: "광고·DB·스토어·자동 발송을 혼자 돌리는 1인 사업자를 위한 구조를 만들고 강의합니다. 이 매거진의 모든 글은 실제 운영 순서를 기준으로 씁니다.",
} as const;

/** 글에 붙는 전환 CTA. href는 BIZAITO 안의 실제 경로만 쓴다. */
export type MagazineCtaId =
  | "store-all"
  | "store-ebook"
  | "store-coach"
  | "store-funnel"
  | "store-franchise"
  | "store-neora"
  | "store-prime"
  | "cloudtem";

export type MagazineCta = Readonly<{
  label: string;
  href: string;
  /** CTA 아래 한 줄 설명 */
  description: string;
  /** 제휴(추천) 링크 고지가 필요한지 */
  sponsored: boolean;
}>;

export const magazineCtas: Readonly<Record<MagazineCtaId, MagazineCta>> = {
  "store-all": {
    label: "비자이토 스토어 전체 보기",
    href: "/store",
    description: "전자책·30분 진단·퍼널 세팅·4주 창업반을 한 화면에서 비교",
    sponsored: false,
  },
  "store-ebook": {
    label: "오토디비 마스터 전자책 보기",
    href: "/store/autodb-master",
    description: "A4 60쪽 · 4부 20장 · 39,000원 · 결제 즉시 다운로드",
    sponsored: false,
  },
  "store-coach": {
    label: "전자책 + 30분 1:1 진단 보기",
    href: "/store/autodb-coach",
    description: "책의 순서를 내 계정에 대입하는 30분 화면 점검 · 99,000원",
    sponsored: false,
  },
  "store-funnel": {
    label: "퍼널·DB 세팅 대행 보기",
    href: "/store/autodb-funnel",
    description: "랜딩·폼·중앙 DB·1·3·7일 자동 발송까지 한 벌 · 600,000원",
    sponsored: false,
  },
  "store-franchise": {
    label: "프랜차이즈·네트워크 그룹 패키지 보기",
    href: "/store/franchise-network-mall",
    description: "본사 플랫폼 1개 + 사업자별 쇼핑몰 분양 · 100인 이상 · 구축 3,300,000원",
    sponsored: false,
  },
  "store-neora": {
    label: "니오라 사업자 쇼핑몰 보기",
    href: "/store/neora-shop-full",
    description: "내 이름·내 도메인 쇼핑몰 · 일시불 550,000원 · 월 33,000원 · 연 330,000원",
    sponsored: false,
  },
  "store-prime": {
    label: "프라임 코딩 랩 제작 상품 보기",
    href: "/store/prime-coding-lab-business",
    description: "소개 페이지 770,000원 · 비즈니스 1,320,000원 · AI·결제형 2,970,000원",
    sponsored: false,
  },
  cloudtem: {
    label: "클라우드템 AI 쇼핑몰 0원으로 시작",
    href: "/cloudtem/trial",
    description: "결제 정보 없이 무료 체험 신청 → 0원 체험 링크",
    sponsored: true,
  },
} as const;

/** 제휴 고지 문구. CTA를 그리는 모든 곳에서 같은 문장을 쓴다. */
export const sponsoredDisclosure =
  "클라우드템은 비자이토의 제휴(추천) 링크로 연결됩니다. 신청 시 비자이토에 수수료가 지급될 수 있고, 무료 체험 단계에서는 결제가 발생하지 않습니다.";

/**
 * 매거진 글 하단 '패밀리 생태계 추천 카드'에서 빼는 사이트.
 * (2026-12-08 대표님 지시: 오마이렌탈은 매거진 추천 카드에 넣지 않는다)
 * 푸터 등 다른 지면의 패밀리 목록은 그대로 둔다.
 */
export const magazineFamilyExcludedIds: readonly string[] = ["ohmyrental"];

export type MagazineBlock =
  | Readonly<{ type: "paragraph"; text: string }>
  | Readonly<{ type: "list"; ordered?: boolean; items: readonly string[] }>
  | Readonly<{ type: "checklist"; title?: string; items: readonly string[] }>
  | Readonly<{
      type: "table";
      caption?: string;
      head: readonly string[];
      rows: readonly (readonly string[])[];
    }>
  | Readonly<{ type: "callout"; tone: "note" | "tip" | "warning"; title: string; text: string }>
  | Readonly<{
      type: "image";
      /** public/news 아래 정적 자산. 예: /news/group-hq-meeting.jpg */
      src: string;
      alt: string;
      caption?: string;
      /** 사진 출처(라이선스·저작자). 사진 아래 작게 표시한다. */
      credit?: string;
      /** 실제 운영 화면 캡처를 서비스 카드로 보여 줄 때만 쓴다. */
      link?: Readonly<{ href: string; label: string; logoSrc: string; note?: string }>;
    }>;

export type MagazineSection = Readonly<{
  /** 목차 앵커. 글 안에서 유일해야 한다. */
  id: string;
  heading: string;
  body: readonly MagazineBlock[];
}>;

export type MagazineFaq = Readonly<{ question: string; answer: string }>;

/** 글 목록·본문 상단에 쓰는 썸네일. public/images/magazine 아래 정적 자산을 가리킨다. */
export type MagazineThumbnail = Readonly<{ src: string; alt: string }>;

export type MagazineArticle = Readonly<{
  slug: string;
  category: MagazineCategoryId;
  /** H1 · 검색 결과 제목 */
  title: string;
  /** 부제(dek). Article.description으로도 쓴다. */
  subtitle: string;
  /** 목록 카드용 한 줄 요약 */
  excerpt: string;
  /** 이 글을 읽으면 좋은 사람 */
  audience: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  keywords: readonly string[];
  /** 글 하단에 회색 칩으로 보이는 해시태그(숨김 텍스트 아님). */
  hashtags?: readonly string[];
  /** 셀러 상품 등록으로 자동 발행된 글인지. */
  autoGenerated?: boolean;
  /** 목록 카드·본문 상단 썸네일(없으면 기존 그라데이션 블록으로 대체) */
  thumbnail?: MagazineThumbnail;
  /** 본문 아래 '함께 보면 좋은 패밀리 사이트' — family-sites.ts의 id */
  familySiteIds?: readonly string[];
  /** 본문 위 '핵심 요약' 3개 */
  keyPoints: readonly string[];
  sections: readonly MagazineSection[];
  faq: readonly MagazineFaq[];
  primaryCta: MagazineCtaId;
  secondaryCta?: MagazineCtaId;
  /** 본문 중간 CTA 위치. sections[index] 뒤에 삽입한다. */
  inlineCta?: Readonly<{ afterSectionIndex: number; cta: MagazineCtaId }>;
  relatedSlugs: readonly string[];
}>;

export const allMagazineArticles: readonly MagazineArticle[] = [...magazineArticles].sort(
  (a, b) => b.publishedAt.localeCompare(a.publishedAt),
);

export function isMagazineCategoryId(value: string | null | undefined): value is MagazineCategoryId {
  return magazineCategories.some((category) => category.id === value);
}

export function findMagazineCategory(id: MagazineCategoryId): MagazineCategory {
  const found = magazineCategories.find((category) => category.id === id);
  if (!found) throw new Error(`Unknown magazine category: ${id}`);
  return found;
}

export function findMagazineArticle(slug: string): MagazineArticle | undefined {
  return allMagazineArticles.find((article) => article.slug === slug);
}

export function listMagazineArticles(category?: MagazineCategoryId | null): readonly MagazineArticle[] {
  if (!category) return allMagazineArticles;
  return allMagazineArticles.filter((article) => article.category === category);
}

export function countMagazineArticles(category: MagazineCategoryId): number {
  return allMagazineArticles.filter((article) => article.category === category).length;
}

/** 같은 카테고리를 먼저, 그다음 최신순으로 최대 limit개. */
export function relatedMagazineArticles(article: MagazineArticle, limit = 3): readonly MagazineArticle[] {
  const picked: MagazineArticle[] = [];
  const push = (candidate: MagazineArticle) => {
    if (candidate.slug === article.slug) return;
    if (picked.some((item) => item.slug === candidate.slug)) return;
    if (picked.length < limit) picked.push(candidate);
  };
  article.relatedSlugs.forEach((slug) => {
    const found = findMagazineArticle(slug);
    if (found) push(found);
  });
  allMagazineArticles.filter((item) => item.category === article.category).forEach(push);
  allMagazineArticles.forEach(push);
  return picked;
}

export function magazinePath(slug: string) {
  return `/news/${slug}`;
}

export function formatMagazineDate(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${year}.${month}.${day}`;
}

export function formatMagazineDateKo(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

export type MagazineValidation = Readonly<{ valid: boolean; errors: readonly string[] }>;

/** 빌드·테스트에서 글의 최소 요건을 확인한다. */
export function validateMagazineArticle(article: MagazineArticle): MagazineValidation {
  const errors: string[] = [];
  if (!/^[a-z0-9-]{6,80}$/.test(article.slug)) errors.push(`${article.slug}: slug 형식`);
  if (!isMagazineCategoryId(article.category)) errors.push(`${article.slug}: 카테고리`);
  if (article.title.length < 10) errors.push(`${article.slug}: 제목이 너무 짧음`);
  if (article.subtitle.length < 40) errors.push(`${article.slug}: 부제가 너무 짧음`);
  if (article.keyPoints.length !== 3) errors.push(`${article.slug}: 핵심 요약은 3개`);
  if (article.sections.length < 4) errors.push(`${article.slug}: 본문 섹션은 4개 이상`);
  const ids = article.sections.map((section) => section.id);
  if (new Set(ids).size !== ids.length) errors.push(`${article.slug}: 섹션 앵커 중복`);
  if (article.sections.some((section) => section.body.length === 0)) {
    errors.push(`${article.slug}: 빈 섹션`);
  }
  if (article.faq.length < 2) errors.push(`${article.slug}: FAQ 2개 이상`);
  if (article.faq.some((item) => !item.question.endsWith("?") || item.answer.length < 20)) {
    errors.push(`${article.slug}: FAQ 형식`);
  }
  if (!magazineCtas[article.primaryCta]) errors.push(`${article.slug}: 대표 CTA`);
  if (article.secondaryCta && !magazineCtas[article.secondaryCta]) {
    errors.push(`${article.slug}: 보조 CTA`);
  }
  if (
    article.inlineCta &&
    (article.inlineCta.afterSectionIndex < 0 ||
      article.inlineCta.afterSectionIndex >= article.sections.length)
  ) {
    errors.push(`${article.slug}: 중간 CTA 위치`);
  }
  if (article.thumbnail && (!article.thumbnail.src.startsWith("/images/") || article.thumbnail.alt.length < 5)) {
    errors.push(`${article.slug}: 썸네일 경로·대체텍스트`);
  }
  article.sections.forEach((section) =>
    section.body.forEach((block) => {
      if (block.type !== "image") return;
      if (!block.src.startsWith("/news/")) errors.push(`${article.slug}: 본문 이미지 경로 ${block.src}`);
      if (block.alt.length < 5) errors.push(`${article.slug}: 본문 이미지 대체텍스트`);
      if (
        block.link &&
        (!/^(\/|https:\/\/play\.bizaito\.com\/)/.test(block.link.href) ||
          !block.link.logoSrc.startsWith("/family-icons/"))
      ) {
        errors.push(`${article.slug}: 화면 카드 링크·로고`);
      }
    }),
  );
  article.relatedSlugs.forEach((slug) => {
    if (slug === article.slug) errors.push(`${article.slug}: 자기 자신을 관련 글로 지정`);
    if (!findMagazineArticle(slug)) errors.push(`${article.slug}: 없는 관련 글 ${slug}`);
  });
  return { valid: errors.length === 0, errors };
}
