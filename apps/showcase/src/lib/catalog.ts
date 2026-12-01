import registryBundle from "@lumetry/react/registry/bundle";

export {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  SEARCH_SUGGESTIONS,
  type CatalogCategory,
  type CatalogCategoryId,
  type CatalogItemMeta,
} from "./catalog-data";

export type AccentPresetId = "default" | "vermilion" | "amber" | "jade";

export interface RegistryBundleEntry {
  name: string;
  title: string;
  category: string;
  description: string;
  dependencies: string[];
  internalDependencies: string[];
  tokens: string[];
  cssHelpers: string[];
  license: string;
  targetPath: string;
  files: Array<{
    path: string;
    content: string;
  }>;
}

const BUNDLE_ITEMS = registryBundle.items as Record<
  string,
  RegistryBundleEntry
>;

export function getRegistryEntry(
  name: string | undefined,
): RegistryBundleEntry | null {
  if (!name) return null;
  return BUNDLE_ITEMS[name] ?? null;
}

export const ACCENT_PRESETS: ReadonlyArray<{
  id: AccentPresetId;
  label: string;
  swatchVar: string;
  light: Record<string, string>;
  dark: Record<string, string>;
}> = [
  {
    id: "default",
    label: "钴蓝",
    swatchVar: "oklch(0.505 0.205 264)",
    light: {
      "--lm-accent": "oklch(0.505 0.205 264)",
      "--lm-accent-hover": "oklch(0.445 0.215 264)",
      "--lm-accent-ink": "oklch(0.985 0 0)",
      "--lm-accent-soft": "oklch(0.945 0.032 264)",
      "--lm-ring": "oklch(0.505 0.205 264 / 0.45)",
    },
    dark: {
      "--lm-accent": "oklch(0.685 0.175 264)",
      "--lm-accent-hover": "oklch(0.745 0.155 264)",
      "--lm-accent-ink": "oklch(0.145 0.01 264)",
      "--lm-accent-soft": "oklch(0.265 0.065 264)",
      "--lm-ring": "oklch(0.685 0.175 264 / 0.5)",
    },
  },
  {
    id: "vermilion",
    label: "朱红",
    swatchVar: "oklch(0.49 0.21 22)",
    light: {
      "--lm-accent": "oklch(0.49 0.21 22)",
      "--lm-accent-hover": "oklch(0.43 0.21 22)",
      "--lm-accent-ink": "oklch(0.985 0 0)",
      "--lm-accent-soft": "oklch(0.95 0.035 22)",
      "--lm-ring": "oklch(0.49 0.21 22 / 0.4)",
    },
    dark: {
      "--lm-accent": "oklch(0.68 0.19 24)",
      "--lm-accent-hover": "oklch(0.74 0.17 24)",
      "--lm-accent-ink": "oklch(0.145 0.01 24)",
      "--lm-accent-soft": "oklch(0.27 0.065 24)",
      "--lm-ring": "oklch(0.68 0.19 24 / 0.5)",
    },
  },
  {
    id: "amber",
    label: "琥珀",
    swatchVar: "oklch(0.545 0.15 72)",
    light: {
      "--lm-accent": "oklch(0.545 0.15 72)",
      "--lm-accent-hover": "oklch(0.485 0.155 72)",
      "--lm-accent-ink": "oklch(0.985 0 0)",
      "--lm-accent-soft": "oklch(0.955 0.04 75)",
      "--lm-ring": "oklch(0.545 0.15 72 / 0.42)",
    },
    dark: {
      "--lm-accent": "oklch(0.76 0.155 75)",
      "--lm-accent-hover": "oklch(0.81 0.14 75)",
      "--lm-accent-ink": "oklch(0.16 0.02 75)",
      "--lm-accent-soft": "oklch(0.27 0.055 75)",
      "--lm-ring": "oklch(0.76 0.155 75 / 0.5)",
    },
  },
  {
    id: "jade",
    label: "翡翠",
    swatchVar: "oklch(0.495 0.145 162)",
    light: {
      "--lm-accent": "oklch(0.495 0.145 162)",
      "--lm-accent-hover": "oklch(0.435 0.15 162)",
      "--lm-accent-ink": "oklch(0.985 0 0)",
      "--lm-accent-soft": "oklch(0.95 0.032 162)",
      "--lm-ring": "oklch(0.495 0.145 162 / 0.4)",
    },
    dark: {
      "--lm-accent": "oklch(0.71 0.145 162)",
      "--lm-accent-hover": "oklch(0.76 0.13 162)",
      "--lm-accent-ink": "oklch(0.145 0.01 162)",
      "--lm-accent-soft": "oklch(0.26 0.055 162)",
      "--lm-ring": "oklch(0.71 0.145 162 / 0.5)",
    },
  },
];

// --- Pure CSS Token Dictionary (synced with @lumetry/tokens) ---

const BASE_VAR_VALUES: Record<string, string> = {
  "--lm-font-sans":
    '"Inter", "MiSans", "PingFang SC", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif',
  "--lm-font-display":
    '"Space Grotesk", "Inter", "MiSans", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',
  "--lm-font-serif":
    '"Newsreader", "Noto Serif SC", "Source Han Serif SC", Georgia, serif',
  "--lm-font-mono":
    '"JetBrains Mono", "SFMono-Regular", ui-monospace, Menlo, Monaco, Consolas, monospace',
  "--lm-track-tight": "-0.02em",
  "--lm-leading-tight": "1.25",
  "--lm-leading-body": "1.6",
  "--lm-leading-reading": "1.75",
  "--lm-radius-xs": "4px",
  "--lm-radius-sm": "8px",
  "--lm-radius-md": "12px",
  "--lm-radius-lg": "16px",
  "--lm-radius-xl": "22px",
  "--lm-radius-pill": "9999px",
  "--lm-shadow-sm":
    "0 1px 2px rgb(0 0 0 / 0.04), 0 1px 1px rgb(0 0 0 / 0.02)",
  "--lm-shadow-md":
    "0 8px 24px -8px rgb(0 0 0 / 0.1), 0 2px 6px -2px rgb(0 0 0 / 0.05)",
  "--lm-shadow-lg":
    "0 20px 44px -16px rgb(0 0 0 / 0.18), 0 4px 12px -4px rgb(0 0 0 / 0.08)",
  "--lm-shadow-inset-hairline": "inset 0 1px 0 rgb(255 255 255 / 0.08)",
  "--lm-dur-instant": "120ms",
  "--lm-dur-1": "180ms",
  "--lm-dur-2": "280ms",
  "--lm-dur-3": "360ms",
  "--lm-dur-4": "440ms",
  "--lm-dur-reduced-fade": "150ms",
  "--lm-ease-out": "cubic-bezier(0.16, 1, 0.3, 1)",
  "--lm-ease-in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
  "--lm-ease-snappy": "cubic-bezier(0.34, 1.48, 0.64, 1)",
  "--lm-z-base": "0",
  "--lm-z-sticky": "20",
  "--lm-z-header": "40",
  "--lm-z-popover": "60",
  "--lm-z-modal": "80",
  "--lm-z-toast": "100",
  "--lm-toast-top-offset": "4.75rem",
};

const LIGHT_COLOR_VALUES: Record<string, string> = {
  "--lm-bg": "oklch(0.985 0.003 90)",
  "--lm-bg-subtle": "oklch(0.955 0.005 260)",
  "--lm-surface": "oklch(1 0 0)",
  "--lm-surface-hover": "oklch(0.975 0.004 260)",
  "--lm-popover": "oklch(1 0 0)",
  "--lm-scrim": "oklch(0.145 0.012 264 / 0.42)",
  "--lm-ink": "oklch(0.185 0.014 264)",
  "--lm-ink-secondary": "oklch(0.415 0.018 264)",
  "--lm-muted": "oklch(0.525 0.016 264)",
  "--lm-line": "oklch(0.905 0.008 264)",
  "--lm-line-strong": "oklch(0.81 0.014 264)",
  "--lm-accent": "oklch(0.505 0.205 264)",
  "--lm-accent-hover": "oklch(0.445 0.215 264)",
  "--lm-accent-ink": "oklch(0.985 0 0)",
  "--lm-accent-soft": "oklch(0.945 0.032 264)",
  "--lm-ring": "oklch(0.505 0.205 264 / 0.45)",
  "--lm-danger": "oklch(0.54 0.215 25)",
  "--lm-danger-soft": "oklch(0.955 0.025 25)",
  "--lm-success": "oklch(0.495 0.145 158)",
  "--lm-success-soft": "oklch(0.955 0.028 158)",
  "--lm-warning": "oklch(0.545 0.145 68)",
  "--lm-warning-soft": "oklch(0.96 0.035 72)",
};

const DARK_COLOR_VALUES: Record<string, string> = {
  "--lm-bg": "oklch(0.142 0.008 264)",
  "--lm-bg-subtle": "oklch(0.182 0.01 264)",
  "--lm-surface": "oklch(0.205 0.011 264)",
  "--lm-surface-hover": "oklch(0.242 0.013 264)",
  "--lm-popover": "oklch(0.22 0.012 264)",
  "--lm-scrim": "oklch(0.05 0.008 264 / 0.68)",
  "--lm-ink": "oklch(0.955 0.006 264)",
  "--lm-ink-secondary": "oklch(0.775 0.012 264)",
  "--lm-muted": "oklch(0.615 0.014 264)",
  "--lm-line": "oklch(1 0 0 / 0.11)",
  "--lm-line-strong": "oklch(1 0 0 / 0.21)",
  "--lm-accent": "oklch(0.685 0.175 264)",
  "--lm-accent-hover": "oklch(0.745 0.155 264)",
  "--lm-accent-ink": "oklch(0.145 0.01 264)",
  "--lm-accent-soft": "oklch(0.265 0.065 264)",
  "--lm-ring": "oklch(0.685 0.175 264 / 0.5)",
  "--lm-danger": "oklch(0.685 0.195 25)",
  "--lm-danger-soft": "oklch(0.265 0.065 25)",
  "--lm-success": "oklch(0.695 0.155 158)",
  "--lm-success-soft": "oklch(0.255 0.055 158)",
  "--lm-warning": "oklch(0.785 0.145 75)",
  "--lm-warning-soft": "oklch(0.275 0.055 75)",
};

const TAILWIND_BRIDGE_MAP: Record<string, string> = {
  "--lm-bg": "--color-bg",
  "--lm-bg-subtle": "--color-bg-subtle",
  "--lm-surface": "--color-surface",
  "--lm-surface-hover": "--color-surface-hover",
  "--lm-popover": "--color-popover",
  "--lm-scrim": "--color-scrim",
  "--lm-ink": "--color-ink",
  "--lm-ink-secondary": "--color-ink-secondary",
  "--lm-muted": "--color-muted",
  "--lm-line": "--color-line",
  "--lm-line-strong": "--color-line-strong",
  "--lm-accent": "--color-accent",
  "--lm-accent-hover": "--color-accent-hover",
  "--lm-accent-ink": "--color-accent-ink",
  "--lm-accent-soft": "--color-accent-soft",
  "--lm-ring": "--color-ring",
  "--lm-danger": "--color-danger",
  "--lm-danger-soft": "--color-danger-soft",
  "--lm-success": "--color-success",
  "--lm-success-soft": "--color-success-soft",
  "--lm-warning": "--color-warning",
  "--lm-warning-soft": "--color-warning-soft",
  "--lm-radius-xs": "--radius-xs",
  "--lm-radius-sm": "--radius-sm",
  "--lm-radius-md": "--radius-md",
  "--lm-radius-lg": "--radius-lg",
  "--lm-radius-xl": "--radius-xl",
  "--lm-radius-pill": "--radius-pill",
  "--lm-shadow-sm": "--shadow-lm-sm",
  "--lm-shadow-md": "--shadow-lm-md",
  "--lm-shadow-lg": "--shadow-lm-lg",
  "--lm-ease-out": "--ease-lm-out",
  "--lm-ease-in-out": "--ease-lm-in-out",
  "--lm-ease-snappy": "--ease-lm-snappy",
};

function getColorMaps(accent: AccentPresetId) {
  const preset =
    ACCENT_PRESETS.find((item) => item.id === accent) ?? ACCENT_PRESETS[0]!;
  return {
    light: { ...LIGHT_COLOR_VALUES, ...preset.light },
    dark: { ...DARK_COLOR_VALUES, ...preset.dark },
  };
}

export function buildComponentCss(options: {
  tokens: readonly string[];
  cssHelpers?: readonly string[];
  accent: AccentPresetId;
  extraCss?: string;
}): string {
  const { tokens, cssHelpers = [], accent, extraCss } = options;
  const { light, dark } = getColorMaps(accent);

  const uniqueTokens = [...new Set(tokens)];
  const baseLines: string[] = [];
  const lightLines: string[] = [];
  const darkLines: string[] = [];
  const themeLines: string[] = [];

  for (const token of uniqueTokens) {
    if (token in BASE_VAR_VALUES) {
      baseLines.push(`  ${token}: ${BASE_VAR_VALUES[token]};`);
    }
    if (token in light) {
      lightLines.push(`  ${token}: ${light[token]};`);
    }
    if (token in dark) {
      darkLines.push(`  ${token}: ${dark[token]};`);
    }
    if (token in TAILWIND_BRIDGE_MAP) {
      themeLines.push(`  ${TAILWIND_BRIDGE_MAP[token]}: var(${token});`);
    }
  }

  const blocks: string[] = [];

  if (baseLines.length > 0 || lightLines.length > 0) {
    blocks.push(
      [
        ":root,",
        '[data-theme="light"] {',
        ...baseLines,
        ...lightLines,
        "}",
      ].join("\n"),
    );
  }

  if (darkLines.length > 0) {
    blocks.push(
      [".dark,", '[data-theme="dark"] {', ...darkLines, "}"].join("\n"),
    );
  }

  if (themeLines.length > 0) {
    blocks.push(
      [
        '@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));',
        "",
        "@theme inline {",
        ...themeLines,
        "}",
      ].join("\n"),
    );
  }

  if (cssHelpers.includes("lm-tabular")) {
    blocks.push(`.lm-tabular {\n  font-variant-numeric: tabular-nums;\n}`);
  }

  if (cssHelpers.includes("lm-overlay-scroll")) {
    blocks.push(
      [
        "@media (pointer: fine) {",
        "  .lm-overlay-scroll {",
        "    scrollbar-width: none;",
        "  }",
        "  .lm-overlay-scroll::-webkit-scrollbar {",
        "    display: none;",
        "  }",
        "}",
      ].join("\n"),
    );
  }

  if (extraCss) {
    blocks.push(extraCss.trim());
  }

  return blocks.join("\n\n");
}

export function buildFullTokensCss(accent: AccentPresetId): string {
  const allTokens = [
    ...Object.keys(BASE_VAR_VALUES),
    ...Object.keys(LIGHT_COLOR_VALUES),
  ];

  const reducedMotionCss = [
    'html[data-motion="off"],',
    'html[data-motion="off"] *,',
    'html[data-motion="off"] *::before,',
    'html[data-motion="off"] *::after {',
    "  animation-duration: 0.001ms !important;",
    "  animation-delay: 0ms !important;",
    "  transition-duration: 0.001ms !important;",
    "  transition-delay: 0ms !important;",
    "  scroll-behavior: auto !important;",
    "}",
    "",
    'html[data-motion="off"] [data-reduced-motion="fade"] {',
    "  transition-property: opacity !important;",
    "  transition-duration: var(--lm-dur-reduced-fade) !important;",
    "  transition-timing-function: var(--lm-ease-in-out) !important;",
    "}",
    "",
    "@media (prefers-reduced-motion: reduce) {",
    '  html:not([data-motion="on"]),',
    '  html:not([data-motion="on"]) *,',
    '  html:not([data-motion="on"]) *::before,',
    '  html:not([data-motion="on"]) *::after {',
    "    animation-duration: 0.001ms !important;",
    "    animation-delay: 0ms !important;",
    "    transition-duration: 0.001ms !important;",
    "    transition-delay: 0ms !important;",
    "    scroll-behavior: auto !important;",
    "  }",
    "",
    '  html:not([data-motion="on"]) [data-reduced-motion="fade"] {',
    "    transition-property: opacity !important;",
    "    transition-duration: var(--lm-dur-reduced-fade) !important;",
    "    transition-timing-function: var(--lm-ease-in-out) !important;",
    "  }",
    "}",
  ].join("\n");

  return buildComponentCss({
    tokens: allTokens,
    cssHelpers: ["lm-tabular", "lm-overlay-scroll"],
    accent,
    extraCss: reducedMotionCss,
  });
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/plain;charset=utf-8",
): void {
  if (typeof document === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
