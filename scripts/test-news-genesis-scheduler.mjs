import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const runner=fs.readFileSync('scripts/run-news-genesis.mjs','utf8'); const config=fs.readFileSync('scripts/news-genesis-scheduler-config.mjs','utf8');
test('runner has hard early guard and never fetches',()=>{assert.match(runner,/TOO_EARLY/);assert.match(runner,/COLLECTION_NOT_CONNECTED|runGenesisCollection/);assert.doesNotMatch(runner,/fetch\(|Start-ScheduledTask|supabase/);});
test('scheduler is one-time and missed-start ready',()=>{assert.match(config,/startWhenAvailable: true/);assert.match(config,/wakeToRun: true/);assert.match(config,/repetition: null/);assert.match(config,/Korea Standard Time/);});
test('action uses project-local runner',()=>{assert.match(config,/C:\\\\CodexProjects\\\\bizaito/);assert.match(config,/run-news-genesis\.mjs/);});
test('no scheduler write command is present',()=>{assert.doesNotMatch(config,/Register-ScheduledTask|schtasks|create/i);});
