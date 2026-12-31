import process from "node:process";

import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, type PluginOption } from "vite";

// Deployment target is selected per build with DEPLOY_TARGET so a single config
// serves local dev plus both hosts. Unset (dev and the default build) keeps the
// portable TanStack Start output (dist/client + dist/server) with no host plugin.
const deployTarget = process.env.DEPLOY_TARGET;

// Cloudflare's plugin must run before tanstackStart(); Nitro may run after it.
// Build-time type generation is disabled because it boots the workerd runtime,
// which is unavailable on some dev machines; run `pnpm cf-typegen` for types.
const cloudflarePlugins: PluginOption[] =
  deployTarget === "cloudflare"
    ? [cloudflare({ viteEnvironment: { name: "ssr" }, types: { generate: false } })]
    : [];
const vercelPlugins: PluginOption[] = deployTarget === "vercel" ? [nitro()] : [];

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    ...cloudflarePlugins,
    devtools(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    ...vercelPlugins,
  ],
});

export default config;
