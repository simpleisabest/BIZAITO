import type { Metadata } from "next";
import { NewsPortal } from "@/components/news/news-portal";
import { getReporterWriteAccess } from "@/lib/news/reporter-write-access";
export const metadata: Metadata = { title: "BIZAITO NEWS", description: "AI와 비즈니스의 최신 뉴스와 인사이트", robots: { index: false, follow: false } };
export default async function NewsPage() { const { allowed } = await getReporterWriteAccess(); return <NewsPortal canWrite={allowed} />; }
