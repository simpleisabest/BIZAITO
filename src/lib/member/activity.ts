import type { SupabaseClient } from "@supabase/supabase-js";

export type MemberActivity = { id: string; event_type: string; occurred_at: string; source: string };

export async function recordMemberActivity(
  supabase: SupabaseClient,
  eventType: "signup_completed" | "profile_updated" | "consent_changed" | "login" | "logout",
  dedupeKey: string,
  source: "system" | "auth" | "profile" | "consent",
  metadata: Record<string, string> = {},
) {
  return supabase.rpc("record_member_activity", {
    dedupe_key_value: dedupeKey,
    event_type_value: eventType,
    metadata_value: metadata,
    source_value: source,
  });
}
