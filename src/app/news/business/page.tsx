import type { Metadata } from "next";

import { MagazineDirectoryPage, directoryMetadata } from "@/components/news/magazine/magazine-directory-page";

/** /news/business — 1인 창업·수익화 디렉토리. 글 상세(/news/{slug})와 주소가 겹치지 않게 정적 세그먼트로 둔다. */
export const metadata: Metadata = directoryMetadata("business");

export default function BusinessDirectoryPage() {
  return <MagazineDirectoryPage categoryId="business" />;
}
