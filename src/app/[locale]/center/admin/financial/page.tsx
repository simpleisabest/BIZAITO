import { CenterCommercePresentation } from "@/components/center/center-commerce-presentation";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";

export default async function Page({ params }: PageProps<"/[locale]/center/admin/financial">) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  return <CenterCommercePresentation kind="financial" locale={locale} />;
}
