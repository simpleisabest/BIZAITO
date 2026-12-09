import type { Metadata } from "next";

import { MagazineDirectoryPage, directoryMetadata } from "@/components/news/magazine/magazine-directory-page";

/** /news/life — 생활·지원금 디렉토리. 글 상세(/news/{slug})와 주소가 겹치지 않게 정적 세그먼트로 둔다. */
export const metadata: Metadata = directoryMetadata("life");

export default function LifeDirectoryPage() {
  return <MagazineDirectoryPage categoryId="life" />;
}
