import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const navigationSource = readFileSync(path.join(root, "src/config/navigation.ts"), "utf8");
const headerSource = readFileSync(path.join(root, "src/components/layout/header.tsx"), "utf8");
const footerSource = readFileSync(path.join(root, "src/components/layout/footer.tsx"), "utf8");
const desktopSource = readFileSync(path.join(root, "src/components/layout/desktop-navigation.tsx"), "utf8");
const mobileSource = readFileSync(path.join(root, "src/components/layout/mobile-navigation.tsx"), "utf8");
const profileSource = readFileSync(path.join(root, "src/app/p/[username]/page.tsx"), "utf8");
const forbiddenPreviewDestination = /\/(?:admin(?:-login)?|center|challenge|member)-preview(?:[/?#"']|$)/;
const productionJourneyFiles = [
  "src/config/capabilities.ts",
  "src/config/capability-questions.ts",
  "src/components/discovery/question-first-home.tsx",
  "src/components/discovery/capability-command.tsx",
  "src/components/my/member-purpose-onboarding.tsx",
  "src/components/organizations/organization-landing.tsx",
  "src/components/customer-maker/customer-maker-preview.tsx",
  "src/components/home/purpose-selector.tsx",
  "src/components/growth/purpose-maker-preview.tsx",
];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  });
}

const pageRoutes = walk(path.join(root, "src/app"))
  .filter((file) => file.endsWith(`${path.sep}page.tsx`))
  .map((file) => {
    const relative = path.relative(path.join(root, "src/app"), path.dirname(file)).replaceAll("\\", "/");
    return `/${relative === "." ? "" : relative}`;
  });

function routeExists(href) {
  const pathname = href.split(/[?#]/)[0] || "/";
  return pageRoutes.some((route) => {
    const pattern = `^${route
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\\\[locale\\\]/g, "(?:ko|en|ja|zh-CN|es|de|fr|vi)")
      .replace(/\\\[[^/]+\\\]/g, "[^/]+")}$`;
    return new RegExp(pattern).test(pathname);
  });
}

test("global navigation internal hrefs resolve to a page or alias", () => {
  const hrefs = [...navigationSource.matchAll(/href:\s*"(\/[^\"]*)"/g)].map((match) => match[1]);
  for (const href of hrefs) assert.ok(routeExists(href), `Missing internal navigation destination: ${href}`);
  assert.doesNotMatch(navigationSource, /href:\s*"\/(?:notices|ads)"/);
});

test("header, footer, desktop and mobile navigation share the canonical registry", () => {
  assert.match(headerSource, /CompactDesktopNavigation/);
  assert.match(headerSource, /triggerLabel="전체 메뉴"/);
  assert.match(footerSource, /footerNavigation/);
  assert.match(desktopSource, /mainNavigation/);
  assert.match(desktopSource, /"BIZ"/);
  assert.match(mobileSource, /mainNavigation/);
});

test("public profile requires an active database-backed profile and preserves a negative state", () => {
  assert.match(profileSource, /\.eq\("account_status",\s*"active"\)/);
  assert.match(profileSource, /if \(!profile\) notFound\(\)/);
  assert.doesNotMatch(profileSource, /demo|fixture|NODE_ENV|preview/i);
});

test("production product journeys never target internal QA preview prefixes", () => {
  for (const relative of productionJourneyFiles) {
    const source = readFileSync(path.join(root, relative), "utf8");
    assert.doesNotMatch(source, forbiddenPreviewDestination, `Forbidden Production destination in ${relative}`);
  }
});
