import type{Metadata}from "next";import {AutomationFrontendShell}from "@/components/automation/automation-frontend-shell";import {requireMemberSession}from "@/lib/member/member-center";
export const metadata:Metadata={title:"자동화 | MY BIZAITO",description:"목표, 미리보기, 승인과 결과가 보이는 자동화 Frontend Preview",robots:{index:false,follow:false}};
export default async function AutomationPage(){await requireMemberSession("/my/automation");return <AutomationFrontendShell/>}
