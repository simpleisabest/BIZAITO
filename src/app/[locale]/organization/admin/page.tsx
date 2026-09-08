import { notFound } from "next/navigation";
import { normalizeLocale } from "@/lib/i18n/config";

export default async function OrganizationAdminFoundationPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!normalizeLocale((await params).locale)) notFound();
  // No organization-manager authority source exists before the proposal is approved.
  // Deny the entire console route rather than inferring authority from membership or platform roles.
  notFound();
}
