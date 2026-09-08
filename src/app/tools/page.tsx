import type { Metadata } from "next";
import { FreeToolDiscovery } from "@/components/discovery/capability-command";
export const metadata:Metadata={title:"AI 만들기 | 무료·Preview 도구",description:"목적에 맞는 BIZAITO 무료·Preview 도구를 찾습니다."};
export default function ToolsPage(){return <main className="phase4-tools min-h-[70dvh] bg-neutral-50"><FreeToolDiscovery /></main>}
