import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function isActiveMember() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return false;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("account_status")
      .eq("id", data.user.id)
      .maybeSingle();

    return !profileError && profile?.account_status === "active";
  } catch {
    return false;
  }
}
