import type { SupabaseClient } from "@supabase/supabase-js";

export const googleOAuthScopes = "openid email profile";

export async function startGoogleOAuth(
  supabase: SupabaseClient,
  redirectTo: string,
) {
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      scopes: googleOAuthScopes,
    },
  });
}
