import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { searchCapabilities } from "../src/config/capabilities.ts";

const read = (path) => fs.readFileSync(path, "utf8");
const registry = read("src/config/capabilities.ts");
const config = read("src/config/digital-ownership.ts");
const preview = read("src/components/business/digital-ownership-preview.tsx");
const web3 = read("src/config/business-verticals.ts");

test("NFT questions route only with explicit digital ownership context", () => {
  for (const phrase of ["NFT 프로젝트를 시작하고 싶어요", "NFT 컬렉션을 홍보하고 싶어요", "NFT 시장을 분석해줘", "NFT 프로젝트 홈페이지를 만들어줘", "NFT 뉴스를 보고 싶어요", "NFT Creator를 찾고 싶어요"]) assert.equal(searchCapabilities(phrase)[0]?.id, "nft_digital_ownership");
  assert.equal(searchCapabilities("새 프로젝트를 시작하고 싶어요").some((item) => item.id === "nft_digital_ownership"), false);
});

test("NFT preview composes existing source owners", () => {
  for (const id of ["projects", "expert", "site_preview", "blog", "news", "content", "marketing", "data", "academy", "market"]) assert.match(config, new RegExp(`\"${id}\"`));
  assert.match(preview, /capabilities\.find/);
  assert.match(web3, /"nft_digital_ownership"/);
  assert.doesNotMatch(preview, /fetch\(|supabase/i);
});

test("secure web3 and custody remain non-executable", () => {
  for (const boundary of ["Wallet Connection", "Mint", "Smart Contract Deployment", "Buy / Sell", "On-chain Transaction", "Asset / Token Transfer"]) assert.match(config, new RegExp(boundary.replace("/", "\\/")));
  assert.match(preview, /ISOLATED \/ DEFERRED/);
  assert.match(preview, /Private Key/);
  assert.doesNotMatch(preview, /onClick|server action|wallet adapter|contract address/i);
});

test("NFT stays out of the default launcher grid", () => {
  const initialIds = registry.match(/launcherInitialCapabilityIds=\[([^\]]+)/)?.[1] ?? "";
  assert.doesNotMatch(initialIds, /nft_digital_ownership/);
});
