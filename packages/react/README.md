# @lumetry/react

Lumetry React 19 UI primitives & interaction components built on `@base-ui/react`, `motion/react`, `@lumetry/motion-core`, and `@lumetry/tokens`.

## Installation

```bash
pnpm add @lumetry/react
```

Peer dependencies: `react >= 19`, `react-dom >= 19`.

## Tailwind CSS v4 Setup

Import `@lumetry/react/styles.css` after `@import "tailwindcss";` to load Lumetry tokens and enable Tailwind v4 class scanning for `@lumetry/react`:

```css
@import "tailwindcss";
@import "@lumetry/react/styles.css";
```

If you supply your own color theme on top of `@lumetry/tokens/base.css`, use `@lumetry/react/source.css` instead:

```css
@import "tailwindcss";
@import "@lumetry/tokens/base.css";
@import "./your-theme.css";
@import "@lumetry/tokens/tailwind.css";
@import "@lumetry/react/source.css";
```

## Usage

```tsx
import { Button, Dialog, MotionProvider } from "@lumetry/react";
// Or import individual subpaths:
import { Button } from "@lumetry/react/button";
```

## Copy-Paste Registry

Standalone source manifests are included at `@lumetry/react/registry` and `@lumetry/react/registry/bundle`.

## License

MIT
