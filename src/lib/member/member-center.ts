import "server-only";

import { redirect } from "next/navigation";

import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { getConsentGatePath } from "@/lib/auth/post-auth-redirect";
import { createClient } from "@/lib/supabase/server";

export async function requireMemberSession(nextPath = "/my") {
  const access = await getCurrentMemberAccess();
  if (access.status === "unauthenticated") redirect(`/login?reason=session_required&next=${encodeURIComponent(nextPath)}`);
  if (access.status === "configuration_error") redirect("/auth/error?reason=consent_storage_required");
  if (access.status === "restricted") redirect("/auth/error?reason=account_restricted");
  if (access.status === "consent_required") {
    if (!access.provider) redirect("/auth/error?reason=provider_mismatch");
    redirect(getConsentGatePath(access.provider, nextPath));
  }

  const supabase = await createClient();
  return { supabase, user: access.user };
}

export async function getMemberCenterSnapshot() {
  const { supabase, user } = await requireMemberSession();
  await supabase.rpc("ensure_member_financial_foundation");

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const [profileResult, referralProfileResult, referralsResult, balanceResult, monthCreditResult, activityResult] =
    await Promise.all([
      supabase.from("profiles").select("display_name, username, avatar_path, bio, account_status, created_at").eq("id", user.id).maybeSingle(),
      supabase.from("referral_profiles").select("referral_code, level_id, status").eq("user_id", user.id).maybeSingle(),
      supabase.from("referrals").select("status").eq("referrer_user_id", user.id),
      supabase.rpc("get_credit_balance"),
      supabase.from("credit_transactions").select("amount").eq("user_id", user.id).eq("status", "confirmed").not("referral_id", "is", null).gte("created_at", monthStart.toISOString()),
      supabase.from("member_activity_events").select("id,event_type,occurred_at,source").eq("user_id", user.id).order("occurred_at", { ascending: false }).limit(8),
    ]);

  const profile = profileResult.data;
  const profileFields = [profile?.display_name, profile?.username, profile?.avatar_path, profile?.bio];
  const completedFields = profileFields.filter((value) => typeof value === "string" && value.trim()).length;
  const referrals = referralsResult.data ?? [];

  return {
    accountStatus: profile?.account_status ?? null,
    activeReferralCount: referrals.filter((item) => item.status === "active").length,
    availableCredit: Number(balanceResult.data ?? 0),
    displayName: profile?.display_name?.trim() || null,
    joinedAt: profile?.created_at ?? user.created_at,
    monthlyReferralCredit: (monthCreditResult.data ?? []).reduce((sum, item) => sum + Number(item.amount), 0),
    profileCompletion: Math.round((completedFields / profileFields.length) * 100),
    qualifiedReferralCount: referrals.filter((item) => ["qualified", "active"].includes(item.status)).length,
    referralCode: referralProfileResult.data?.referral_code ?? null,
    referralCount: referrals.length,
    recentActivities: activityResult.data ?? [],
    user,
  };
}
