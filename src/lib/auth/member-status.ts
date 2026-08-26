import "server-only";

import { getStoredConsentState } from "@/lib/auth/consent-store";
import { createClient } from "@/lib/supabase/server";

export async function isActiveMember() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return false;
    }

    const consentState = await getStoredConsentState(supabase);
    return (
      consentState.data?.accountStatus === "active" &&
      consentState.data.configurationReady &&
      consentState.data.requiredConsentCurrent &&
      !consentState.data.reconsentRequired
    );
  } catch {
    return false;
  }
}
