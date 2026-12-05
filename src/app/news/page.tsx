import type { Metadata } from "next";
import { NewsChannelIntro } from "@/components/news/news-channel-intro";
import { SponsorBanner } from "@/components/sponsor/sponsor-banner";
import { NewsPortal } from "@/components/news/news-portal";
import { getReporterWriteAccess } from "@/lib/news/reporter-write-access";

export const metadata: Metadata = {
  title: "BIZAITO NEWS",
  description:
    "전 세계 AI 뉴스와 좋은 SaaS를 소개·비교하는 BIZAITO NEWS. 레이더가 수집하고 검증한 소식을 검색·AI 인용 구조로 전합니다.",
  robots: { index: false, follow: false },
};

export default async function NewsPage() {
  const { allowed } = await getReporterWriteAccess();
  return (
    <>
      <NewsChannelIntro />
      <SponsorBanner slotId="news-top" />
      <NewsPortal canWrite={allowed} />
    </>
  );
}
