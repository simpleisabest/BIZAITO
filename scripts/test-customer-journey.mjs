import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { funnelDefinitions,journeyStages,resolveJourneyPage } from "../src/lib/analytics/journey.ts";

test("journey stages preserve the full decision loop",()=>assert.deepEqual(journeyStages,["DISCOVER","UNDERSTAND","TRUST","JOIN","ACTIVATE","ENGAGE","CONVERT","GROW","ADVOCATE","RETURN"]));
test("P1 surfaces resolve to intent and one primary CTA",()=>{for(const route of ["/","/ko/news/example","/signup","/my","/data","/ko/organizations","/ko/center/admin","/ko/help"]){const page=resolveJourneyPage(route);assert.ok(page.intent&&page.primaryCta&&page.help&&page.events.length);}});
test("core funnels define activation beyond signup",()=>{assert.ok(funnelDefinitions.news.includes("activation_complete"));assert.ok(funnelDefinitions.signup.includes("profile_active"));assert.ok(funnelDefinitions.organization.includes("organization_active"));assert.ok(funnelDefinitions.center.includes("center_activity"));assert.ok(funnelDefinitions.seller.includes("lead_created"));});
test("tracking manager is centralized, consent-denied, adapter-disabled and filters sensitive keys",()=>{const source=readFileSync(new URL("../src/lib/analytics/tracking-manager.ts",import.meta.url),"utf8");assert.match(source,/analytics:false,marketing:false/);assert.match(source,/enabled:false as const/);assert.match(source,/password\|otp\|token\|secret/);assert.doesNotMatch(source,/gtag\(|fbq\(|ttq\./);});
test("route page views are deduplicated",()=>{const source=readFileSync(new URL("../src/components/analytics/journey-page-tracker.tsx",import.meta.url),"utf8");assert.match(source,/last\.current===pathname/);assert.match(source,/last\.current=pathname/);});
