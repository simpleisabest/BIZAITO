import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const page=fs.readFileSync('src/app/my/distribution/page.tsx','utf8');
test('member distribution page is session guarded',()=>{assert.match(page,/requireMemberSession/);assert.match(page,/MY BIZAITO/);});
test('channel connection is non-operational foundation',()=>{assert.match(page,/OAuth 준비 필요/);assert.match(page,/disabled/);assert.doesNotMatch(page,/fetch\(|publish\(/);});
test('member workflow and unavailable aggregate metrics are explicit',()=>['내 콘텐츠 선택','채널별 자동 재가공','미리보기','승인','연결된 채널 배포','조회·클릭·유입·전환 분석','배포 DATA가 아직 없습니다','가짜 성과는 표시하지 않습니다'].forEach(x=>assert.match(page,new RegExp(x))));
