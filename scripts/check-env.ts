import process from "node:process";

import { loadEnv } from "vite";

import { parseEnvironment } from "../src/lib/env";

const mode = process.argv[2];

if (mode !== "development" && mode !== "production") {
  throw new Error('Environment mode must be "development" or "production".');
}

const result = parseEnvironment({
  ...loadEnv(mode, process.cwd(), ""),
  ...process.env,
  VITE_LOKNIBO_ENV: mode,
});

if (!result.success) {
  throw new Error(
    result.error.issues.map(({ path, message }) => `${path.join(".")}: ${message}`).join("; "),
  );
}

console.log(`Environment validated for ${mode}.`);
