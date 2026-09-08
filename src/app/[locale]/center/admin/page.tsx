import { CenterAdminDashboard } from "@/components/center/center-admin-dashboard";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";
import { getCenterAdminModel } from "@/lib/center/admin-data";

export default async function Page({ params }: PageProps<"/[locale]/center/admin">) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  const model = await getCenterAdminModel();
  return <CenterAdminDashboard model={model} locale={locale} />;
}
