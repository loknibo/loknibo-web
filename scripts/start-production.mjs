import process from "node:process";

console.error(
  "Production runtime is not configured. Select and add a TanStack Start deployment adapter before using start:prod.",
);
process.exitCode = 1;
