import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(here, "..");

const baseCss = readFileSync(resolve(rootDir, "src/base.css"), "utf8");
const themeCss = readFileSync(resolve(rootDir, "src/theme-default.css"), "utf8");
const tailwindCss = readFileSync(resolve(rootDir, "src/tailwind.css"), "utf8");
const metadataTs = readFileSync(resolve(rootDir, "src/metadata.ts"), "utf8");
const vanillaHtml = readFileSync(resolve(rootDir, "examples/vanilla.html"), "utf8");

function parseBlockTokens(css, headerRegex) {
  const match = css.match(headerRegex);
  assert.ok(match, `Missing CSS block matching ${headerRegex}`);
  const body = match[1];
  const map = new Map();
  for (const line of body.split(/\r?\n/)) {
    const prop = line.match(/^\s*(--lm-[a-z0-9-]+)\s*:\s*([^;]+);/);
    if (prop) {
      map.set(prop[1], prop[2].trim());
    }
  }
  return map;
}

function parseOklch(value) {
  const match = value.match(
    /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)$/,
  );
  assert.ok(match, `Expected oklch() color, got: ${value}`);
  return {
    L: Number(match[1]),
    C: Number(match[2]),
    H: Number(match[3]),
    alpha: match[4] !== undefined ? Number(match[4]) : 1,
  };
}

function oklchToLinearSrgb(L, C, Hdeg) {
  const h = (Hdeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  return [clamp(r), clamp(g), clamp(bl)];
}

function relativeLuminance(colorValue) {
  const { L, C, H, alpha } = parseOklch(colorValue);
  assert.equal(alpha, 1, `Contrast check expects opaque color, got: ${colorValue}`);
  const [r, g, bl] = oklchToLinearSrgb(L, C, H);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

test("base.css and theme-default.css are 100% standard CSS with zero bundler directives", () => {
  const forbidden = /@(?:theme|apply|tailwind|utility|variant|custom-variant|source)\b/;
  assert.doesNotMatch(baseCss, forbidden, "base.css must not contain Tailwind/bundler directives");
  assert.doesNotMatch(themeCss, forbidden, "theme-default.css must not contain Tailwind/bundler directives");
});

test("Light and Dark theme blocks define identical --lm-* token sets", () => {
  const light = parseBlockTokens(themeCss, /:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/);
  const dark = parseBlockTokens(themeCss, /\.dark,\s*\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/);

  const lightKeys = [...light.keys()].sort();
  const darkKeys = [...dark.keys()].sort();
  assert.deepEqual(lightKeys, darkKeys);
  assert.ok(lightKeys.includes("--lm-scrim"), "theme-default.css must define --lm-scrim");
});

test("theme-default.css, tailwind.css, and metadata.ts color slots stay 1:1 aligned", () => {
  const light = parseBlockTokens(themeCss, /:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/);

  const tailwindColors = new Set(
    [...tailwindCss.matchAll(/--color-[a-z0-9-]+\s*:\s*var\((--lm-[a-z0-9-]+)\)/g)].map(
      (m) => m[1],
    ),
  );
  const metadataColors = new Set(
    [...metadataTs.matchAll(/token:\s*"(--lm-[a-z0-9-]+)"[\s\S]*?group:/g)].map(
      (m) => m[1],
    ),
  );

  for (const token of light.keys()) {
    assert.ok(tailwindColors.has(token), `tailwind.css missing mapping for ${token}`);
    assert.ok(metadataColors.has(token), `metadata.ts COLOR_SLOTS missing ${token}`);
  }
  for (const token of tailwindColors) {
    assert.ok(light.has(token), `tailwind.css maps unknown color token ${token}`);
  }
  for (const token of metadataColors) {
    assert.ok(light.has(token), `metadata.ts COLOR_SLOTS lists unknown token ${token}`);
  }
});

test("Light and Dark themes meet WCAG 2.1 AA (>= 4.5:1) for semantic ink and status pairs", () => {
  const light = parseBlockTokens(themeCss, /:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/);
  const dark = parseBlockTokens(themeCss, /\.dark,\s*\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/);

  const pairs = [
    ["--lm-ink", "--lm-bg"],
    ["--lm-ink", "--lm-surface"],
    ["--lm-ink-secondary", "--lm-bg"],
    ["--lm-ink-secondary", "--lm-surface"],
    ["--lm-muted", "--lm-bg"],
    ["--lm-muted", "--lm-surface"],
    ["--lm-muted", "--lm-bg-subtle"],
    ["--lm-accent-ink", "--lm-accent"],
    ["--lm-accent", "--lm-surface"],
    ["--lm-accent", "--lm-accent-soft"],
    ["--lm-danger", "--lm-surface"],
    ["--lm-danger", "--lm-danger-soft"],
    ["--lm-success", "--lm-surface"],
    ["--lm-success", "--lm-success-soft"],
    ["--lm-warning", "--lm-surface"],
    ["--lm-warning", "--lm-warning-soft"],
  ];

  for (const [modeName, tokens] of [
    ["light", light],
    ["dark", dark],
  ]) {
    for (const [fg, bg] of pairs) {
      const ratio = contrastRatio(tokens.get(fg), tokens.get(bg));
      assert.ok(
        ratio >= 4.5,
        `${modeName} contrast ${fg} on ${bg} is ${ratio.toFixed(2)}:1 (< 4.5:1)`,
      );
    }
  }
});

test("vanilla.html imports base.css and theme-default.css directly", () => {
  assert.match(vanillaHtml, /@import\s+["']\.\.\/src\/base\.css["'];/);
  assert.match(vanillaHtml, /@import\s+["']\.\.\/src\/theme-default\.css["'];/);
});
