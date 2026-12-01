import test from "node:test";
import assert from "node:assert/strict";
import {
  applyMotionMode,
  createMotionPreferenceController,
  parseMotionAttribute,
  readMotionMode,
  resolveMotionPreference,
} from "../dist/motion-preference.js";

test("resolveMotionPreference 严格遵循 html[data-motion] 优先于 OS prefers-reduced-motion", () => {
  assert.equal(resolveMotionPreference("off", false), true);
  assert.equal(resolveMotionPreference("off", true), true);
  assert.equal(resolveMotionPreference("on", true), false);
  assert.equal(resolveMotionPreference("on", false), false);
  assert.equal(resolveMotionPreference("system", false), false);
  assert.equal(resolveMotionPreference("system", true), true);
});

test("parseMotionAttribute / readMotionMode / applyMotionMode 正确读写 data-motion", () => {
  assert.equal(parseMotionAttribute("on"), "on");
  assert.equal(parseMotionAttribute("off"), "off");
  assert.equal(parseMotionAttribute("system"), "system");
  assert.equal(parseMotionAttribute(undefined), "system");
  assert.equal(parseMotionAttribute("invalid"), "system");

  const root = { dataset: {} };
  assert.equal(readMotionMode(root), "system");

  applyMotionMode("off", root);
  assert.equal(root.dataset.motion, "off");
  assert.equal(readMotionMode(root), "off");

  applyMotionMode("on", root);
  assert.equal(root.dataset.motion, "on");

  applyMotionMode("system", root);
  assert.equal("motion" in root.dataset, false);
  assert.equal(readMotionMode(root), "system");
});

test("createMotionPreferenceController 响应模式切换、OS 媒体查询变更与销毁清理", () => {
  const listeners = new Set();
  const media = {
    matches: false,
    addEventListener(type, fn) {
      if (type === "change") listeners.add(fn);
    },
    removeEventListener(type, fn) {
      if (type === "change") listeners.delete(fn);
    },
  };
  const win = {
    matchMedia() {
      return media;
    },
  };
  const root = { dataset: {} };

  const controller = createMotionPreferenceController({
    initialMode: "system",
    root,
    win,
  });

  const snapshots = [];
  const unsubscribe = controller.subscribe((snap) => snapshots.push(snap));

  assert.deepEqual(controller.getSnapshot(), {
    mode: "system",
    osReduced: false,
    effectiveReduced: false,
  });

  // OS turns on reduced motion while mode === "system"
  media.matches = true;
  for (const fn of listeners) fn({ matches: true });
  assert.deepEqual(controller.getSnapshot(), {
    mode: "system",
    osReduced: true,
    effectiveReduced: true,
  });

  // Explicit "on" overrides OS reduced motion
  controller.setMode("on");
  assert.equal(root.dataset.motion, "on");
  assert.deepEqual(controller.getSnapshot(), {
    mode: "on",
    osReduced: true,
    effectiveReduced: false,
  });

  // Explicit "off" forces reduced motion even when OS disables it
  media.matches = false;
  for (const fn of listeners) fn({ matches: false });
  controller.setMode("off");
  assert.equal(root.dataset.motion, "off");
  assert.deepEqual(controller.getSnapshot(), {
    mode: "off",
    osReduced: false,
    effectiveReduced: true,
  });

  // Back to system clears data-motion
  controller.setMode("system");
  assert.equal("motion" in root.dataset, false);
  assert.equal(snapshots.length, 5);

  unsubscribe();
  controller.destroy();
  assert.equal(listeners.size, 0);
});
