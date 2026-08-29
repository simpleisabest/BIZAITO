import "server-only";

import { getCurrentMemberAccess } from "@/lib/auth/member-access";

export async function isActiveMember() {
  try {
    return (await getCurrentMemberAccess()).status === "active";
  } catch {
    return false;
  }
}
