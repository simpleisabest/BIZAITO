import type { Metadata } from "next";

import { MagazineDirectoryPage, directoryMetadata } from "@/components/news/magazine/magazine-directory-page";

/** /news/ai — AI 실무·자동화 디렉토리. 글 상세(/news/{slug})와 주소가 겹치지 않게 정적 세그먼트로 둔다. */
export const metadata: Metadata = directoryMetadata("ai");

export default function AiDirectoryPage() {
  return <MagazineDirectoryPage categoryId="ai" />;
}
