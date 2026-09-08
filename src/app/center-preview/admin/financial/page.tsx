import { CenterAdminShell } from "@/components/center/center-admin-shell";
import { CenterCommercePresentation } from "@/components/center/center-commerce-presentation";
import type { CenterAdminModel } from "@/lib/center/admin-data";

const previewModel: CenterAdminModel = {
  center: { id: "test-only", code: "long-commerce-center-code-for-wrapping", name: "매우 긴 Commerce 센터 표시명을 확인하는 TEST-ONLY PRESENTATION", status: "READ ONLY", type: "test-only", region: null, manager: null },
  metrics: { members: 0, newMembers: 0, instructors: 0, revenue: 0, settlement: 0, leads: 0, conversion: 0 },
};

export default function Page() {
  return <CenterAdminShell locale="ko" model={previewModel} previewMode><div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-bold text-amber-900">TEST-ONLY PRESENTATION · 실제 거래·금액·고객·권한 fixture가 없습니다.</div><CenterCommercePresentation kind="financial" locale="ko" /></CenterAdminShell>;
}
