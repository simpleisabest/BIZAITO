import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminNavigation } from "@/config/admin/navigation";
import type { AdminContext } from "@/lib/admin/access-policy";
import { adminPermissions } from "@/lib/admin/permissions";

export const metadata: Metadata = {
  title: "Local Admin UI Preview",
  robots: { index: false, follow: false, noarchive: true },
};

const previewContext: AdminContext = {
  userId: "00000000-0000-4000-8000-000000000000",
  accountStatus: "active",
  roles: ["super_admin"],
  permissions: adminPermissions,
};

export default function AdminPreviewLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <AdminShell
      navigation={getAdminNavigation(previewContext)}
      roleLabel="데모 최고 관리자"
      centerLabel="로컬 미리보기 · 데이터베이스 미연결"
      routeBase="/admin-preview"
    >
      <div role="status" className="mb-5 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-center text-xs font-semibold tracking-[0.14em] text-neutral-700">
        로컬 UI 미리보기 · 데모 데이터
      </div>
      {children}
    </AdminShell>
  );
}
