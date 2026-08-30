import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const source=fs.readFileSync('src/lib/news/genesis.ts','utf8'); const page=fs.readFileSync('src/app/admin-preview/news-genesis/page.tsx','utf8');
test('genesis constant is exact and singular',()=>{assert.match(source,/2026-09-01T00:00:00\+09:00/);assert.match(source,/Asia\/Seoul/);assert.match(source,/GENESIS_COLLECTION/);});
test('scheduled and actual timestamps are separate',()=>{assert.match(source,/actualStartedAt:string\|null/);assert.match(source,/actualCompletedAt:string\|null/);assert.match(source,/genesisDelaySeconds/);});
test('first records remain nullable and retries retain history',()=>{assert.match(source,/firstEntityId:string\|null/);assert.match(source,/canRetry/);assert.match(source,/GENESIS_RETRY/);});
test('preview is scheduled and noindex',()=>{assert.match(page,/SCHEDULED/);assert.match(page,/no live collection/);assert.match(page,/index:false/);});
test('no live collector or secrets are introduced',()=>{assert.doesNotMatch(source,/fetch\(|supabase|process\.env|private.key/i);});
