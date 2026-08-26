import type { SupabaseClient } from "@supabase/supabase-js";

import { startSocialOAuth } from "./providers";

export const googleOAuthScopes = "openid email profile";

export function startGoogleOAuth(supabase: SupabaseClient, redirectTo: string) {
  return startSocialOAuth(supabase, "google", redirectTo);
}
