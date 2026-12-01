import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const showcaseRoot = resolve(here, "..");
const sourceRegistry = resolve(showcaseRoot, "../../packages/react/registry");
const targetRegistry = resolve(showcaseRoot, "public/registry");

if (!existsSync(sourceRegistry)) {
  throw new Error(
    `Missing @lumetry/react registry at ${sourceRegistry}. Run "pnpm --filter @lumetry/react build" first.`,
  );
}

rmSync(targetRegistry, { recursive: true, force: true });
mkdirSync(targetRegistry, { recursive: true });
cpSync(sourceRegistry, targetRegistry, { recursive: true });

console.log(`Synced registry JSONs to ${targetRegistry}`);
