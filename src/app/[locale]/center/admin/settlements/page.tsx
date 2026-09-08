import { CenterCommercePresentation } from "@/components/center/center-commerce-presentation";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";
export default async function Page({ params }: PageProps<"/[locale]/center/admin/settlements">) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  return <CenterCommercePresentation kind="settlements" locale={locale} />;
}
