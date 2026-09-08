import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("token refresh relies on Supabase SSR cookie persistence without duplicate session POST", async () => {
  const [continuity, client, proxy] = await Promise.all([
    readFile("src/components/auth/session-continuity.tsx", "utf8"),
    readFile("src/lib/supabase/client.ts", "utf8"),
    readFile("src/lib/supabase/proxy.ts", "utf8"),
  ]);
  assert.match(client, /createBrowserClient/);
  assert.match(client, /autoRefreshToken: true/);
  assert.match(client, /persistSession: true/);
  assert.match(continuity, /TOKEN_REFRESHED/);
  assert.doesNotMatch(continuity, /syncServerSession|fetch\(["']\/auth\/session/);
  assert.match(proxy, /supabase\.auth\.getClaims\(\)/);
});

test("login and signup rely on one browser cookie writer", async () => {
  for (const path of ["src/components/auth/email-login-form.tsx", "src/components/auth/signup-form.tsx"]) {
    const source = await readFile(path, "utf8");
    assert.doesNotMatch(source, /syncServerSession|\/auth\/session/, path);
    assert.match(source, /window\.location\.assign\(/, path);
  }
  const client = await readFile("src/lib/supabase/client.ts", "utf8");
  assert.match(client, /isSingleton: true/);
});

test("proxy does not redirect Home or create a redirect loop", async () => {
  const proxy = await readFile("src/proxy.ts", "utf8");
  assert.doesNotMatch(proxy, /redirect\(/);
  assert.match(proxy, /return updateSession\(request\)/);
});
