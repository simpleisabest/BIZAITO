import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { searchCapabilities } from "../src/config/capabilities.ts";

const read = (path) => fs.readFileSync(path, "utf8");
const registry = read("src/config/capabilities.ts");
const verticals = read("src/config/business-verticals.ts");
const preview = read("src/components/business/vertical-business-preview.tsx");
const launcher = read("src/components/member/smart-launcher.tsx");

test("Network and Web3 are registered as truthful preview entry points", () => {
  for (const id of ["network_business", "web3_business"]) assert.match(registry, new RegExp(`id:\"${id}\"`));
  for (const phrase of ["판매 조직을 관리하고 싶어요", "파트너 교육을 하고 싶어요", "Web3 프로젝트를 홍보하고 싶어요", "코인 프로젝트 뉴스를 모아줘"]) assert.match(registry, new RegExp(phrase));
  assert.match(registry, /Wallet\/Token\/On-chain 미구현/);
  assert.match(registry, /모집수익\/지급엔진 없음/);
});

test("vertical discovery requires explicit domain context", () => {
  assert.equal(searchCapabilities("인천에서 카페 하는데 홍보하고 싶어요.")[0]?.id, "marketing");
  assert.equal(searchCapabilities("Web3 프로젝트를 홍보하고 싶어요.")[0]?.id, "web3_business");
  assert.equal(searchCapabilities("판매 조직을 관리하고 싶어요.")[0]?.id, "network_business");
});

test("verticals reuse existing capability owners instead of duplicate engines", () => {
  for (const id of ["customers", "academy", "content", "marketing", "data", "market", "projects", "news", "blog", "expert"]) assert.match(verticals, new RegExp(`\"${id}\"`));
  assert.match(preview, /capabilities\.find/);
  assert.doesNotMatch(preview, /fetch\(|supabase|wallet|token transaction/i);
});

test("secure and revenue boundaries remain deferred", () => {
  assert.match(verticals, /모집 자체의 수익/);
  assert.match(verticals, /Wallet, Token Transaction, On-chain Transaction/);
  assert.match(preview, /Local Frontend Preview/);
});

test("launcher keeps verticals out of the initial grid and exposes registry behind all features", () => {
  assert.doesNotMatch(registry.match(/launcherInitialCapabilityIds=\[([^\]]+)/)?.[1] ?? "", /network_business|web3_business/);
  assert.match(launcher, /전체 기능 보기/);
  assert.match(launcher, /<AppGrid apps=\{capabilities\}/);
});
