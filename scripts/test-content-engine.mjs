import assert from "node:assert/strict";
import test from "node:test";
import { validateContentFormData } from "../src/lib/workspace/content/validation.ts";

const valid = () => { const form = new FormData(); for (const [key, value] of Object.entries({ topic: "생성형 AI 활용", goal: "서비스 가치 설명", audience: "중소기업 대표", format: "blog", language: "ko", length: "medium", idempotencyKey: "request_1234567890" })) form.set(key, value); return form; };

test("valid content input produces the shared request contract", () => {
  const result = validateContentFormData(valid());
  assert.equal(result.ok, true);
  if (result.ok) { assert.equal(result.data.format, "blog"); assert.equal(result.data.language, "ko"); }
});

test("empty required input is rejected", () => {
  const form = valid(); form.set("topic", "");
  const result = validateContentFormData(form);
  assert.equal(result.ok, false);
  if (!result.ok) { assert.equal(result.error.code, "INVALID_INPUT"); assert.ok(result.error.fields?.topic); }
});

test("invalid format and language are rejected", () => {
  const form = valid(); form.set("format", "malformed"); form.set("language", "xx");
  const result = validateContentFormData(form);
  assert.equal(result.ok, false);
  if (!result.ok) { assert.ok(result.error.fields?.format); assert.ok(result.error.fields?.language); }
});

test("unexpected fields are rejected while Next action metadata is ignored", () => {
  const accepted = valid(); accepted.set("$ACTION_ID_example", "internal"); assert.equal(validateContentFormData(accepted).ok, true);
  const rejected = valid(); rejected.set("user_id", "forged"); assert.equal(validateContentFormData(rejected).ok, false);
});

test("length and keyword limits are enforced", () => {
  const form = valid(); form.set("topic", "x".repeat(201)); form.set("keywords", Array.from({ length: 11 }, (_, index) => `k${index}`).join(","));
  const result = validateContentFormData(form); assert.equal(result.ok, false);
  if (!result.ok) { assert.ok(result.error.fields?.topic); assert.ok(result.error.fields?.keywords); }
});
