import type { Metadata } from "next";

import { MagazineDirectoryPage, directoryMetadata } from "@/components/news/magazine/magazine-directory-page";

/** /news/marketing — 마케팅·검색·전환 디렉토리. 글 상세(/news/{slug})와 주소가 겹치지 않게 정적 세그먼트로 둔다. */
export const metadata: Metadata = directoryMetadata("marketing");

export default function MarketingDirectoryPage() {
  return <MagazineDirectoryPage categoryId="marketing" />;
}
