import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommunityHome } from "@/components/community/community-home";
import { CommunityViewTracker } from "@/components/community/community-view-tracker";
import { normalizeLocale } from "@/lib/i18n/config";
export const metadata:Metadata={title:"비즈니스 광장",description:"사업 현장의 실제 문제와 검증된 해결 흐름을 찾는 BIZAITO Community"};
export default async function CommunityPage({params}:{params:Promise<{locale:string}>}){if(!normalizeLocale((await params).locale))notFound();return <main className="community-page min-w-0 bg-slate-50"><CommunityViewTracker/><CommunityHome/></main>}
