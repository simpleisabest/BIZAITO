import { spawnSync } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const commands = [[npm, ["run", "check:type"]], [npm, ["run", "check:lint"]], [npm, ["run", "check:build"]], ["git", ["diff", "--check"]]];

for (const [command, args] of commands) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
