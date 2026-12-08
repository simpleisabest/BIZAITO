#!/usr/bin/env node
// BIZAITO DATA RADAR collector.
//
//   node --experimental-strip-types scripts/data-radar.mjs
//   node --experimental-strip-types scripts/data-radar.mjs --check
//   node --experimental-strip-types scripts/data-radar.mjs --now=2026-12-08T00:00:00Z --out=/tmp/radar
//
// 비용 0원: 인증키 없는 공식 공개 피드(RSS·공개 목록)만 읽는다.
// 수집한 것은 제목·기관·기간 같은 사실 정보이고, 원문 본문은 복제하지 않는다.
// 한 출처가 실패하면 이전 수집분을 그대로 두고 `failures`에 이유를 남긴다(닫힌 채로 실패).

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parseBizinfoList, parseRssFeed } from "../src/lib/data/radar/parse.ts";
import { buildRadarSnapshot, newEntryIds, snapshotRunLine, validateRadarSnapshot } from "../src/lib/data/radar/snapshot.ts";
import { radarSources } from "../src/lib/data/radar/sources.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const outDir = resolve(root, valueOf("--out=") ?? "src/lib/data/radar");
const nowArg = valueOf("--now=");
const now = nowArg ? new Date(nowArg) : new Date();
if (Number.isNaN(now.getTime())) throw new Error("data-radar: invalid --now value");

const USER_AGENT = "BIZAITO-DATA-RADAR/1.0 (+https://www.bizaito.com/data)";
const RETRY_DELAYS = [0, 2000, 6000];

function valueOf(prefix) {
  const arg = args.find((item) => item.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : undefined;
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function fetchText(url) {
  let lastError;
  for (const [attempt, delay] of RETRY_DELAYS.entries()) {
    if (delay && attempt > 0) await wait(delay);
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/rss+xml, application/xml, text/html;q=0.9", "User-Agent": USER_AGENT },
        redirect: "follow",
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (!text || text.length < 200) throw new Error("empty response");
      return text;
    } catch (error) {
      lastError = new Error(`${url}: ${error.message}`);
    }
  }
  throw lastError;
}

async function readPrevious() {
  try {
    const parsed = JSON.parse(await readFile(join(outDir, "latest.json"), "utf8"));
    return validateRadarSnapshot(parsed);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    console.warn(`data-radar: 이전 스냅샷을 읽지 못했습니다 (${error.message}) — 새로 만듭니다.`);
    return null;
  }
}

async function readList(fileName, fallback) {
  try {
    const text = await readFile(join(outDir, fileName), "utf8");
    if (fileName.endsWith(".jsonl")) return text.split("\n").filter(Boolean);
    return JSON.parse(text);
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeAtomic(fileName, contents) {
  const target = join(outDir, fileName);
  await mkdir(dirname(target), { recursive: true });
  const temp = `${target}.tmp`;
  await writeFile(temp, contents, "utf8");
  await rename(temp, target);
}

const raw = [];
const runs = [];
const failures = [];

for (const source of radarSources) {
  const startedAt = new Date().toISOString();
  try {
    let collected = 0;
    if (source.kind === "rss") {
      const xml = await fetchText(source.feedUrl);
      const items = parseRssFeed(xml);
      for (const item of items) {
        raw.push({
          agency: source.operator,
          categoryText: "",
          externalId: item.externalId || item.link,
          kind: source.id === "mss-press" ? "press" : "grant",
          operator: "",
          periodText: "",
          publishedAt: item.publishedAt,
          sourceId: source.id,
          summary: "",
          title: item.title,
          url: item.link,
        });
      }
      collected = items.length;
    } else {
      const pages = source.pages ?? 1;
      for (let page = 1; page <= pages; page += 1) {
        const url = source.feedUrl.replace("{page}", String(page));
        const html = await fetchText(url);
        const items = parseBizinfoList(html, source.id);
        if (items.length === 0) throw new Error(`page ${page}: 목록을 찾지 못했습니다(구조 변경 의심)`);
        raw.push(...items);
        collected += items.length;
        if (page < pages) await wait(1200);
      }
    }
    runs.push({ entries: collected, fetchedAt: startedAt, note: source.note, ok: true, sourceId: source.id });
    console.log(`✓ ${source.id}: ${collected}건`);
  } catch (error) {
    failures.push({ reason: error.message, sourceId: source.id });
    runs.push({ entries: 0, fetchedAt: null, note: `${source.note} (이번 수집 실패)`, ok: false, sourceId: source.id });
    console.warn(`✗ ${source.id}: ${error.message}`);
  }
}

const previous = await readPrevious();

// 실패한 출처는 이전에 수집한 항목을 그대로 유지한다. 데이터를 조용히 잃지 않는다.
const failedIds = new Set(failures.map((failure) => failure.sourceId));
if (previous && failedIds.size > 0) {
  for (const entry of previous.entries) {
    if (!failedIds.has(entry.sourceId)) continue;
    if (raw.some((item) => `${item.sourceId}:${item.externalId}` === entry.id)) continue;
    raw.push({
      agency: entry.agency,
      categoryText: "",
      externalId: entry.id.slice(entry.sourceId.length + 1),
      kind: entry.kind,
      operator: entry.operator,
      periodText: entry.periodText,
      publishedAt: entry.publishedAt,
      sourceId: entry.sourceId,
      summary: entry.summary,
      title: entry.title,
      url: entry.url,
    });
  }
}

if (raw.length === 0) {
  console.error("data-radar: 수집된 항목이 없습니다. 기존 스냅샷을 덮어쓰지 않습니다.");
  process.exit(1);
}

const snapshot = validateRadarSnapshot(buildRadarSnapshot({ failures, now, raw, runs }));
const newIds = newEntryIds(previous, snapshot);

const summary = [
  `BIZAITO DATA RADAR ${snapshot.status.toUpperCase()} · ${snapshot.generatedAt}`,
  `entries ${snapshot.counts.entries} · sources ${snapshot.counts.sources}/${radarSources.length} · new ${newIds.length}`,
  `failures ${snapshot.failures.length}${snapshot.failures.length ? `: ${snapshot.failures.map((failure) => `${failure.sourceId} (${failure.reason})`).join("; ")}` : ""}`,
].join("\n");
console.log(summary);

if (checkOnly) {
  console.log("(--check: 파일을 쓰지 않았습니다)");
} else {
  const changes = await readList("changes.json", []);
  const changeLog = [
    ...changes,
    ...newIds.slice(0, 60).map((id) => ({ at: snapshot.generatedAt, id })),
  ].slice(-240);
  const runLines = await readList("runs.jsonl", []);
  const nextRuns = [...runLines, snapshotRunLine(snapshot, newIds)].slice(-120);
  await writeAtomic("latest.json", `${JSON.stringify(snapshot, null, 2)}\n`);
  await writeAtomic("changes.json", `${JSON.stringify(changeLog, null, 2)}\n`);
  await writeAtomic("runs.jsonl", `${nextRuns.join("\n")}\n`);
  console.log(`wrote ${join(outDir, "latest.json")}`);
}
