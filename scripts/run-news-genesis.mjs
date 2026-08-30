import { NEWS_GENESIS, createScheduledGenesis } from "../src/lib/news/genesis.ts";
import { runGenesisCollection, fixtureSource } from "../src/lib/news/genesis-collection-service.ts";

const now = new Date();
const scheduled = new Date(NEWS_GENESIS.scheduledAt);
if (now < scheduled) {
  console.log(JSON.stringify({ status: "TOO_EARLY", collection: "BLOCKED", scheduled_at: NEWS_GENESIS.scheduledAt }));
  process.exitCode = 0;
} else {
  const mode = process.argv.includes("--mode=live") ? "LIVE" : "DRY_RUN";
  const result = runGenesisCollection({ mode, now, record: createScheduledGenesis("genesis-20260901", now.toISOString()), source: mode === "LIVE" ? fixtureSource : undefined });
  console.log(JSON.stringify(result));
  process.exitCode = 0;
}
