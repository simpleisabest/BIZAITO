import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { isValidOrganizationInviteCode, organizationSignupPath, organizationTypes } from "../src/lib/organizations/foundation.ts";

test("organization lookup supports the approved extensible type set", () => { assert.equal(organizationTypes.length, 8); assert.ok(organizationTypes.includes("OTHER")); });
test("invite codes fail closed", () => { assert.equal(isValidOrganizationInviteCode("ORG-AB12CD34"), true); for (const value of ["", "ORG-DEMO001", "../admin", "ORG-AB12CD3!"]) assert.equal(isValidOrganizationInviteCode(value), false); });
test("anonymous application resumes only through the existing signup route", () => { const path = organizationSignupPath("ko"); assert.ok(path.startsWith("/signup?next=")); assert.ok(decodeURIComponent(path).includes("/ko/organizations?apply=1")); });
test("proposal enables RLS and denies cross-organization mutation", () => { const sql = fs.readFileSync(new URL("../supabase/proposals/20260901123000_create_organization_foundation.sql", import.meta.url), "utf8"); assert.match(sql, /enable row level security/g); assert.match(sql, /organization_id/); assert.match(sql, /auth\.uid\(\)/); assert.match(sql, /security definer[\s\S]*set search_path = ''/i); assert.doesNotMatch(sql, /to\s+anon\s+using\s*\(true\)/i); assert.match(sql, /revoke all/i); });
test("organization admin route fails closed before authority exists", () => { const source = fs.readFileSync(new URL("../src/app/[locale]/organization/admin/page.tsx", import.meta.url), "utf8"); assert.match(source, /notFound\(\)/); assert.doesNotMatch(source, /getCurrentMemberAccess|user_roles|Super Admin/i); });
