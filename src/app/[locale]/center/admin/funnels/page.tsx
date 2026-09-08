import { CenterFunnelsPresentation } from "@/components/center/center-funnels-presentation";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";

export default async function Page({ params }: PageProps<"/[locale]/center/admin/funnels">) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  return <CenterFunnelsPresentation />;
}
