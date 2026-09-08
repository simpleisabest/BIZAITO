import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogHub, type BlogView } from "@/components/news/blog-hub";
import { normalizeLocale } from "@/lib/i18n/config";
export const metadata:Metadata={title:"블로그 | BIZAITO 뉴스",description:"글쓰기, 내 글, 관심 글, 구독과 검색을 연결하는 BIZAITO Blog 작업공간입니다.",robots:{index:false,follow:false}};
const views:readonly BlogView[]=["write","mine","saved","subscriptions","search"];
const first=(value:string|string[]|undefined)=>Array.isArray(value)?value[0]??"":value??"";
export default async function BlogHubPage({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{view?:string|string[];q?:string|string[]}>}) { const {locale:raw}=await params; const locale=normalizeLocale(raw); if(!locale)notFound(); const query=await searchParams; const requested=first(query.view) as BlogView; return <div className="phase3-news"><BlogHub locale={locale} view={views.includes(requested)?requested:"write"} query={first(query.q).slice(0,120)}/></div>; }
