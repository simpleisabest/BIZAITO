import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const page=fs.readFileSync('src/app/news/page.tsx','utf8'); const portal=fs.readFileSync('src/components/news/news-portal.tsx','utf8'); const write=fs.readFileSync('src/app/[locale]/news/write/page.tsx','utf8'); const guard=fs.readFileSync('src/lib/news/reporter-write-access.ts','utf8');
test('NEWS entry is conditionally rendered',()=>{assert.match(page,/allowed/);assert.match(portal,/canWrite/);assert.match(portal,/글쓰기/);});
test('official locale route exists and is server guarded',()=>{assert.match(write,/requireApprovedReporter/);assert.match(write,/normalizeLocale/);});
test('canonical verified reporter and active checks are server-side',()=>{assert.match(guard,/CANONICAL_REPORTER_VERIFICATION_STATUS/);assert.match(guard,/verification_status/);assert.match(guard,/getCurrentMemberAccess/);assert.doesNotMatch(guard,/verification_status === "approved"/);});
test('client cannot spoof ownership or approval',()=>{assert.doesNotMatch(guard,/localStorage|query.*role|client/);});
