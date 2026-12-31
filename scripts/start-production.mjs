import process from "node:process";

console.error(
  [
    "start:prod runs a long-running Node server, which is not configured.",
    "Configured targets are serverless and deploy with their own commands:",
    "  Vercel      -> pnpm build:vercel (Vercel runs the build; push or `vercel`)",
    "  Cloudflare  -> pnpm deploy:cloudflare",
    "Add a Node self-host adapter before using start:prod.",
  ].join("\n"),
);
process.exitCode = 1;
