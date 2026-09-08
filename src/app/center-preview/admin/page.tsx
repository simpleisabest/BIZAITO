import { CenterAdminDashboard } from "@/components/center/center-admin-dashboard";
import { CenterAdminShell } from "@/components/center/center-admin-shell";
import type { CenterAdminModel } from "@/lib/center/admin-data";

const previewModel: CenterAdminModel = {
  center: { id: "preview", code: "songdo-center", name: "송도센터", status: "active", type: "partner", region: "인천 송도", manager: "송도센터장" },
  metrics: { members: 0, newMembers: 0, instructors: 0, revenue: 0, settlement: 0, leads: 0, conversion: 0 },
};

export default function Page() {
  return <CenterAdminShell locale="ko" model={previewModel} previewMode><div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800">TEST-ONLY PRESENTATION · 인증 또는 운영 DATA를 만들지 않습니다.</div><CenterAdminDashboard model={previewModel} locale="ko" /></CenterAdminShell>;
}
