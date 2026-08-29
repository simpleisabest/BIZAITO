const NAVER_AUTHORIZE = "https://nid.naver.com/oauth2.0/authorize";
const NAVER_TOKEN = "https://nid.naver.com/oauth2.0/token";
const NAVER_USERINFO = "https://openapi.naver.com/v1/nid/me";

export type NaverProfile = {
  providerUserId: string;
  email?: string;
  displayName?: string;
  nickname?: string;
  avatarUrl?: string;
};

export function naverAuthorizeUrl(input: { state: string; redirectUri: string }) {
  const url = new URL(NAVER_AUTHORIZE);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", requiredEnv("SUPABASE_AUTH_EXTERNAL_NAVER_CLIENT_ID"));
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("state", input.state);
  return url;
}

export async function exchangeNaverCode(code: string, state: string, redirectUri: string): Promise<{ access_token: string }> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: requiredEnv("SUPABASE_AUTH_EXTERNAL_NAVER_CLIENT_ID"),
    client_secret: requiredEnv("SUPABASE_AUTH_EXTERNAL_NAVER_CLIENT_SECRET"),
    code,
    state,
    redirect_uri: redirectUri,
  });
  const response = await fetch(NAVER_TOKEN, { method: "POST", body, cache: "no-store" });
  if (!response.ok) throw new Error(`NAVER_TOKEN_HTTP_${response.status}`);
  const payload = (await response.json()) as { access_token?: string; id_token?: string };
  if (!payload.access_token) throw new Error("NAVER_ACCESS_TOKEN_MISSING");
  return { access_token: payload.access_token };
}

export async function fetchNaverProfile(accessToken: string): Promise<NaverProfile> {
  const response = await fetch(NAVER_USERINFO, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`NAVER_USERINFO_HTTP_${response.status}`);
  const payload = (await response.json()) as { response?: Record<string, unknown> };
  const profile = payload.response;
  const providerUserId = typeof profile?.id === "string" ? profile.id : "";
  if (!providerUserId) throw new Error("NAVER_PROFILE_ID_MISSING");
  return {
    providerUserId,
    email: stringValue(profile?.email),
    displayName: stringValue(profile?.name),
    nickname: stringValue(profile?.nickname),
    avatarUrl: stringValue(profile?.profile_image),
  };
}

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name}_MISSING`);
  return value;
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}
