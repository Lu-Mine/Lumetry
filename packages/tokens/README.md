# @lumetry/tokens

Framework-agnostic CSS design tokens, motion curves, typography rhythm, and Tailwind CSS v4 `@theme` bridge for Lumetry.

## Installation

```bash
pnpm add @lumetry/tokens
```

## Usage

### Pure CSS (Vanilla HTML / Vue / Any Framework)

```css
@import "@lumetry/tokens/base.css";
@import "@lumetry/tokens/theme-default.css";
```

### Tailwind CSS v4

```css
@import "tailwindcss";
@import "@lumetry/tokens";
```

### Token Metadata (TypeScript / JS)

```ts
import { COLOR_SLOTS, MOTION_TOKENS, TYPOGRAPHY_TOKENS } from "@lumetry/tokens/metadata";
```

## License

MIT
