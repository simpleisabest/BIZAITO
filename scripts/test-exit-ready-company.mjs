import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const files = {
  standard: "docs/project-reference/BIZAITO_EXIT_READY_COMPANY_STANDARD.md",
  assets: "docs/exit-readiness/ASSET_INVENTORY.md",
  room: "docs/exit-readiness/DATA_ROOM_INDEX.md",
  kpi: "docs/exit-readiness/KPI_DICTIONARY.md",
  checklist: "docs/exit-readiness/DUE_DILIGENCE_CHECKLIST.md",
  report: "docs/exit-readiness/EXIT_READY_BASELINE_AND_GAP_REPORT.md",
};

const docs = Object.fromEntries(
  await Promise.all(Object.entries(files).map(async ([key, path]) => [key, await readFile(path, "utf8")])),
);

test("standard forbids unsupported exit-readiness claims", () => {
  for (const marker of ["UNKNOWN", "MISSING", "NOT VERIFIED", "secret", "TRANSFERABLE"]) {
    assert.match(docs.standard, new RegExp(marker, "i"));
  }
});

test("data room contains all twenty canonical sections", () => {
  for (let section = 1; section <= 20; section += 1) {
    assert.match(docs.room, new RegExp(`\\| ${String(section).padStart(2, "0")} \\|`));
  }
  assert.match(docs.room, /access(?:\/refresh)? tokens?/i);
  assert.match(docs.room, /external sharing requires explicit approval/i);
});

test("asset inventory tracks ownership, license and transferability without secrets", () => {
  for (const field of ["Legal owner/account", "License/contract", "Transferability"]) {
    assert.match(docs.assets, new RegExp(field, "i"));
  }
  assert.match(docs.assets, /Never record credentials/);
});

test("KPI definitions reject fabricated values and preserve revenue boundaries", () => {
  assert.match(docs.kpi, /VALUES NOT POPULATED/);
  assert.match(docs.kpi, /Subscription excluded/);
  assert.match(docs.kpi, /VISITOR.*FREE_VALUE.*BUSINESS/s);
});

test("baseline records material gaps and safety boundaries", () => {
  for (const marker of [
    "not yet Exit Ready",
    "README is create-next-app template",
    "Recovery Readiness: REVIEW REQUIRED",
    "REMOTE DB: UNCHANGED",
    "PRODUCTION: UNTOUCHED",
  ]) {
    assert.match(docs.report, new RegExp(marker, "i"));
  }
});

test("due diligence checklist covers transfer-critical domains", () => {
  for (const marker of ["Corporate", "Product and technology", "Data, privacy and security", "Revenue, finance and tax", "Founder absence"]) {
    assert.match(docs.checklist, new RegExp(marker, "i"));
  }
});
