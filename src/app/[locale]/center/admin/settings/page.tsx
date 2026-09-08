import { CenterSettingsPresentation } from "@/components/center/center-settings-presentation";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";
import { getCenterAdminModel } from "@/lib/center/admin-data";
export default async function Page({ params }: PageProps<"/[locale]/center/admin/settings">) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  const { center } = await getCenterAdminModel();
  return <CenterSettingsPresentation locale={locale} center={center} />;
}
