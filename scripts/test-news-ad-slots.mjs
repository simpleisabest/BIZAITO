import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const slot=fs.readFileSync('src/components/news/news-ad-slot.tsx','utf8'); const contracts=fs.readFileSync('src/lib/ads/contracts.ts','utf8'); const portal=fs.readFileSync('src/components/news/news-portal.tsx','utf8');
test('central demo ad slots are explicit',()=>{for(const s of ['NEWS_TOP','NEWS_FEED_MIDDLE','ARTICLE_30','ARTICLE_70','ARTICLE_END'])assert.match(contracts,new RegExp(s));assert.match(slot,/ADVERTISEMENT · DEMO SLOT/);});
test('disabled ads collapse safely',()=>assert.match(slot,/provider === "DISABLED"/));
test('ads cannot expose publisher configuration',()=>{assert.doesNotMatch(slot,/publisher|adsense|script/i);assert.match(portal,/NewsPortalAdPreview/);});
test('mobile ad containment contract exists',()=>assert.match(slot,/max-w-full.*overflow-hidden/));
test('reward policy stays independent',()=>assert.doesNotMatch(slot,/CTR|click|reward/i));
