import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const page=fs.readFileSync('src/app/my/distribution/page.tsx','utf8');
test('member distribution page is session guarded',()=>{assert.match(page,/requireMemberSession/);assert.match(page,/MY BIZAITO/);});
test('channel connection is non-operational foundation',()=>{assert.match(page,/OAuth 준비 필요/);assert.match(page,/disabled/);assert.doesNotMatch(page,/fetch\(|publish\(/);});
test('member workflow and aggregate metrics are present',()=>['내 콘텐츠 선택','채널별 자동 재가공','미리보기','승인','연결된 채널 배포','조회·클릭·유입·전환 분석','MY BIZAITO 통계'].forEach(x=>assert.match(page,new RegExp(x))));
