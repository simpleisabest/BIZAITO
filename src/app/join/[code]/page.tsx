import { JoinInvitationPresentation } from "@/components/organizations/join-invitation-presentation";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { isValidOrganizationInviteCode, normalizeInviteCode } from "@/lib/organizations/foundation";

export default async function OrganizationJoinPage({ params }: PageProps<"/join/[code]">) {
  const code = normalizeInviteCode((await params).code);
  if (!isValidOrganizationInviteCode(code)) {
    return <JoinInvitationPresentation state="INVALID_CODE" code={code} />;
  }

  const access = await getCurrentMemberAccess().catch(() => null);
  return <JoinInvitationPresentation state={access?.status === "unauthenticated" ? "AUTH_REQUIRED" : "BACKEND_UNAVAILABLE"} code={code} />;
}
