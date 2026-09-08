import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("production page keeps authorization before presentation and preserves its action", async () => {
  const page = await read("src/app/my/customers/new/page.tsx");
  assert.ok(page.indexOf('requireMemberSession("/my/customers/new")') < page.indexOf("<CustomerCreateForm"));
  assert.match(page, /action=\{createCustomerAction\}/);
  assert.doesNotMatch(page, /auth-bypass|mock-session|searchParams|cookies\(|headers\(/i);
});

test("presentation defines only non-success test states", async () => {
  const source = await read("src/components/customer-365/customer-create-form.tsx");
  for (const state of ["EMPTY_FORM", "VALIDATION_ERROR", "ACTION_UNAVAILABLE", "SUBMITTING", "SUBMIT_FAILURE"]) assert.match(source, new RegExp(`[\"']${state}[\"']`));
  assert.doesNotMatch(source, /[\"']SUCCESS[\"']|등록 완료|생성 완료/);
});

test("test presentation has no backend, identity, or authority imports", async () => {
  const source = await read("src/components/customer-365/customer-create-form.tsx");
  assert.doesNotMatch(source, /@supabase|createClient|auth\.|cookies\(|headers\(|userId|user_id|roleCode|permission|session|tenant/i);
  assert.doesNotMatch(source, /create_crm_customer|\.rpc\(|\.from\(/);
});

test("five fields expose labels, constraints, autocomplete, and error relationships", async () => {
  const source = await read("src/components/customer-365/customer-create-form.tsx");
  for (const name of ["displayName", "company", "source", "email", "phone"]) assert.match(source, new RegExp(`name: [\"']${name}[\"']`));
  for (const value of ["name", "organization", "email", "tel"]) assert.match(source, new RegExp(`autoComplete: [\"']${value}[\"']`));
  assert.match(source, /type: "email"/);
  assert.match(source, /type: "tel"/);
  assert.match(source, /aria-invalid/);
  assert.match(source, /aria-describedby/);
  assert.match(source, /role="alert"/);
});

test("loading, pending, unavailable, failure, and accessibility contracts exist", async () => {
  const [source, loading] = await Promise.all([read("src/components/customer-365/customer-create-form.tsx"), read("src/app/my/customers/new/loading.tsx")]);
  assert.match(source, /useFormStatus/);
  assert.match(source, /aria-busy/);
  assert.match(source, /disabled=\{submitting \|\| unavailable\}/);
  assert.match(source, /min-h-12/);
  assert.match(source, /focus-visible:outline-4/);
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /sr-only/);
});

test("production action re-verifies identity and RPC derives ownership", async () => {
  const [action, sql] = await Promise.all([read("src/app/my/sales/actions.ts"), read("supabase/migrations/20260826213000_create_sales_activity_crm_core.sql")]);
  assert.match(action, /supabase\.auth\.getUser\(\)/);
  assert.doesNotMatch(action, /formData[\s\S]*userId|user_id_value/);
  assert.match(action, /supabase\.rpc\("create_crm_customer"/);
  assert.match(sql, /declare uid uuid := \(select auth\.uid\(\)\)/i);
  assert.match(sql, /values\(uid,/i);
  assert.match(sql, /revoke all on function public\.create_crm_customer[^;]+from public/i);
});
