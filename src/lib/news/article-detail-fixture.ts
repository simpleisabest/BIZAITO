export type ArticleDisclosure = "EDITORIAL" | "SPONSORED" | "PRESS_RELEASE" | "PARTNER_CONTENT";

export type NewsDetailFixture = Readonly<{
  slug: string;
  headline: string;
  summary: string;
  category: string;
  tags: readonly string[];
  author: string;
  reviewer: string;
  publishedAt: string;
  updatedAt: string;
  originalLocale: "ko";
  disclosure: ArticleDisclosure;
  factCheck: "VERIFIED" | "PENDING";
  sources: readonly { title: string; url: string }[];
  paragraphs: readonly string[];
  related: readonly { slug: string; headline: string; category: string }[];
  service: Readonly<{ label: string; href: string; type: "SERVICE" | "COURSE" | "PROJECT" }> | null;
}>;

export const newsDetailFixture: NewsDetailFixture = {
  slug: "physical-ai-foundation",
  headline: "Physical AI를 이해하는 BIZAITO의 출발점",
  summary: "로보틱스와 엣지 AI를 포함한 Physical AI의 개념과 BIZAITO의 탐색 방향을 정리한 데모 아티클입니다.",
  category: "PHYSICAL AI",
  tags: ["Physical AI", "Robotics", "Edge AI"],
  author: "BIZAITO Editorial",
  reviewer: "BIZAITO Editor",
  publishedAt: "2026-08-30T00:00:00.000Z",
  updatedAt: "2026-08-30T00:00:00.000Z",
  originalLocale: "ko",
  disclosure: "EDITORIAL",
  factCheck: "VERIFIED",
  sources: [],
  paragraphs: [
    "Physical AI는 물리적 환경을 인식하고 그에 맞게 행동하는 인공지능 기술 영역을 가리킵니다. 이 페이지는 공개 전 검토가 필요한 사실을 추가하지 않은 BIZAITO 데모 콘텐츠입니다.",
    "로봇, 센서, 엣지 컴퓨팅은 서로 다른 기술처럼 보이지만 실제 환경에서의 인식과 행동이라는 흐름 안에서 함께 설계됩니다. 중요한 것은 기술 이름보다 문제와 근거를 명확히 연결하는 일입니다.",
    "BIZAITO NEWS는 출처와 검토 상태를 분리해 기록하고, 공개적으로 확인 가능한 정보만 기사 문맥에 사용합니다. 새로운 사실이나 수치는 편집 검토와 근거 확인을 거친 뒤 게시 대상이 됩니다."
  ],
  related: [
    { slug: "physical-ai-foundation", headline: "Physical AI를 이해하는 BIZAITO의 출발점", category: "PHYSICAL AI" }
  ],
  service: { label: "관련 프로젝트 보기", href: "/projects", type: "PROJECT" }
};

export const disclosureLabels: Record<ArticleDisclosure, string | null> = {
  EDITORIAL: null,
  SPONSORED: "광고·협찬",
  PRESS_RELEASE: "보도자료",
  PARTNER_CONTENT: "파트너 콘텐츠"
};
