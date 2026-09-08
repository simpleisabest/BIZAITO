import { CenterAdminShell } from "@/components/center/center-admin-shell";
import { CenterSettingsPresentation } from "@/components/center/center-settings-presentation";
import type { CenterAdminModel } from "@/lib/center/admin-data";

const previewModel: CenterAdminModel = {
  center: { id: "test-only", code: "very-long-public-center-path-for-wrapping-verification", name: "매우 긴 센터 표시명을 확인하는 TEST-ONLY CENTER PRESENTATION", status: "READ ONLY", type: "test-only", region: "검증용 장문 지역 표시 · 실제 센터 DATA 아님", manager: "권한 없음" },
  metrics: { members: 0, newMembers: 0, instructors: 0, revenue: 0, settlement: 0, leads: 0, conversion: 0 },
};

export default function Page() {
  return <CenterAdminShell locale="ko" model={previewModel} previewMode><div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800">TEST-ONLY PRESENTATION · Auth, 실제 Center DATA 또는 민감정보 fixture를 만들지 않습니다.</div><CenterSettingsPresentation locale="ko" center={previewModel.center} /></CenterAdminShell>;
}
