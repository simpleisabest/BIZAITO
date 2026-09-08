import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminNavigation } from "@/config/admin/navigation";
import { requireAdminShellAccess } from "@/lib/admin/authorization";
import { getAdminPresentationContext } from "@/lib/admin/presentation";

export const metadata: Metadata = {
  title: "Admin Control Center",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const context = await requireAdminShellAccess();
  const presentation = getAdminPresentationContext(context);
  const navigation = getAdminNavigation(context);

  return (
    <AdminShell
      navigation={navigation}
      roleLabel={presentation.roleLabel}
      centerLabel={presentation.centerLabel}
    >
      {children}
    </AdminShell>
  );
}
