import { CenterPeoplePresentation } from "@/components/center/center-people-presentation";
import { requireCenterAdminRoute } from "@/lib/center/admin-authorization";

export default async function Page({ params }: PageProps<"/[locale]/center/admin/instructors">) {
  const { locale } = await params;
  await requireCenterAdminRoute(locale);
  return <CenterPeoplePresentation kind="consultants" />;
}
