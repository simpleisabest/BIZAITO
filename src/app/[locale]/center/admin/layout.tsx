import type { Metadata } from "next";

import { CenterAdminShell } from "@/components/center/center-admin-shell";
import { getCenterAdminModel } from "@/lib/center/admin-data";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";

export const metadata: Metadata = { title: "Center Admin | BIZAITO", robots: { index: false, follow: false, noarchive: true } };

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  const model = await getCenterAdminModel();
  return <CenterAdminShell locale={locale} model={model}>{children}</CenterAdminShell>;
}
