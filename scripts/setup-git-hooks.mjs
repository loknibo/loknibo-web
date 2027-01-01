import { execFileSync } from "node:child_process";
import process from "node:process";

// Points git at the tracked .githooks folder. Skipped outside a git checkout
// (e.g. a host build from a tarball), where there is nothing to configure.
try {
  execFileSync("git", ["rev-parse", "--git-dir"], { stdio: "ignore" });
} catch {
  process.exit(0);
}

execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "inherit" });
