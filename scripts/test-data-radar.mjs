import assert from "node:assert/strict";
import test from "node:test";

import { categorize, decodeEntities, detectRegion, parseBizinfoList, parsePeriod, parseRssFeed, stripTags } from "../src/lib/data/radar/parse.ts";
import { buildRadarSnapshot, newEntryIds, validateRadarSnapshot } from "../src/lib/data/radar/snapshot.ts";
import { entryStatus, filterRadarEntries, summarizeRadar, todayKst } from "../src/lib/data/radar/view.ts";

const TODAY = "2026-12-08";

const RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title><![CDATA[중소벤처기업부]]> <![CDATA[사업공고]]></title>
  <item>
    <title><![CDATA[2027년 신성장 분야 혁신기업 육성 참여기업 모집공고]]></title>
    <link><![CDATA[https://www.mss.go.kr/site/smba/ex/bbs/View.do?cbIdx=310&bcIdx=1073062]]></link>
    <pubDate><![CDATA[20261207115645]]></pubDate>
    <id><![CDATA[310]]></id>
  </item>
  <item>
    <title><![CDATA[소상공인 온라인 판로 지원 참여기업 모집]]></title>
    <link><![CDATA[https://www.mss.go.kr/site/smba/ex/bbs/View.do?cbIdx=310&bcIdx=1073001]]></link>
    <pubDate><![CDATA[20261205090000]]></pubDate>
    <id><![CDATA[310]]></id>
  </item>
</channel></rss>`;

const BIZINFO = `
<table>
<caption>
  지원사업 공고에 대한 번호, 지원분야, 지원사업명, 신청기간, 소관부처·지자체, 사업수행기관, 등록일, 조회수의 정보가 기재된 표
</caption>
<thead><tr><th>번호</th><th>지원분야</th><th>지원사업명</th><th>신청기간</th><th>소관부처·지자체</th><th>사업수행기관</th><th>등록일</th><th>조회수</th></tr></thead>
<tbody>
  <tr>
    <td>1119</td>
    <td>기술</td>
    <td class="txt_l"><a href= "/sii/siia/selectSIIA200Detail.do?rows=15&amp;pblancId=PBLN_000000000128285" title="이동">2027년 국산양자컴퓨터 그랜드 제조 챌린지 사업 신규과제 공고</a></td>
    <td>2026-12-04 ~ 2026-12-28</td>
    <td>과학기술정보통신부</td>
    <td>한국연구재단</td>
    <td>2026-12-07</td>
    <td>1809</td>
  </tr>
  <tr>
    <td>1114</td>
    <td>경영</td>
    <td class="txt_l"><a href= "/sii/siia/selectSIIA200Detail.do?pblancId=PBLN_000000000128280">[경북] 2026년 소상공인 상생보험(대출안심보험) 지원사업 가입 희망자 모집 변경 공고</a></td>
    <td>예산 소진시까지</td>
    <td>경상북도</td>
    <td>경상북도경제진흥원</td>
    <td>2026-12-07</td>
    <td>210</td>
  </tr>
  <tr>
    <td>1108</td>
    <td>경영</td>
    <td class="txt_l"><a href= "/sii/siia/selectSIIA200Detail.do?pblancId=PBLN_000000000128270">[전남광주] 광산구 2026년 임차 소상공인 카드수수료 지원사업 공고</a></td>
    <td>2026-03-03 ~ 2026-12-01</td>
    <td>전남광주통합특별시</td>
    <td>기초자치단체</td>
    <td>2026-12-04</td>
    <td>90</td>
  </tr>
</tbody>
</table>`;

function snapshotFromBizinfo(now = new Date("2026-12-08T00:00:00+09:00")) {
  const raw = parseBizinfoList(BIZINFO, "bizinfo-grant");
  return buildRadarSnapshot({
    failures: [],
    now,
    raw,
    runs: [{ entries: raw.length, fetchedAt: now.toISOString(), note: "", ok: true, sourceId: "bizinfo-grant" }],
  });
}

test("RSS 항목은 제목·링크·발행시각만 읽고 CDATA와 KST 14자리 시각을 해석한다", () => {
  const items = parseRssFeed(RSS);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, "2027년 신성장 분야 혁신기업 육성 참여기업 모집공고");
  assert.match(items[0].link, /^https:\/\/www\.mss\.go\.kr\//);
  assert.equal(items[0].publishedAt, "2026-12-07T11:56:45+09:00");
});

test("기업마당 목록에서 공고명·기간·기관·상세 URL을 읽고 엔티티를 푼다", () => {
  const rows = parseBizinfoList(BIZINFO, "bizinfo-grant");
  assert.equal(rows.length, 3);
  assert.equal(rows[0].externalId, "PBLN_000000000128285");
  assert.equal(rows[0].url, "https://www.bizinfo.go.kr/sii/siia/selectSIIA200Detail.do?rows=15&pblancId=PBLN_000000000128285");
  assert.equal(rows[0].categoryText, "기술");
  assert.equal(rows[1].periodText, "예산 소진시까지");
  assert.equal(rows[1].agency, "경상북도");
});

test("표·태그·엔티티 정리는 원문 문구를 망가뜨리지 않는다", () => {
  assert.equal(stripTags("<b>소상공인</b>&nbsp;지원 &amp; 판로"), "소상공인 지원 & 판로");
  assert.equal(decodeEntities("&#40;주&#41;"), "(주)");
});

test("신청기간 표기는 범위·단일일·상시를 구분한다", () => {
  assert.deepEqual(parsePeriod("2026-12-04 ~ 2026-12-28"), { endDate: "2026-12-28", startDate: "2026-12-04" });
  assert.deepEqual(parsePeriod("2026-12-28"), { endDate: "2026-12-28", startDate: null });
  assert.deepEqual(parsePeriod("예산 소진시까지"), { endDate: null, startDate: null });
});

test("지역은 제목 [지역] 표기를 먼저 보고, 없으면 소관 기관에서 찾는다", () => {
  assert.equal(detectRegion("[경북] 2026년 소상공인 상생보험 공고", "경상북도"), "경북");
  assert.equal(detectRegion("[전남광주] 광산구 카드수수료 지원사업", "전남광주통합특별시"), "전남광주");
  assert.equal(detectRegion("2027년 글로벌 의료기기 수출상담회", "산업통상부"), "전국");
  assert.equal(detectRegion("지원사업 공고", "울산광역시"), "울산");
});

test("분류는 원문 지원분야를 우선하고, 없으면 제목 키워드로 나눈다", () => {
  assert.equal(categorize("금융", "아무 공고", "grant"), "finance");
  assert.equal(categorize("", "2026년 소상공인 정책자금 융자사업 공고", "grant"), "finance");
  assert.equal(categorize("", "2027년 글로벌 의료기기 수출상담회", "grant"), "export");
  assert.equal(categorize("", "중기부 예산 국회 통과", "press"), "policy");
});

test("스냅샷은 중복을 합치고 마감이 가까운 순서로 정렬하며 검증을 통과한다", () => {
  const snapshot = snapshotFromBizinfo();
  assert.equal(snapshot.schema, "bizaito-data-radar/1");
  assert.equal(snapshot.counts.entries, 3);
  assert.equal(snapshot.status, "ok");
  assert.deepEqual(
    snapshot.entries.map((entry) => entry.endDate),
    ["2026-12-28", null, "2026-12-01"],
  );
  assert.equal(validateRadarSnapshot(JSON.parse(JSON.stringify(snapshot))).counts.entries, 3);

  const duplicated = buildRadarSnapshot({
    failures: [],
    now: new Date("2026-12-08T00:00:00+09:00"),
    raw: [
      ...parseBizinfoList(BIZINFO, "bizinfo-grant"),
      { agency: "중소벤처기업부", categoryText: "", externalId: "1073062", kind: "grant", operator: "", periodText: "", publishedAt: "2026-12-07T11:56:45+09:00", sourceId: "mss-biz", summary: "", title: "2027년 국산양자컴퓨터 그랜드 제조 챌린지 사업 신규과제 공고", url: "https://www.mss.go.kr/x" },
    ],
    runs: [],
  });
  assert.equal(duplicated.entries.filter((entry) => entry.title.includes("국산양자컴퓨터")).length, 1);
  assert.equal(duplicated.entries.find((entry) => entry.title.includes("국산양자컴퓨터"))?.sourceId, "bizinfo-grant");
});

test("검증기는 스키마·분류·URL이 어긋난 스냅샷을 거부한다", () => {
  const broken = { ...snapshotFromBizinfo(), schema: "other" };
  assert.throws(() => validateRadarSnapshot(broken), /schema/);
  const badCategory = snapshotFromBizinfo();
  const tampered = { ...badCategory, entries: [{ ...badCategory.entries[0], category: "bogus" }] };
  assert.throws(() => validateRadarSnapshot({ ...tampered, counts: { ...tampered.counts, entries: 1 } }), /category/);
});

test("상태는 마감·임박·진행·상시·발표를 구분하고 D-day 경계가 맞는다", () => {
  const snapshot = snapshotFromBizinfo();
  const byTitle = (needle) => snapshot.entries.find((entry) => entry.title.includes(needle));
  assert.equal(entryStatus(byTitle("국산양자컴퓨터"), TODAY), "open");
  assert.equal(entryStatus(byTitle("상생보험"), TODAY), "open-ended");
  assert.equal(entryStatus(byTitle("카드수수료"), TODAY), "closed");
  assert.equal(entryStatus({ ...byTitle("국산양자컴퓨터"), endDate: "2026-12-15" }, TODAY), "closing");
  assert.equal(entryStatus({ ...byTitle("국산양자컴퓨터"), endDate: "2026-12-08" }, TODAY), "closing");
  assert.equal(entryStatus({ ...byTitle("국산양자컴퓨터"), kind: "press", endDate: null }, TODAY), "announcement");
});

test("요약은 마감 지난 공고를 빼고 분야·지역·태그를 센다", () => {
  const summary = summarizeRadar(snapshotFromBizinfo(), TODAY);
  assert.equal(summary.total, 3);
  assert.equal(summary.closed, 1);
  assert.equal(summary.openEnded, 1);
  assert.equal(summary.tags.some((tag) => tag.id === "소상공인·1인"), true);
  assert.equal(summary.categories.reduce((sum, item) => sum + item.count, 0), 2);
});

test("필터는 검색어·분야·지역·상태·태그를 함께 적용한다", () => {
  const snapshot = snapshotFromBizinfo();
  assert.equal(filterRadarEntries(snapshot.entries, { q: "소상공인" }, TODAY).length, 1);
  assert.equal(filterRadarEntries(snapshot.entries, { category: "tech", q: "" }, TODAY).length, 1);
  assert.equal(filterRadarEntries(snapshot.entries, { q: "", region: "전남광주" }, TODAY).length, 0);
  assert.equal(filterRadarEntries(snapshot.entries, { q: "", status: "open-ended" }, TODAY).length, 1);
  assert.equal(filterRadarEntries(snapshot.entries, { q: "", tag: "소상공인·1인" }, TODAY).length, 1);
});

test("새 항목 비교는 이전 스냅샷에 없던 ID만 돌려준다", () => {
  const first = snapshotFromBizinfo();
  const second = buildRadarSnapshot({
    failures: [],
    now: new Date("2026-12-09T00:00:00+09:00"),
    raw: [...parseBizinfoList(BIZINFO, "bizinfo-grant")],
    runs: [],
  });
  assert.deepEqual(newEntryIds(first, first), []);
  assert.deepEqual(newEntryIds(null, second), []);
  assert.equal(newEntryIds(first, second).length, 0);
  assert.equal(todayKst(new Date("2026-12-07T15:30:00Z")), "2026-12-08");
});
