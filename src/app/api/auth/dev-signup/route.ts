import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ ok: false, error: "not_available" }, { status: 404 });
  }

  if (!isLoopbackRequest(request)) {
    return NextResponse.json({ ok: false, error: "not_available" }, { status: 404 });
  }

  const requestOrigin = request.headers.get("origin");
  const expectedOrigin = getExpectedOrigin(request);
  if (requestOrigin && requestOrigin !== expectedOrigin) {
    return NextResponse.json({ ok: false, error: "invalid_origin" }, { status: 403 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }

  const email = typeof payload === "object" && payload !== null && "email" in payload
    ? payload.email
    : undefined;
  const password = typeof payload === "object" && payload !== null && "password" in payload
    ? payload.password
    : undefined;

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || password.length < 8) {
    return NextResponse.json({ ok: false, error: "invalid_credentials" }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
    });

    if (error) {
      if (process.env.NODE_ENV === "development") {
        console.info("[dev-signup] admin createUser diagnostic", {
          status: error.status ?? null,
          code: error.code ?? null,
          name: error.name ?? null,
          message: error.message ?? null,
        });

        return NextResponse.json(
          {
            ok: false,
            error: "create_user_failed",
            diagnostic: {
              status: error.status ?? null,
              code: error.code ?? null,
              name: error.name ?? null,
              message: error.message ?? null,
            },
          },
          { status: 400 },
        );
      }

      return NextResponse.json({ ok: false, error: "create_user_failed" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "configuration" }, { status: 500 });
  }
}

function getExpectedOrigin(request: Request) {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return configuredSiteUrl ? new URL(configuredSiteUrl).origin : new URL(request.url).origin;
}

function isLoopbackRequest(request: Request) {
  try {
    const hostname = new URL(request.url).hostname.toLowerCase();
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  } catch {
    return false;
  }
}
