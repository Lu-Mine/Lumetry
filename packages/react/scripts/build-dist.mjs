import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const distDir = resolve(pkgRoot, "dist");

rmSync(distDir, { recursive: true, force: true });

const tscJs = resolve(pkgRoot, "node_modules/typescript/bin/tsc");

execFileSync(process.execPath, [tscJs, "-p", "tsconfig.build.json"], {
  cwd: pkgRoot,
  stdio: "inherit",
});

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walk(full));
    } else if (full.endsWith(".js") || full.endsWith(".d.ts")) {
      results.push(full);
    }
  }
  return results;
}

const RELATIVE_IMPORT_RE =
  /((?:from|import)\s+["'])(\.\.?\/[^"']+?)(["'])/g;

function ensureJsExtension(filePath) {
  const original = readFileSync(filePath, "utf8");
  const updated = original.replace(
    RELATIVE_IMPORT_RE,
    (match, prefix, specifier, suffix) => {
      if (/\.(?:mjs|cjs|js|json|css)$/.test(specifier)) {
        return match;
      }
      return `${prefix}${specifier}.js${suffix}`;
    },
  );
  if (updated !== original) {
    writeFileSync(filePath, updated, "utf8");
  }
}

for (const file of walk(distDir)) {
  ensureJsExtension(file);
}

console.log(`@lumetry/react: compiled ESM + .d.ts into ${distDir}`);
