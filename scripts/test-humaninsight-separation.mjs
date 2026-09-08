import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import test from "node:test";

const forbiddenProductReference = /human[ -]?insight|휴먼[ -]?인사이트|human os|human intelligence/i;

async function collectFiles(root, extensions) {
  const entries = await readdir(root, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) files.push(...(await collectFiles(path, extensions)));
    else if (extensions.has(extname(entry.name))) files.push(path);
  }
  return files;
}

test("BIZAITO product source and configuration contain no HumanInsight module", async () => {
  const roots = ["src", "config"];
  const files = (await Promise.all(roots.map((root) => collectFiles(root, new Set([".ts", ".tsx", ".js", ".mjs", ".json"]))))).flat();
  for (const path of files) {
    assert.doesNotMatch(await readFile(path, "utf8"), forbiddenProductReference, path);
  }
});

test("BIZAITO database definitions contain no HumanInsight schema or data coupling", async () => {
  const files = await collectFiles("supabase", new Set([".sql"]));
  for (const path of files) {
    assert.doesNotMatch(await readFile(path, "utf8"), forbiddenProductReference, path);
  }
});

test("BIZAITO master plan does not list HumanInsight as a product track", async () => {
  const paths = [
    "PROJECT_PLAN.md",
    "docs/project-reference/MASTER_PRODUCT_VISION.md",
    "docs/project-reference/PROJECT_PLAN_REFERENCE.md",
    "docs/project-reference/MVP_ROADMAP.md",
  ];
  for (const path of paths) {
    assert.doesNotMatch(await readFile(path, "utf8"), forbiddenProductReference, path);
  }
});

test("separation standard fixes default-none and consent integration boundaries", async () => {
  const standard = await readFile("docs/project-reference/BIZAITO_HUMANINSIGHT_COMPLETE_SEPARATION_STANDARD.md", "utf8");
  for (const marker of ["Default integration: `NONE`", "never a BIZAITO module", "USER CONSENT", "Separate database", "do not increase or reduce BIZAITO Master Project progress"]) {
    assert.match(standard, new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  }
});

test("BIZAITO Exit-Ready registers explicitly exclude HumanInsight assets", async () => {
  for (const path of ["docs/exit-readiness/ASSET_INVENTORY.md", "docs/exit-readiness/DATA_ROOM_INDEX.md"]) {
    const content = await readFile(path, "utf8");
    assert.match(content, /HumanInsight/i, path);
    assert.match(content, /exclude|not admitted/i, path);
  }
});
