import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const registryDir = resolve(pkgRoot, "registry");
const itemsDir = resolve(registryDir, "items");

mkdirSync(itemsDir, { recursive: true });

const ITEMS = [
  {
    name: "utils",
    title: "Class Name Utility",
    batch: "utility",
    category: "utility",
    source: "src/lib/utils.ts",
    targetPath: "src/lib/utils.ts",
    description: "Tailwind class merging utility with Lumetry radius and shadow group awareness.",
    dependencies: ["clsx", "tailwind-merge"],
    internalDependencies: [],
    provenance: "Lumetry",
    license: "MIT",
  },
  {
    name: "motion-preference",
    title: "Motion Preference Hook",
    batch: "utility",
    category: "utility",
    source: "src/lib/motion-preference.ts",
    targetPath: "src/lib/motion-preference.ts",
    description: "Standalone reduced-motion preference store honoring html[data-motion], MotionConfig, and OS preference.",
    dependencies: ["motion"],
    internalDependencies: [],
    provenance: "Lumetry",
    license: "MIT",
  },
  {
    name: "button",
    title: "Button",
    batch: "A",
    category: "basics",
    source: "src/components/button.tsx",
    targetPath: "src/components/ui/button.tsx",
    description: "Button primitive with semantic variants and sizes.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    internalDependencies: ["utils"],
    provenance: "Polumix",
    license: "MIT",
  },
  {
    name: "badge",
    title: "Badge",
    batch: "A",
    category: "basics",
    source: "src/components/badge.tsx",
    targetPath: "src/components/ui/badge.tsx",
    description: "Compact status and category pill supporting custom render elements.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    internalDependencies: ["utils"],
    provenance: "Polumix",
    license: "MIT",
  },
  {
    name: "card",
    title: "Card",
    batch: "A",
    category: "basics",
    source: "src/components/card.tsx",
    targetPath: "src/components/ui/card.tsx",
    description: "Surface container with Header, Title, Description, Content, and Footer slots.",
    dependencies: [],
    internalDependencies: ["utils"],
    provenance: "Polumix",
    license: "MIT",
  },
  {
    name: "tabs",
    title: "Tabs",
    batch: "A",
    category: "basics",
    source: "src/components/tabs.tsx",
    targetPath: "src/components/ui/tabs.tsx",
    description: "Accessible tabs with sliding active indicator, press-and-drag pill scrubbing, and directional panel transitions.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    internalDependencies: ["utils"],
    provenance: "Polumix",
    license: "MIT",
  },
  {
    name: "collapsible-card",
    title: "CollapsibleCard",
    batch: "A",
    category: "basics",
    source: "src/components/collapsible-card.tsx",
    targetPath: "src/components/ui/collapsible-card.tsx",
    description: "Expandable card with symmetric pure-CSS height transition.",
    dependencies: ["@base-ui/react", "lucide-react"],
    internalDependencies: ["utils"],
    provenance: "Polumix (rewritten)",
    license: "MIT",
  },
  {
    name: "motion-provider",
    title: "MotionProvider",
    batch: "A",
    category: "motion",
    source: "src/components/motion-provider.tsx",
    targetPath: "src/components/ui/motion-provider.tsx",
    description: "Synchronizes html[data-motion] preference with MotionConfig reducedMotion.",
    dependencies: ["motion"],
    internalDependencies: ["motion-preference"],
    provenance: "xLumi / Synconym",
    license: "MIT",
  },
  {
    name: "theme-toggle",
    title: "ThemeToggle",
    batch: "A",
    category: "basics",
    source: "src/components/theme-toggle.tsx",
    targetPath: "src/components/ui/theme-toggle.tsx",
    description: "Light/dark theme toggle supporting controlled callbacks or DOM class/data-theme state.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils", "button", "motion-preference"],
    provenance: "Polumix / Lumetry",
    license: "MIT",
  },
  {
    name: "sliding-number",
    title: "SlidingNumber",
    batch: "A",
    category: "motion",
    source: "src/components/sliding-number.tsx",
    targetPath: "src/components/ui/sliding-number.tsx",
    description: "Font-size-agnostic tabular rolling number display with directional spring transitions.",
    dependencies: ["motion"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi (rewritten)",
    license: "MIT",
  },
  {
    name: "dialog",
    title: "Dialog",
    batch: "A",
    category: "overlays",
    source: "src/components/dialog.tsx",
    targetPath: "src/components/ui/dialog.tsx",
    description: "Responsive dialog & mobile bottom sheet with smooth height transitions and multi-step ConfirmDialog (2x/3x confirm).",
    dependencies: ["@base-ui/react", "lucide-react"],
    internalDependencies: ["utils", "button", "motion-preference"],
    provenance: "xLumi (rewritten)",
    license: "MIT",
  },
  {
    name: "otp-input",
    title: "OtpInput",
    batch: "B",
    category: "forms",
    source: "src/components/otp-input.tsx",
    targetPath: "src/components/ui/otp-input.tsx",
    description: "Variable-length verification and invite-code input with paste, uppercase, and validation status.",
    dependencies: [],
    internalDependencies: ["utils"],
    provenance: "Polumix (rewritten)",
    license: "MIT",
  },
  {
    name: "floating-dock",
    title: "FloatingDock",
    batch: "B",
    category: "motion",
    source: "src/components/floating-dock.tsx",
    targetPath: "src/components/ui/floating-dock.tsx",
    description: "Spring-magnified icon dock with cached layout coordinates and reduced-motion support.",
    dependencies: ["motion"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi (Copyright (c) 2026 Naresh Khatri)",
    license: "MIT",
    requireNotice: "Copyright (c) 2026 Naresh Khatri",
  },
  {
    name: "selection-popover",
    title: "SelectionPopover",
    batch: "B",
    category: "overlays",
    source: "src/components/selection-popover.tsx",
    targetPath: "src/components/ui/selection-popover.tsx",
    description: "Viewport-clamped action popover triggered by text selection.",
    dependencies: ["motion"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "Polumix (generalized)",
    license: "MIT",
  },
  {
    name: "radial-menu",
    title: "RadialMenu",
    batch: "B",
    category: "motion",
    source: "src/components/radial-menu.tsx",
    targetPath: "src/components/ui/radial-menu.tsx",
    description: "Polar-coordinate radial menu with right-click-drag gesture area.",
    dependencies: ["motion"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi (Copyright (c) 2026 Naresh Khatri)",
    license: "MIT",
    requireNotice: "Copyright (c) 2026 Naresh Khatri",
  },
  {
    name: "select",
    title: "Select",
    batch: "C",
    category: "forms",
    source: "src/components/select.tsx",
    targetPath: "src/components/ui/select.tsx",
    description: "Accessible dropdown select with portal positioning and keyboard navigation.",
    dependencies: ["@base-ui/react", "lucide-react"],
    internalDependencies: ["utils"],
    provenance: "Polumix (rewritten)",
    license: "MIT",
  },
  {
    name: "input",
    title: "Input",
    batch: "C",
    category: "forms",
    source: "src/components/input.tsx",
    targetPath: "src/components/ui/input.tsx",
    description: "Field-compatible text input with optional pointer-tracking radial spotlight.",
    dependencies: ["@base-ui/react"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "Polumix + xLumi (Copyright (c) 2026 Naresh Khatri)",
    license: "MIT",
    requireNotice: "Copyright (c) 2026 Naresh Khatri",
  },
  {
    name: "search-box",
    title: "SearchBox",
    batch: "C",
    category: "forms",
    source: "src/components/search-box.tsx",
    targetPath: "src/components/ui/search-box.tsx",
    description: "Search input with anchored floating results dropdown, keyboard navigation, count badge, and empty-state suggestions.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils", "input", "button", "badge"],
    provenance: "Lumetry",
    license: "MIT",
  },
  {
    name: "textarea",
    title: "Textarea",
    batch: "C",
    category: "forms",
    source: "src/components/textarea.tsx",
    targetPath: "src/components/ui/textarea.tsx",
    description: "Field-compatible multi-line textarea with optional pointer-tracking radial spotlight.",
    dependencies: ["@base-ui/react"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi (Copyright (c) 2026 Naresh Khatri)",
    license: "MIT",
    requireNotice: "Copyright (c) 2026 Naresh Khatri",
  },
  {
    name: "field",
    title: "Field",
    batch: "C",
    category: "forms",
    source: "src/components/field.tsx",
    targetPath: "src/components/ui/field.tsx",
    description: "Form field container, label, description, InlineMessage, and useDeferredValidation hook.",
    dependencies: ["@base-ui/react", "lucide-react"],
    internalDependencies: ["utils"],
    provenance: "xLumi-ID + Lumetry",
    license: "MIT",
  },
  {
    name: "switch",
    title: "Switch",
    batch: "C",
    category: "forms",
    source: "src/components/switch.tsx",
    targetPath: "src/components/ui/switch.tsx",
    description: "Accessible binary toggle switch in default and small sizes.",
    dependencies: ["@base-ui/react"],
    internalDependencies: ["utils"],
    provenance: "Polumix / Synconym",
    license: "MIT",
  },
  {
    name: "popover",
    title: "Popover",
    batch: "C",
    category: "overlays",
    source: "src/components/popover.tsx",
    targetPath: "src/components/ui/popover.tsx",
    description: "Floating portal popover with directional enter and exit transitions.",
    dependencies: ["@base-ui/react"],
    internalDependencies: ["utils"],
    provenance: "Polumix / Orrery (rewritten)",
    license: "MIT",
  },
  {
    name: "phone-input",
    title: "PhoneInput",
    batch: "C",
    category: "forms",
    source: "src/components/phone-input.tsx",
    targetPath: "src/components/ui/phone-input.tsx",
    description: "International phone input with country picker, dial-code matching, ghost mask, and validation.",
    dependencies: ["@base-ui/react", "lucide-react"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi-ID (generalized)",
    license: "MIT",
  },
  {
    name: "password-checklist",
    title: "PasswordChecklist",
    batch: "C",
    category: "forms",
    source: "src/components/password-checklist.tsx",
    targetPath: "src/components/ui/password-checklist.tsx",
    description: "Live password rule checklist supporting custom rules and accessible status readouts.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils"],
    provenance: "xLumi-ID (generalized)",
    license: "MIT",
  },
  {
    name: "tooltip",
    title: "Tooltip",
    batch: "C",
    category: "overlays",
    source: "src/components/tooltip.tsx",
    targetPath: "src/components/ui/tooltip.tsx",
    description: "Accessible portal tooltip with directional motion and instant sibling handoff.",
    dependencies: ["@base-ui/react"],
    internalDependencies: ["utils"],
    provenance: "Polumix / Orrery (rewritten)",
    license: "MIT",
  },
  {
    name: "toast",
    title: "Toast",
    batch: "C",
    category: "overlays",
    source: "src/components/toast.tsx",
    targetPath: "src/components/ui/toast.tsx",
    description: "Imperative toast notifications with 6 positions, directional corner slide & vertical squeeze, undo action, card-deck stack folding, dedup, and hover pause.",
    dependencies: ["motion", "lucide-react"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi-ID (rewritten)",
    license: "MIT",
  },
  {
    name: "tour",
    title: "Tour",
    batch: "C",
    category: "overlays",
    source: "src/components/tour.tsx",
    targetPath: "src/components/ui/tour.tsx",
    description: "Spotlight guided tour walkthrough with SVG cutout mask, auto-flipping guide card, keyboard navigation, and scoped container support.",
    dependencies: ["motion", "lucide-react"],
    internalDependencies: ["utils", "button", "motion-preference"],
    provenance: "Lumetry",
    license: "MIT",
  },
  {
    name: "dynamic-word-slot",
    title: "DynamicWordSlot",
    batch: "C",
    category: "motion",
    source: "src/components/dynamic-word-slot.tsx",
    targetPath: "src/components/ui/dynamic-word-slot.tsx",
    description: "Measured-width inline word switcher with smooth width and cross-fade transitions.",
    dependencies: ["motion"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi-ID (rewritten)",
    license: "MIT",
  },
  {
    name: "elastic-cursor",
    title: "ElasticCursor",
    batch: "C",
    category: "motion",
    source: "src/components/elastic-cursor.tsx",
    targetPath: "src/components/ui/elastic-cursor.tsx",
    description: "Elastic physics cursor with optical backdrop inversion, magnetic wrapping, and scoped container support.",
    dependencies: ["motion"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "xLumi (Copyright (c) 2026 Naresh Khatri)",
    license: "MIT",
    requireNotice: "Copyright (c) 2026 Naresh Khatri",
  },
  {
    name: "overlay-scrollbar",
    title: "OverlayScrollbar",
    batch: "C",
    category: "motion",
    source: "src/components/overlay-scrollbar.tsx",
    targetPath: "src/components/ui/overlay-scrollbar.tsx",
    description: "Floating zero-width viewport or container scrollbar with idle auto-hide and pointer drag.",
    dependencies: [],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "Lumetry",
    license: "MIT",
  },
  {
    name: "directory-nav",
    title: "DirectoryNav",
    batch: "C",
    category: "basics",
    source: "src/components/directory-nav.tsx",
    targetPath: "src/components/ui/directory-nav.tsx",
    description: "Hierarchical directory tree with category icons, indented guide rails, collapsible groups, and scroll-spy.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils", "motion-preference"],
    provenance: "Polumix / Lumetry",
    license: "MIT",
  },
  {
    name: "table-of-contents",
    title: "TableOfContents",
    batch: "C",
    category: "basics",
    source: "src/components/table-of-contents.tsx",
    targetPath: "src/components/ui/table-of-contents.tsx",
    description: "Floating collapsible article table of contents with automatic DOM heading extraction and scroll-spy.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils", "directory-nav"],
    provenance: "Polumix (refactored)",
    license: "MIT",
  },
  {
    name: "showcase-card",
    title: "ShowcaseCard",
    batch: "C",
    category: "basics",
    source: "src/components/showcase-card.tsx",
    targetPath: "src/components/ui/showcase-card.tsx",
    description: "Modular section control card providing a header primary action bar, secondary state controls strip, and content stage.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils", "card", "button"],
    provenance: "Lumetry",
    license: "MIT",
  },
  {
    name: "audio-bar",
    title: "AudioBar",
    batch: "D",
    category: "basics",
    source: "src/components/audio-bar.tsx",
    targetPath: "src/components/ui/audio-bar.tsx",
    description: "Configurable accessible audio player with replay, seekable progress, and selectable playback rates.",
    dependencies: ["lucide-react"],
    internalDependencies: ["utils", "button"],
    provenance: "Lumetry",
    license: "MIT",
  },
];

const RUNTIME_VAR_EXCLUSIONS = new Set(["--lm-spot-x", "--lm-spot-y"]);

const UTILITY_TO_TOKEN = [
  [/\b(?:bg|text|border|ring|outline)-bg\b/, "--lm-bg"],
  [/\b(?:bg|text|border|ring|outline)-bg-subtle\b/, "--lm-bg-subtle"],
  [/\b(?:bg|text|border|ring|outline)-surface\b/, "--lm-surface"],
  [/\b(?:bg|text|border|ring|outline)-surface-hover\b/, "--lm-surface-hover"],
  [/\b(?:bg|text|border|ring|outline)-popover\b/, "--lm-popover"],
  [/\b(?:bg|text|border|ring|outline)-scrim\b/, "--lm-scrim"],
  [/\b(?:bg|text|border|ring|outline|fill|stroke)-ink\b/, "--lm-ink"],
  [/\b(?:bg|text|border|ring|outline)-ink-secondary\b/, "--lm-ink-secondary"],
  [/\b(?:bg|text|border|ring|outline)-muted\b/, "--lm-muted"],
  [/\b(?:bg|text|border|ring|outline)-line\b/, "--lm-line"],
  [/\b(?:bg|text|border|ring|outline)-line-strong\b/, "--lm-line-strong"],
  [/\b(?:bg|text|border|ring|outline)-accent\b/, "--lm-accent"],
  [/\b(?:bg|text|border|ring|outline)-accent-hover\b/, "--lm-accent-hover"],
  [/\b(?:bg|text|border|ring|outline)-accent-ink\b/, "--lm-accent-ink"],
  [/\b(?:bg|text|border|ring|outline)-accent-soft\b/, "--lm-accent-soft"],
  [/\b(?:bg|text|border|ring|outline)-ring\b/, "--lm-ring"],
  [/\b(?:bg|text|border|ring|outline)-danger\b/, "--lm-danger"],
  [/\b(?:bg|text|border|ring|outline)-danger-soft\b/, "--lm-danger-soft"],
  [/\b(?:bg|text|border|ring|outline)-success\b/, "--lm-success"],
  [/\b(?:bg|text|border|ring|outline)-success-soft\b/, "--lm-success-soft"],
  [/\b(?:bg|text|border|ring|outline)-warning\b/, "--lm-warning"],
  [/\b(?:bg|text|border|ring|outline)-warning-soft\b/, "--lm-warning-soft"],
  [/\brounded-xs\b/, "--lm-radius-xs"],
  [/\brounded-sm\b/, "--lm-radius-sm"],
  [/\brounded-md\b/, "--lm-radius-md"],
  [/\brounded-lg\b/, "--lm-radius-lg"],
  [/\brounded-xl\b/, "--lm-radius-xl"],
  [/\brounded-pill\b/, "--lm-radius-pill"],
  [/\bshadow-lm-sm\b/, "--lm-shadow-sm"],
  [/\bshadow-lm-md\b/, "--lm-shadow-md"],
  [/\bshadow-lm-lg\b/, "--lm-shadow-lg"],
  [/\bease-lm-out\b/, "--lm-ease-out"],
  [/\bease-lm-in-out\b/, "--lm-ease-in-out"],
  [/\bease-lm-snappy\b/, "--lm-ease-snappy"],
];

const CSS_HELPER_CLASSES = [
  "lm-tabular",
  "lm-overlay-scroll",
];

const FORBIDDEN_PATTERNS = [
  {
    name: "naked Tailwind palette color",
    regex: /(?<![-\w])(?:bg|text|border|ring)-(?:white|black|(?:gray|slate|zinc|neutral|stone|indigo|blue|red|green|amber|emerald|purple|pink|sky)-\d+)(?![-\w])/g,
  },
  {
    name: "hardcoded hex color",
    regex: /#[0-9a-fA-F]{3,8}\b/g,
  },
  {
    name: "ad-hoc Tailwind duration",
    regex: /(?<![-\w])duration-(?:75|100|150|200|300|500|700|1000)(?![-\w])/g,
  },
  {
    name: "ad-hoc Tailwind easing",
    regex: /(?<![-\w])ease-(?:linear|in|out|in-out)(?![-\w])/g,
  },
  {
    name: "banned Radix/Vaul/GSAP import",
    regex: /@radix-ui\/|from\s+["'](?:vaul|gsap)["']/g,
  },
  {
    name: "private motion-core import inside copy-paste component",
    regex: /from\s+["']@lumetry\/motion-core["']/g,
  },
  {
    name: "Tailwind v3 data plugin syntax",
    regex: /(?<![-\w])data-(?:horizontal|active|open|closed|checked|unchecked|placeholder|disabled):/g,
  },
];

function auditSource(item, rawSource) {
  for (const check of FORBIDDEN_PATTERNS) {
    const matches = rawSource.match(check.regex);
    if (matches) {
      throw new Error(
        `[registry audit] ${item.source} violated "${check.name}": ${matches.join(", ")}`,
      );
    }
  }
  if (item.requireNotice && !rawSource.includes(item.requireNotice)) {
    throw new Error(
      `[registry audit] ${item.source} is missing required MIT notice "${item.requireNotice}"`,
    );
  }
}

function rewriteForCopyPaste(rawSource) {
  return rawSource
    .replaceAll("../lib/utils", "@/lib/utils")
    .replaceAll("../lib/motion-preference", "@/lib/motion-preference")
    .replace(/from "\.\/([a-z0-9-]+)"/g, 'from "@/components/ui/$1"');
}

function extractTokens(rawSource) {
  const tokens = new Set();
  for (const match of rawSource.matchAll(/--lm-[a-z0-9-]+/g)) {
    if (!RUNTIME_VAR_EXCLUSIONS.has(match[0])) {
      tokens.add(match[0]);
    }
  }
  for (const [regex, token] of UTILITY_TO_TOKEN) {
    if (regex.test(rawSource)) {
      tokens.add(token);
    }
  }
  return [...tokens].sort();
}

function extractCssHelpers(rawSource) {
  return CSS_HELPER_CLASSES.filter((cls) => rawSource.includes(cls));
}

const manifestItems = [];
const bundle = {};

for (const item of ITEMS) {
  const fullPath = resolve(pkgRoot, item.source);
  const rawSource = readFileSync(fullPath, "utf8");
  auditSource(item, rawSource);

  const copyPasteCode = rewriteForCopyPaste(rawSource);
  const tokens = extractTokens(rawSource);
  const cssHelpers = extractCssHelpers(rawSource);

  const summary = {
    name: item.name,
    title: item.title,
    batch: item.batch,
    category: item.category,
    description: item.description,
    dependencies: item.dependencies,
    internalDependencies: item.internalDependencies,
    tokens,
    cssHelpers,
    provenance: item.provenance,
    license: item.license,
    targetPath: item.targetPath,
    registryFile: `registry/items/${item.name}.json`,
  };

  manifestItems.push(summary);

  const itemPayload = {
    ...summary,
    files: [
      {
        path: item.targetPath,
        content: copyPasteCode,
      },
    ],
  };

  bundle[item.name] = itemPayload;

  writeFileSync(
    resolve(itemsDir, `${item.name}.json`),
    JSON.stringify(itemPayload, null, 2) + "\n",
    "utf8",
  );
}

const pkgVersion = JSON.parse(
  readFileSync(resolve(pkgRoot, "package.json"), "utf8"),
).version;

writeFileSync(
  resolve(registryDir, "index.json"),
  JSON.stringify(
    {
      $schema: "https://lumetry.dev/schema/registry-v1.json",
      name: "@lumetry/react",
      version: pkgVersion,
      items: manifestItems,
    },
    null,
    2,
  ) + "\n",
  "utf8",
);

writeFileSync(
  resolve(registryDir, "bundle.json"),
  JSON.stringify(
    {
      version: pkgVersion,
      items: bundle,
    },
    null,
    2,
  ) + "\n",
  "utf8",
);

console.log(
  `@lumetry/react registry built & audited (${manifestItems.length} entries)`,
);
