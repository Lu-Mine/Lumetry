# Lumetry

Precision UI tokens, zero-dependency behavioral motion kernel, and React 19 interaction components built on `@base-ui/react`, `motion/react`, and Tailwind CSS v4.

- **Showcase & Live Registry**: https://lu-mine.github.io/Lumetry/
- **License**: MIT

## Packages

| Package | Description |
| --- | --- |
| [`@lumetry/tokens`](./packages/tokens) | Framework-agnostic CSS design tokens (`base.css` + `theme-default.css`), CJK/Latin typography rhythm, motion curves, and Tailwind v4 `@theme` bridge. |
| [`@lumetry/motion-core`](./packages/motion-core) | Zero-dependency ESM behavioral motion kernel (`createSceneMotion`, `createNavHistory`, `motionPreference`). |
| [`@lumetry/react`](./packages/react) | React 19 UI primitives & interaction components + Copy-Paste Registry. Includes `@lumetry/tokens` and `@lumetry/motion-core`. |

## Quick Start

### React 19 + Tailwind CSS v4

```bash
pnpm add @lumetry/react
```

In your global CSS (after `@import "tailwindcss";`):

```css
@import "tailwindcss";
@import "@lumetry/react/styles.css";
```

> Using a custom theme? Import `@lumetry/tokens/base.css`, your own theme tokens, `@lumetry/tokens/tailwind.css`, and `@lumetry/react/source.css` instead.

```tsx
import { Button, MotionProvider } from "@lumetry/react";

export function App() {
  return (
    <MotionProvider>
      <Button>Continue</Button>
    </MotionProvider>
  );
}
```

### Vanilla HTML / Non-React Projects

```bash
pnpm add @lumetry/tokens @lumetry/motion-core
```

```css
@import "@lumetry/tokens/base.css";
@import "@lumetry/tokens/theme-default.css";
```

### Copy-Paste Registry

Every `@lumetry/react` component is also published as standalone source JSON:

- Index: `https://lu-mine.github.io/Lumetry/registry/index.json`
- Full bundle: `https://lu-mine.github.io/Lumetry/registry/bundle.json`
- Or via npm package import: `@lumetry/react/registry` / `@lumetry/react/registry/bundle`

## Development

```bash
pnpm install
pnpm dev            # Run Showcase locally
pnpm typecheck      # Build packages & run TypeScript checks
pnpm lint           # Run ESLint across workspace
pnpm test           # Build packages & run node:test + Vitest suites
pnpm build          # Build all packages, registry, and Showcase static export
```

## Releasing

All three packages share a synchronized version. Pushing a matching `vX.Y.Z` git tag triggers [`.github/workflows/release.yml`](./.github/workflows/release.yml) to verify, build, publish all packages to npm with provenance, and create a GitHub Release.
