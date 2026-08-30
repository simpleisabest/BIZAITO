import { NEWS_GENESIS } from "../src/lib/news/genesis.ts";
export const taskName = "BIZAITO NEWS Genesis Collection";
export const schedulerConfig = Object.freeze({ taskName, trigger: NEWS_GENESIS.scheduledAt, timeZone: "Korea Standard Time", startWhenAvailable: true, wakeToRun: true, repetition: null, workingDirectory: "C:\\CodexProjects\\bizaito", action: "node --experimental-strip-types scripts/run-news-genesis.mjs --mode=live" });
if (process.argv.includes("--print")) console.log(JSON.stringify(schedulerConfig, null, 2));
