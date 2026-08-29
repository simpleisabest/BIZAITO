import type { AdminContext } from "@/lib/admin/access-policy";
import type { AdminPermission } from "@/lib/admin/permissions";

export type AdminNavigationItem = Readonly<{
  id: string;
  label: string;
  href: `/admin${string}`;
  icon: AdminNavigationIcon;
  permission: AdminPermission;
  availability: "connected" | "coming_soon";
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
    label: "OVERVIEW",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/admin", icon: "overview", permission: "admin.access", availability: "connected" },
    ],
  },
  {
    label: "CUSTOMERS",
    items: [
      { id: "members", label: "Members", href: "/admin/members", icon: "members", permission: "members.read", availability: "coming_soon" },
      { id: "centers", label: "Centers", href: "/admin/centers", icon: "centers", permission: "roles.manage", availability: "coming_soon" },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { id: "data", label: "DATA", href: "/admin/data", icon: "data", permission: "data.read", availability: "coming_soon" },
      { id: "campaigns", label: "AI Campaign Studio", href: "/admin/campaigns", icon: "campaigns", permission: "data.read", availability: "connected" },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { id: "moderation", label: "Moderation", href: "/admin/moderation", icon: "moderation", permission: "content.moderate", availability: "coming_soon" },
      { id: "ads", label: "Advertising", href: "/admin/ads", icon: "ads", permission: "content.moderate", availability: "coming_soon" },
    ],
  },
  {
    label: "BUSINESS",
    items: [
      { id: "contracts", label: "Contracts", href: "/admin/contracts", icon: "contracts", permission: "finance.read", availability: "coming_soon" },
      { id: "payments", label: "Payments", href: "/admin/payments", icon: "payments", permission: "finance.read", availability: "coming_soon" },
      { id: "settlements", label: "Settlements", href: "/admin/settlements", icon: "settlements", permission: "finance.read", availability: "coming_soon" },
    ],
  },
  {
    label: "GOVERNANCE",
    items: [
      { id: "legal", label: "Legal & Consent", href: "/admin/legal", icon: "legal", permission: "legal.manage", availability: "coming_soon" },
      { id: "security", label: "Security", href: "/admin/security", icon: "security", permission: "security.read", availability: "coming_soon" },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { id: "settings", label: "Settings", href: "/admin/settings", icon: "settings", permission: "settings.manage", availability: "coming_soon" },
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

