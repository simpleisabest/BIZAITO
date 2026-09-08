import { communityItems } from "@/lib/community/catalog";

export const bizFeedFilters = ["전체", "뉴스", "커뮤니티", "마켓", "Opportunity"] as const;
export type BizFeedFilter = (typeof bizFeedFilters)[number];
export type BizFeedKind = Exclude<BizFeedFilter, "전체">;
export type BizFeedItem = Readonly<{ id: string; kind: BizFeedKind; title: string; summary: string; href: string; meta: string; status?: string; authorUserId?: string }>;

export function canPromoteContent(item: BizFeedItem, viewerUserId?: string | null) {
  return Boolean(viewerUserId && item.authorUserId && viewerUserId === item.authorUserId);
}

const communityFeed: BizFeedItem[] = communityItems.map((item) => ({ id: item.id, kind: "커뮤니티", title: item.title, summary: item.summary, href: `/ko/community/${item.slug}`, meta: `${item.authorLabel} · ${item.category}`, status: item.solved ? "해결됨" : undefined }));
const routeAdapters: BizFeedItem[] = [
  { id: "NEWS-FOUNDATION", kind: "뉴스", title: "AI와 비즈니스의 뉴스·인사이트", summary: "검증 상태와 출처를 구분해 현재 NEWS 허브에서 확인합니다.", href: "/news", meta: "BIZAITO NEWS · DEMO 경계 유지", status: "NEWS" },
  { id: "MARKET-FOUNDATION", kind: "마켓", title: "상품보다 고객 문제와 품질 근거부터", summary: "실제 상품 데이터가 연결되기 전에는 인기·판매량·예상수익을 만들지 않습니다.", href: "/market", meta: "PARTNER MARKET · PREVIEW", status: "준비 중" },
  { id: "OPPORTUNITY-FOUNDATION", kind: "Opportunity", title: "내게 필요한 사업기회 유형 찾기", summary: "기회를 과장해 추천하지 않고 기존 Opportunity Maker에서 목적부터 확인합니다.", href: "/opportunity-maker", meta: "OPPORTUNITY MAKER · PREVIEW", status: "Foundation" },
];

export const bizFeedItems: readonly BizFeedItem[] = [...communityFeed, ...routeAdapters];
