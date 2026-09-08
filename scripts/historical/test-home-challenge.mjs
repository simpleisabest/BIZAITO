import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const home = await readFile("src/app/page.tsx", "utf8");
const preview = await readFile("src/app/challenge-preview/[type]/page.tsx", "utf8");

test("home challenge uses the approved Korean labels", () => {
  assert.match(home, /지금 도전하세요/);
  for (const label of ["센터장", "강사", "기자단"]) assert.match(home, new RegExp(label));
});

test("home challenge entries are independent safe preview links", () => {
  for (const path of ["/challenge-preview/center-manager", "/challenge-preview/instructor", "/challenge-preview/journalist"]) {
    assert.match(home, new RegExp(path.replaceAll("/", "\\/")));
  }
  assert.doesNotMatch(home, /onClick|mutation|supabase/i);
});

test("home challenge remains responsive without horizontal overflow", () => {
  assert.match(home, /grid max-w-4xl gap-3 sm:grid-cols-3/);
  assert.match(home, /min-h-24/);
  assert.match(preview, /min-h-11/);
});
