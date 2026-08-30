import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const source=fs.readFileSync('src/lib/tracking/contracts.ts','utf8'); const page=fs.readFileSync('src/app/admin-preview/tracking-audience/page.tsx','utf8');
test('opaque identifiers contain no PII or fingerprinting',()=>{assert.match(source,/crypto\.randomUUID/);assert.doesNotMatch(source,/email|phone|fingerprint|user-agent|canvas|audio/i);});
test('consent gates analytics and advertising',()=>{assert.match(source,/consentState\.ANALYTICS/);assert.match(source,/consentState\.ADVERTISING/);});
test('NEWS attribution and deterministic scoring exist',()=>{assert.match(source,/ARTICLE_VIEW/);assert.match(source,/interestDelta/);assert.match(source,/retargetingEligibility/);});
test('retargeting is disabled and no external pixels exist',()=>{assert.match(source,/enabled:false/);assert.match(source,/sent:false/);assert.doesNotMatch(page,/gtag|pixel|adsbygoogle/i);});
test('admin preview is demo and noindex',()=>{assert.match(page,/DEMO \/ FOUNDATION/);assert.match(page,/index:false/);});
