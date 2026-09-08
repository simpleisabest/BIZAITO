import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrganizationLanding } from "@/components/organizations/organization-landing";
import { OrganizationInviteFoundation } from "@/components/organizations/organization-invite-foundation";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { normalizeLocale, supportedLocales } from "@/lib/i18n/config";

export const metadata: Metadata = { title: "협회 · 단체 · 모임", description: "회원관리·소통·교육·DATA·CRM을 연결하는 BIZAITO 조직 운영 foundation" };
export function generateStaticParams() { return supportedLocales.map(locale => ({ locale })); }
export default async function OrganizationsPage({ params }: { params: Promise<{ locale: string }> }) { const locale = normalizeLocale((await params).locale); if (!locale) notFound(); const access = await getCurrentMemberAccess().catch(() => ({ status: "unauthenticated" as const })); return <><OrganizationLanding locale={locale} authenticated={access.status === "active"} /><OrganizationInviteFoundation /></>; }
