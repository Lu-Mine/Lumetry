import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");

describe("@lumetry/react copy-paste registry", () => {
  it("contains the published components and helpers with clean imports", () => {
    const indexPath = resolve(pkgRoot, "registry/index.json");
    expect(existsSync(indexPath)).toBe(true);

    const manifest = JSON.parse(readFileSync(indexPath, "utf8")) as {
      items: Array<{
        name: string;
        batch: string;
        registryFile: string;
        provenance: string;
      }>;
    };

    const names = manifest.items.map((item) => item.name);
    expect(names).toEqual([
      "utils",
      "motion-preference",
      "button",
      "badge",
      "card",
      "tabs",
      "collapsible-card",
      "motion-provider",
      "theme-toggle",
      "sliding-number",
      "dialog",
      "otp-input",
      "floating-dock",
      "selection-popover",
      "radial-menu",
      "select",
      "input",
      "search-box",
      "textarea",
      "field",
      "switch",
      "popover",
      "phone-input",
      "password-checklist",
      "tooltip",
      "toast",
      "tour",
      "dynamic-word-slot",
      "elastic-cursor",
      "overlay-scrollbar",
      "directory-nav",
      "table-of-contents",
      "showcase-card",
      "audio-bar",
    ]);

    for (const entry of manifest.items) {
      const itemFile = resolve(pkgRoot, entry.registryFile);
      expect(existsSync(itemFile)).toBe(true);
      const payload = JSON.parse(readFileSync(itemFile, "utf8")) as {
        dependencies: string[];
        files: Array<{ path: string; content: string }>;
      };
      expect(payload.files).toHaveLength(1);
      expect(payload.dependencies).not.toContain("@lumetry/motion-core");
      const content = payload.files[0]!.content;
      expect(content.length).toBeGreaterThan(20);
      expect(content).not.toContain("../lib/utils");
      expect(content).not.toContain("../lib/motion-preference");
      expect(content).not.toContain("@lumetry/motion-core");
      expect(content).not.toMatch(/from "\.\/[a-z0-9-]+"/);
    }
  });
});
