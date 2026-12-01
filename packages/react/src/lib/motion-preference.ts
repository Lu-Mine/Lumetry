"use client";

import * as React from "react";
import { useReducedMotionConfig } from "motion/react";

export type MotionMode = "system" | "on" | "off";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function parseMotionAttribute(
  value: string | null | undefined,
): MotionMode {
  if (value === "on" || value === "off") return value;
  return "system";
}

export function resolveMotionPreference(
  mode: MotionMode,
  osReduced: boolean,
): boolean {
  if (mode === "off") return true;
  if (mode === "on") return false;
  return osReduced;
}

export function readMotionMode(): MotionMode {
  if (typeof document === "undefined") return "system";
  return parseMotionAttribute(document.documentElement.dataset.motion);
}

export function applyMotionMode(mode: MotionMode): void {
  if (typeof document === "undefined") return;
  if (mode === "system") {
    delete document.documentElement.dataset.motion;
  } else {
    document.documentElement.dataset.motion = mode;
  }
  notifyAll();
}

export function readOsReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return Boolean(window.matchMedia(REDUCED_MOTION_QUERY).matches);
}

export function isReducedMotionActive(): boolean {
  return resolveMotionPreference(readMotionMode(), readOsReducedMotion());
}

type Listener = () => void;

const listeners = new Set<Listener>();
let mediaQuery: MediaQueryList | null = null;
let mutationObserver: MutationObserver | null = null;

function notifyAll() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeMotionStore(listener: Listener): () => void {
  listeners.add(listener);

  if (listeners.size === 1 && typeof window !== "undefined") {
    if (typeof window.matchMedia === "function") {
      mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
      mediaQuery.addEventListener?.("change", notifyAll);
    }
    if (
      typeof MutationObserver !== "undefined" &&
      typeof document !== "undefined"
    ) {
      mutationObserver = new MutationObserver(notifyAll);
      mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-motion"],
      });
    }
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      mediaQuery?.removeEventListener?.("change", notifyAll);
      mediaQuery = null;
      mutationObserver?.disconnect();
      mutationObserver = null;
    }
  };
}

function getEffectiveReducedSnapshot(): boolean {
  return isReducedMotionActive();
}

function getMotionModeSnapshot(): MotionMode {
  return readMotionMode();
}

function getOsReducedSnapshot(): boolean {
  return readOsReducedMotion();
}

/**
 * Standalone, zero-provider reduced-motion hook.
 * Priority: explicit `html[data-motion="on" | "off"]` > `<MotionConfig>` > OS `prefers-reduced-motion`.
 */
export function useEffectiveReducedMotion(): boolean {
  const domMode = React.useSyncExternalStore(
    subscribeMotionStore,
    getMotionModeSnapshot,
    () => "system" as MotionMode,
  );
  const domReduced = React.useSyncExternalStore(
    subscribeMotionStore,
    getEffectiveReducedSnapshot,
    () => false,
  );
  const motionConfigReduced = useReducedMotionConfig();

  if (domMode === "off") return true;
  if (domMode === "on") return false;
  if (motionConfigReduced === true) return true;
  return domReduced;
}

export function useDomMotionState(): {
  mode: MotionMode;
  osReduced: boolean;
  effectiveReduced: boolean;
} {
  const mode = React.useSyncExternalStore(
    subscribeMotionStore,
    getMotionModeSnapshot,
    () => "system" as MotionMode,
  );
  const osReduced = React.useSyncExternalStore(
    subscribeMotionStore,
    getOsReducedSnapshot,
    () => false,
  );
  return {
    mode,
    osReduced,
    effectiveReduced: resolveMotionPreference(mode, osReduced),
  };
}

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
