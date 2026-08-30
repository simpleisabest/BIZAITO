import type { AdminContext } from "@/lib/admin/access-policy";
import type { AdminPermission } from "@/lib/admin/permissions";

export type AdminNavigationItem = Readonly<{
  id: string;
  label: string;
  href: `/admin${string}`;
  icon: AdminNavigationIcon;
  permission: AdminPermission;
  availability: "connected" | "coming_soon";
  priority?: "primary";
}>;

export type AdminNavigationGroup = Readonly<{
  label: string;
  items: readonly AdminNavigationItem[];
}>;

export type AdminNavigationIcon =
  | "overview"
  | "members"
  | "centers"
  | "data"
  | "campaigns"
  | "moderation"
  | "ads"
  | "contracts"
  | "payments"
  | "settlements"
  | "legal"
  | "security"
  | "settings";

const groups = [
  {
    label: "기업 관리",
    items: [
      { id: "corporate-overview", label: "경영 현황", href: "/admin/corporate", icon: "overview", permission: "admin.access", availability: "coming_soon" },
      { id: "investor-reports", label: "투자자 리포트", href: "/admin/investor-reports", icon: "contracts", permission: "finance.read", availability: "coming_soon" },
      { id: "due-diligence", label: "M&A 실사", href: "/admin/due-diligence", icon: "security", permission: "security.read", availability: "coming_soon" },
      { id: "data-room", label: "데이터 룸", href: "/admin/data-room", icon: "data", permission: "security.read", availability: "coming_soon" },
      { id: "corporate-audit", label: "감사 로그", href: "/admin/audit", icon: "legal", permission: "security.read", availability: "coming_soon" },
    ],
  },
  {
    label: "경영 현황",
    items: [
      { id: "dashboard", label: "대시보드", href: "/admin", icon: "overview", permission: "admin.access", availability: "connected" },
    ],
  },
  {
    label: "회원 · 센터 관리",
    items: [
      { id: "members", label: "회원 관리", href: "/admin/members", icon: "members", permission: "members.read", availability: "coming_soon" },
      { id: "centers", label: "센터 관리", href: "/admin/centers", icon: "centers", permission: "roles.manage", availability: "connected", priority: "primary" },
    ],
  },
  {
    label: "데이터 · 캠페인",
    items: [
      { id: "data", label: "데이터 분석", href: "/admin/data", icon: "data", permission: "data.read", availability: "coming_soon" },
      { id: "campaigns", label: "AI 캠페인 스튜디오", href: "/admin/campaigns", icon: "campaigns", permission: "data.read", availability: "connected" },
    ],
  },
  {
    label: "운영 관리",
    items: [
      { id: "moderation", label: "콘텐츠 심사", href: "/admin/moderation", icon: "moderation", permission: "content.moderate", availability: "coming_soon" },
      { id: "ads", label: "광고 관리", href: "/admin/ads", icon: "ads", permission: "content.moderate", availability: "coming_soon" },
    ],
  },
  {
    label: "AI 운영",
    items: [
      { id: "hq-ai-agent", label: "본사 AI 에이전트", href: "/admin/ai-operations", icon: "campaigns", permission: "admin.access", availability: "coming_soon" },
      { id: "center-ai-agents", label: "센터 AI 에이전트", href: "/admin/ai-operations/centers", icon: "centers", permission: "center.read", availability: "coming_soon" },
      { id: "agent-tasks", label: "AI 업무 관리", href: "/admin/ai-operations/tasks", icon: "data", permission: "data.read", availability: "coming_soon" },
      { id: "automation-rules", label: "자동화 규칙", href: "/admin/ai-operations/automation", icon: "settings", permission: "settings.manage", availability: "coming_soon" },
      { id: "ai-reports", label: "AI 리포트", href: "/admin/ai-operations/reports", icon: "contracts", permission: "admin.access", availability: "coming_soon" },
    ],
  },
  {
    label: "성장 관리",
    items: [
      { id: "growth-league", label: "성장 리그", href: "/admin/growth", icon: "members", permission: "members.read", availability: "coming_soon" },
      { id: "center-candidates", label: "센터장 후보", href: "/admin/growth/candidates", icon: "centers", permission: "roles.manage", availability: "coming_soon" },
      { id: "success-stories", label: "성공 사례", href: "/admin/growth/stories", icon: "campaigns", permission: "members.read", availability: "coming_soon" },
    ],
  },
  {
    label: "비즈니스 관리",
    items: [
      { id: "contracts", label: "계약 관리", href: "/admin/contracts", icon: "contracts", permission: "finance.read", availability: "coming_soon" },
      { id: "payments", label: "결제 관리", href: "/admin/payments", icon: "payments", permission: "finance.read", availability: "coming_soon" },
      { id: "settlements", label: "정산 관리", href: "/admin/settlements", icon: "settlements", permission: "finance.read", availability: "coming_soon" },
    ],
  },
  {
    label: "거버넌스",
    items: [
      { id: "legal", label: "법률 · 동의 관리", href: "/admin/legal", icon: "legal", permission: "legal.manage", availability: "coming_soon" },
      { id: "security", label: "보안 관리", href: "/admin/security", icon: "security", permission: "security.read", availability: "coming_soon" },
    ],
  },
  {
    label: "시스템",
    items: [
      { id: "settings", label: "시스템 설정", href: "/admin/settings", icon: "settings", permission: "settings.manage", availability: "coming_soon" },
    ],
  },
] as const satisfies readonly AdminNavigationGroup[];

export function getAdminNavigation(context: AdminContext): AdminNavigationGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => context.permissions.includes(item.permission)),
    }))
    .filter((group) => group.items.length > 0);
}
