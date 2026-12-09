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

/**
 * 매거진 디렉토리 5개. `id`가 곧 주소(`/news/ai`)가 된다.
 * 기존 글 URL(`/news/[slug]`)은 그대로 두고, 글을 디렉토리로만 다시 묶었다.
 */
export type MagazineCategoryId = "ai" | "it" | "marketing" | "business" | "life";

export type MagazineCategory = Readonly<{
  id: MagazineCategoryId;
  label: string;
  /** 카드·배지에 쓰는 짧은 이름 */
  shortLabel: string;
  /** 목록·메타 설명에 쓰는 한 줄 */
  description: string;
  /** 디렉토리 화면 H1 */
  headline: string;
  /** 디렉토리 화면 소개 문단 */
  intro: string;
  /** 검색 결과에 쓰는 meta description(한 문장, 중복 문구 없이) */
  metaDescription: string;
  /** 커버·배지에 쓰는 영문 라벨 */
  badgeLabel: string;
  /** Tailwind 색 조합(배지·점) */
  tone: string;
  /** 커버 그라데이션 시작·끝 색 */
  gradient: readonly [string, string];
}>;

export const magazineCategories: readonly MagazineCategory[] = [
  {
    id: "ai",
    label: "AI 실무·자동화",
    shortLabel: "AI",
    description: "ChatGPT·Claude·바이브코딩·에이전트를 내 업무에 붙이는 순서",
    headline: "AI는 도구가 아니라\n순서입니다.",
    intro:
      "ChatGPT·Claude·바이브코딩·에이전트를 실제 업무에 붙이는 순서를 다룹니다. 어떤 일을 AI에 맡기고 무엇을 사람이 남겨야 하는지, 문의 응대·문서 행정·콘텐츠·상품 사진까지 실행 단위로 정리합니다.",
    metaDescription:
      "ChatGPT·Claude·에이전트를 실제 업무에 붙이는 순서. 문의 응대·문서 행정·콘텐츠를 실행 단위로 정리한 비자이토 매거진 AI 디렉토리입니다.",
    badgeLabel: "AI PRACTICE",
    tone: "bg-sky-50 text-sky-700 ring-sky-100",
    gradient: ["#0b4a6f", "#0ea5e9"],
  },
  {
    id: "it",
    label: "IT·웹·도구",
    shortLabel: "IT",
    description: "클라우드·보안·무료 도구·사이트 운영을 혼자 관리하는 법",
    headline: "혼자서도\n사이트는 돌아가야 합니다.",
    intro:
      "클라우드·보안·무료 도구·사이트 운영을 직원 없이 관리하는 방법을 다룹니다. 구독료 점검, 설치 없이 쓰는 도구, 도메인·SSL·백업처럼 매달 한 번 확인하면 되는 항목을 순서로 정리합니다.",
    metaDescription:
      "클라우드·보안·무료 도구·사이트 운영을 직원 없이 관리하는 법. 구독료 점검부터 도메인·SSL·백업까지 순서로 정리했습니다.",
    badgeLabel: "IT & TOOLS",
    tone: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    gradient: ["#1e1b4b", "#4f46e5"],
  },
  {
    id: "marketing",
    label: "마케팅·검색·전환",
    shortLabel: "마케팅",
    description: "구글·네이버 검색에서 클릭을 DB와 결제로 잇는 퍼널",
    headline: "검색에서 온 사람이\n고객으로 남게.",
    intro:
      "구글·네이버 검색과 블로그·플레이스에서 들어온 사람을 연락처와 결제로 잇는 동선을 다룹니다. 광고 예산 배분, DB 폼, 리뷰, 재구매 메시지까지 숫자와 체크리스트로 정리합니다.",
    metaDescription:
      "검색과 블로그·플레이스에서 온 사람을 연락처와 결제로 잇는 동선. 광고 예산·DB 폼·리뷰·재구매 메시지를 체크리스트로 정리했습니다.",
    badgeLabel: "MARKETING & SEARCH",
    tone: "bg-violet-50 text-violet-700 ring-violet-100",
    gradient: ["#2a1a6e", "#7a42e8"],
  },
  {
    id: "business",
    label: "1인 창업·수익화",
    shortLabel: "창업",
    description: "전자책·쇼핑몰·렌탈·자동화로 매출 구조를 만드는 법",
    headline: "혼자 팔아도\n구조가 남아야 합니다.",
    intro:
      "전자책·쇼핑몰·렌탈·자동화로 매출 구조를 만드는 법을 다룹니다. 상품 사다리, 판매 화면, 정산 구조, 법적 고지까지 1인 사업자가 직접 처리해야 하는 부분을 실제 순서로 정리합니다.",
    metaDescription:
      "전자책·쇼핑몰·렌탈·자동화로 매출 구조를 만드는 법. 상품 사다리·판매 화면·정산·법적 고지를 실행 순서로 정리했습니다.",
    badgeLabel: "SOLO BUSINESS",
    tone: "bg-orange-50 text-orange-700 ring-orange-100",
    gradient: ["#7c2d12", "#ea580c"],
  },
  {
    id: "life",
    label: "생활·지원금",
    shortLabel: "생활",
    description: "정부 지원금·고정비 절약·일상 궁금증을 확인하는 순서",
    headline: "받을 수 있는 돈과\n새는 돈을 먼저 봅니다.",
    intro:
      "정부 지원금 공고문을 읽는 순서, 매달 새는 고정비를 줄이는 점검, 집에서 바로 확인할 수 있는 생활 문제 해결을 다룹니다. 확인되지 않은 금액은 쓰지 않고, 어디서 원문을 확인해야 하는지 함께 적습니다.",
    metaDescription:
      "정부 지원금 공고문 읽는 순서, 새는 고정비 점검, 집에서 확인하는 생활 문제 해결을 원문 확인 절차와 함께 정리했습니다.",
    badgeLabel: "LIFE & GRANTS",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    gradient: ["#064e3b", "#10b981"],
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
  | "cloudtem"
  | "site-fund365"
  | "site-rental"
  | "site-neora"
  | "site-dbtalk"
  | "site-neostools"
  | "site-backlink"
  | "site-fixworld";

export type MagazineCta = Readonly<{
  label: string;
  href: string;
  /** CTA 아래 한 줄 설명 */
  description: string;
  /** 제휴(추천) 링크 고지가 필요한지 */
  sponsored: boolean;
  /** BIZAITO 밖 주소(운영 사이트)로 나가는 CTA */
  external?: boolean;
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
  "site-fund365": {
    label: "지원금365에서 내 지원금 찾기",
    href: "https://fund.bizaito.com",
    description: "회원가입 없이 자격에 맞는 지원사업 공고를 검색 · 새 공고 알림",
    sponsored: false,
    external: true,
  },
  "site-rental": {
    label: "오마이렌탈에서 총액 비교하기",
    href: "https://rental.bizaito.com",
    description: "정수기·인터넷·장기렌트를 제휴카드 할인 없이 실제 납입 총액으로 비교",
    sponsored: false,
    external: true,
  },
  "site-neora": {
    label: "니오라 사업자 쇼핑몰 보기",
    href: "https://neora.bizaito.com",
    description: "내 사업자 이름으로 쓰는 니오라 스킨케어·웰니스 53종 쇼핑몰",
    sponsored: false,
    external: true,
  },
  "site-dbtalk": {
    label: "디비톡에서 DB 관리 구조 보기",
    href: "https://www.dbtalk.biz",
    description: "상품·상담·계약을 한 줄로 잇는 AI 모객 관리",
    sponsored: false,
    external: true,
  },
  "site-neostools": {
    label: "네오스 툴즈 무료 도구 쓰기",
    href: "https://neostools.com",
    description: "설치·회원가입 없이 쓰는 PDF·이미지·텍스트 도구 모음",
    sponsored: false,
    external: true,
  },
  "site-backlink": {
    label: "백링크 시그널에서 색인 점검하기",
    href: "https://backlinksignal.com",
    description: "백링크 레이더 · SEO · AI 검색 인용 점검",
    sponsored: false,
    external: true,
  },
  "site-fixworld": {
    label: "FIX-WORLD에서 증상별 해결법 보기",
    href: "https://fixworld.app",
    description: "프린터·스캐너 오류를 증상별로 찾는 해결 가이드",
    sponsored: false,
    external: true,
  },
} as const;

/**
 * 디렉토리별로 '이 글과 맞는' 대표 CTA. 글의 primaryCta는 반드시 자기 디렉토리
 * 목록 안에서 골라야 한다(주제와 무관한 판매 링크가 붙는 것을 막는 검사 기준).
 */
export const magazineDirectoryCtas: Readonly<Record<MagazineCategoryId, readonly MagazineCtaId[]>> = {
  ai: ["store-all", "store-ebook", "store-funnel", "store-coach", "cloudtem", "site-dbtalk", "site-neostools"],
  it: ["store-all", "site-neostools", "site-backlink", "site-fixworld", "cloudtem"],
  marketing: ["store-all", "store-funnel", "store-ebook", "store-coach", "site-backlink", "site-dbtalk"],
  business: ["store-all", "store-ebook", "store-coach", "store-funnel", "store-franchise", "store-neora", "cloudtem", "site-neora"],
  life: ["site-fund365", "site-rental", "site-fixworld", "site-neostools", "store-all"],
};

/** 제휴 고지 문구. CTA를 그리는 모든 곳에서 같은 문장을 쓴다. */
export const sponsoredDisclosure =
  "클라우드템은 비자이토의 제휴(추천) 링크로 연결됩니다. 신청 시 비자이토에 수수료가 지급될 수 있고, 무료 체험 단계에서는 결제가 발생하지 않습니다.";

/**
 * 매거진 글 하단의 '운영 사이트 12곳'은 `src/config/news-network.ts`에서 한 번만 정의한다.
 * 글마다 다른 '이 글 관련' 표시는 글의 `familySiteIds`로 한다.
 */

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

/** 디렉토리 화면 주소. 글 주소(`/news/[slug]`)와 같은 깊이의 정적 경로를 쓴다. */
export function magazineDirectoryPath(id: MagazineCategoryId) {
  return `/news/${id}`;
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
  if (
    magazineCtas[article.primaryCta] &&
    !magazineDirectoryCtas[article.category]?.includes(article.primaryCta)
  ) {
    errors.push(`${article.slug}: 디렉토리(${article.category})에 맞지 않는 대표 CTA`);
  }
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
