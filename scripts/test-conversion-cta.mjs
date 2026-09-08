import assert from "node:assert/strict";
import test from "node:test";

import { getConversionCta, getRelatedService, inferConversionContext } from "../src/lib/conversion/cta-engine.ts";

test("anonymous NEWS uses signup conversion without misleading claims", () => {
  const cta = getConversionCta("ANONYMOUS", "NEWS");
  assert.equal(cta.primaryHref, "/signup");
  assert.match(cta.headline, /뉴스/);
  assert.doesNotMatch(`${cta.headline} ${cta.description}`, /수익|보장/);
});

test("authenticated audiences never receive a signup primary CTA", () => {
  for (const audience of ["FREE", "STARTER", "PRO", "BUSINESS", "CENTER"]) {
    assert.notEqual(getConversionCta(audience, "NEWS").primaryHref, "/signup");
  }
});

test("page context and category mappings are deterministic", () => {
  assert.equal(inferConversionContext("/ko/news/article"), "NEWS");
  assert.equal(inferConversionContext("/data"), "DATA");
  assert.equal(getRelatedService("AI BUSINESS").href, "/center-preview");
  assert.equal(getRelatedService("AI COMPUTING").href, "/academy");
});
