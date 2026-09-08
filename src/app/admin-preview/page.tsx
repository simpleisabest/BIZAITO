import Link from "next/link";

import { AdminDashboardPresentation } from "@/app/admin/page";
import { AdminReporterRewardPreview } from "@/components/admin/admin-reporter-reward-preview";

export default function AdminPreviewPage() {
  return <><h1 className="sr-only">BIZAITO 관리자 대시보드 로컬 Preview</h1><div className="mb-5 flex justify-end"><Link className="interactive-button inline-flex min-h-11 items-center rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white" href="/admin-preview/business-os">Premium Business OS Control Center</Link></div><AdminDashboardPresentation /><AdminReporterRewardPreview /></>;
}
