import assert from "node:assert/strict";
import test from "node:test";

import { createIndexCitation } from "../src/lib/index-world/citation.ts";
import { connectorCanPublish } from "../src/lib/index-world/connectors.ts";
import { findIndexCountry, indexCountryRegistry } from "../src/lib/index-world/countries.ts";
import { indicatorDomains, validateIndicator } from "../src/lib/index-world/indicators.ts";
import { formatIndexDate, formatIndexNumber, indexWorldLocales } from "../src/lib/index-world/locales.ts";
import { validateObservation } from "../src/lib/index-world/observations.ts";
import { validateProvenance } from "../src/lib/index-world/provenance.ts";
import { canPublishQuality, dataQualityStatuses } from "../src/lib/index-world/quality.ts";
import { validateRegion } from "../src/lib/index-world/regions.ts";
import { canonicalIndexUrl, indexCountryPath, parseIndexWorldRoute } from "../src/lib/index-world/routing.ts";
import { buildCountryMetadata, shouldIndexPage } from "../src/lib/index-world/seo.ts";
import { createIndexShareContract } from "../src/lib/index-world/share.ts";
import { validateVisualization, visualizationKinds } from "../src/lib/index-world/visualization.ts";

const provenance = { sourceOrganization: "Official Statistics Office", datasetTitle: "Fixture dataset", sourceId: "fixture-1", sourceUrl: "https://example.invalid/source", referencePeriod: "2025", publicationDate: "2026-01-10", ingestedAt: "2026-10-03T00:00:00Z", unitCode: "person", licenseName: "Fixture only", licenseUrl: null, calculationMethod: null, dataVersion: "fixture-v1" };
const verified = { status: "VERIFIED", checkedAt: "2026-10-03T00:00:00Z", checks: ["fixture"], issues: [] };
const observation = { observationId: "fixture-observation", regionId: "KR", indicatorId: "population.total", referenceTime: "2025", value: 1, nullReason: null, unitCode: "person", provenance, version: "fixture-v1", quality: verified, supersedesObservationId: null };

test("13 locale registry and localization formatters are complete", () => {
  assert.equal(indexWorldLocales.length, 13);
  assert.deepEqual(indexWorldLocales, ["en", "ko", "ja", "es", "pt", "de", "fr", "zh-CN", "zh-TW", "hi", "id", "it", "vi"]);
  assert.ok(formatIndexNumber(1234, "ko").length > 0);
  assert.ok(formatIndexDate("2026-10-03", "ja").length > 0);
});

test("country registry activates Korea while future countries remain planned", () => {
  assert.equal(indexCountryRegistry.length, 3);
  assert.equal(findIndexCountry("korea")?.status, "ACTIVE");
  assert.equal(findIndexCountry("japan")?.status, "PLANNED");
  assert.equal(findIndexCountry("america")?.status, "PLANNED");
  assert.equal(parseIndexWorldRoute("ko", "korea")?.country.id, "KOREA");
  assert.equal(parseIndexWorldRoute("xx", "korea"), null);
});

test("routing strips tracking from canonical URLs", () => {
  assert.equal(indexCountryPath("ko", "korea"), "/ko/korea/");
  assert.equal(canonicalIndexUrl("/ko/korea/?ref=abc&utm_source=test#section"), "https://index.bizaito.com/ko/korea/");
});

test("region and indicator contracts enforce identity and hierarchy", () => {
  assert.equal(validateRegion({ regionId: "KR", countryId: "KOREA", officialCode: "KR", parentRegionId: null, level: "COUNTRY", regionType: "country", currentNames: { ko: "대한민국" }, nameHistory: [], validFrom: "1948-08-15", validTo: null }).valid, true);
  assert.equal(validateRegion({ regionId: "KR-11", countryId: "KOREA", officialCode: "11", parentRegionId: null, level: "LEVEL_1", regionType: "special_city", currentNames: { ko: "서울특별시" }, nameHistory: [], validFrom: "1946-09-28", validTo: null }).valid, false);
  assert.ok(indicatorDomains.includes("POPULATION")); assert.ok(indicatorDomains.includes("K_CULTURE"));
  assert.equal(validateIndicator({ indicatorId: "population.total", domain: "POPULATION", labels: { ko: "총인구" }, definitions: { ko: "공식 총인구" }, unitCode: "person", frequency: "ANNUAL", supportedRegionLevels: ["COUNTRY", "LEVEL_1"], calculationMethod: null, formulaVersion: null, active: true }).valid, true);
});

test("provenance, observation, and quality fail closed", () => {
  assert.equal(validateProvenance(provenance).valid, true);
  assert.deepEqual(dataQualityStatuses, ["VERIFIED", "PROVISIONAL", "STALE", "REVIEW_REQUIRED", "SOURCE_ERROR"]);
  assert.equal(canPublishQuality(verified), true);
  assert.equal(canPublishQuality({ ...verified, status: "STALE" }), false);
  assert.equal(validateObservation(observation).publishable, true);
  assert.equal(validateObservation({ ...observation, value: null, nullReason: null }).valid, false);
});

test("fixture and official connectors share a contract but only clean official sources publish", () => {
  const base = { connectorId: "fixture", sourceOrganization: "Office", datasetTitle: "Dataset", sourceUrl: "https://example.invalid", licenseName: "License", licenseUrl: null };
  assert.equal(connectorCanPublish({ ...base, kind: "FIXTURE" }, []), false);
  assert.equal(connectorCanPublish({ ...base, kind: "OFFICIAL_SOURCE" }, []), true);
  assert.equal(connectorCanPublish({ ...base, kind: "OFFICIAL_SOURCE" }, ["SOURCE_ERROR"]), false);
});

test("share URL tracking never changes canonical identity", () => {
  const share = createIndexShareContract({ contentId: "korea", shareId: "share-1", pathname: "/ko/korea/", referralToken: "direct-1", source: "copy", medium: "share" });
  assert.equal(share.canonicalUrl, "https://index.bizaito.com/ko/korea/");
  assert.match(share.shareUrl, /ref=direct-1/); assert.match(share.shareUrl, /utm_source=copy/); assert.doesNotMatch(share.canonicalUrl, /ref=|utm_/);
});

test("citation contains indicator, region, source, date, and INDEX WORLD URL", () => {
  const citation = createIndexCitation({ indicatorName: "Total population", regionName: "Korea", referenceDate: "2025", sourceOrganization: "Office", sourceDataset: "Dataset", sourceUrl: "https://example.invalid/source", indexWorldUrl: "https://index.bizaito.com/en/korea/" });
  for (const value of ["Total population", "Korea", "2025", "Office", "Dataset", "https://index.bizaito.com/en/korea/"]) assert.match(citation, new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
});

test("SEO metadata has clean canonical, 13 hreflang entries, and x-default", () => {
  const korea = findIndexCountry("korea"); assert.ok(korea);
  const metadata = buildCountryMetadata({ country: korea, locale: "ko", title: "INDEX KOREA", description: "Official data" });
  assert.equal(metadata.alternates.canonical, "https://index.bizaito.com/ko/korea/");
  assert.equal(Object.keys(metadata.alternates.languages).length, 14);
  assert.equal(metadata.alternates.languages["x-default"], "https://index.bizaito.com/ko/korea/");
  assert.equal(shouldIndexPage({ hasVerifiedData: true, hasIndependentValue: true, hasSource: true, qualityBlocked: false }), true);
  assert.equal(shouldIndexPage({ hasVerifiedData: false, hasIndependentValue: true, hasSource: true, qualityBlocked: false }), false);
});

test("all visualization kinds consume observations and require accessible fallback", () => {
  assert.deepEqual(visualizationKinds, ["MAP", "TIME_SERIES", "RANKING", "COMPARE", "KPI"]);
  for (const kind of visualizationKinds) assert.equal(validateVisualization({ kind, title: kind, observations: [observation], accessibleSummary: "Fixture summary", tableFallback: true }).valid, true);
  assert.equal(validateVisualization({ kind: "MAP", title: "Map", observations: [], accessibleSummary: "", tableFallback: false }).valid, false);
});
