import type { Session } from "@supabase/supabase-js";

export async function syncServerSession(session: Session) {
  const response = await fetch("/auth/session", {
    body: JSON.stringify({
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
    }),
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Server session synchronization failed.");
  }
}
