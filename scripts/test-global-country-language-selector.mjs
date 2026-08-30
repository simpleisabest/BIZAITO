import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const registry = fs.readFileSync("src/lib/i18n/country-registry.ts", "utf8");
const selector = fs.readFileSync("src/components/layout/language-selector.tsx", "utf8");
const config = fs.readFileSync("src/lib/i18n/config.ts", "utf8");
test("canonical country registry and active locale registry are separate", () => { const codes = registry.match(/const countryCodes = "([A-Z ]+)"/)[1].split(" "); assert.equal(new Set(codes).size, codes.length); assert.equal(codes.length, 195); assert.match(registry, /supportedLanguages/); assert.match(config, /supportedLocales = \["ko", "en", "ja", "zh-CN", "es", "de", "fr", "vi"\]/); });
test("selector supports searchable readable country/language choices", () => { for (const term of ["searchCountries", "국가 검색", "국가와 언어 선택", "country.flag", "country.englishName", "supportedLocales"]) assert.match(selector, new RegExp(term)); });
test("locale links preserve language URL semantics and do not authorize users", () => { assert.match(selector, /localizedPath/); assert.doesNotMatch(selector, /role|permission|reporter|admin|localStorage|window\.location/); assert.doesNotMatch(selector, /javascript:|data:text\/html/i); });
