import { CenterAdminShell } from "@/components/center/center-admin-shell";
import { CenterPeoplePresentation } from "@/components/center/center-people-presentation";
import type { CenterAdminModel } from "@/lib/center/admin-data";

const presentationModel: CenterAdminModel = {
  center: { id: "test-only", code: "long-center-label", name: "긴 센터 표시명을 확인하는 TEST-ONLY PRESENTATION", status: "unavailable", type: "presentation", region: "DATA 연결 전", manager: "권한 없음" },
  metrics: { members: 0, newMembers: 0, instructors: 0, revenue: 0, settlement: 0, leads: 0, conversion: 0 },
};

export default function Page() {
  return <CenterAdminShell locale="ko" model={presentationModel} previewMode><div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800">TEST-ONLY PRESENTATION · 인증, 사람 또는 개인정보 fixture를 만들지 않습니다.</div><CenterPeoplePresentation kind="consultants" /></CenterAdminShell>;
}
