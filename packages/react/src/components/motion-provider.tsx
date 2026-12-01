"use client";

import * as React from "react";
import { MotionConfig } from "motion/react";
import {
  applyMotionMode,
  readMotionMode,
  resolveMotionPreference,
  useDomMotionState,
  useIsomorphicLayoutEffect,
  type MotionMode,
} from "../lib/motion-preference";

export interface MotionPreferenceContextValue {
  mode: MotionMode;
  setMode: (mode: MotionMode) => void;
  osReduced: boolean;
  effectiveReduced: boolean;
}

const MotionPreferenceContext =
  React.createContext<MotionPreferenceContextValue | null>(null);

export interface MotionProviderProps {
  children: React.ReactNode;
  defaultMode?: MotionMode;
  mode?: MotionMode;
  onModeChange?: (mode: MotionMode) => void;
  /**
   * When true, confines the motion preference to this subtree without mutating
   * `document.documentElement.dataset.motion`. Useful for isolated previews.
   */
  scoped?: boolean;
}

export function MotionProvider({
  children,
  defaultMode,
  mode: controlledMode,
  onModeChange,
  scoped = false,
}: MotionProviderProps) {
  const [uncontrolledMode, setUncontrolledMode] = React.useState<MotionMode>(
    () => defaultMode ?? (scoped ? "system" : readMotionMode()),
  );
  const mode = controlledMode ?? uncontrolledMode;

  const { osReduced } = useDomMotionState();

  useIsomorphicLayoutEffect(() => {
    if (scoped) return;
    const previousMode = readMotionMode();
    return () => {
      applyMotionMode(previousMode);
    };
  }, [scoped]);

  useIsomorphicLayoutEffect(() => {
    if (scoped) return;
    applyMotionMode(mode);
  }, [mode, scoped]);

  const setMode = React.useCallback(
    (nextMode: MotionMode) => {
      if (controlledMode === undefined) {
        setUncontrolledMode(nextMode);
      }
      onModeChange?.(nextMode);
    },
    [controlledMode, onModeChange],
  );

  const effectiveReduced = resolveMotionPreference(mode, osReduced);
  const reducedMotionProp =
    mode === "off" ? "always" : mode === "on" ? "never" : "user";

  const value = React.useMemo<MotionPreferenceContextValue>(
    () => ({
      mode,
      setMode,
      osReduced,
      effectiveReduced,
    }),
    [mode, setMode, osReduced, effectiveReduced],
  );

  const content = (
    <MotionPreferenceContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotionProp}>{children}</MotionConfig>
    </MotionPreferenceContext.Provider>
  );

  if (scoped) {
    return (
      <div
        data-slot="motion-scope"
        data-motion={mode === "system" ? undefined : mode}
      >
        {content}
      </div>
    );
  }

  return content;
}

export function useMotionPreference(): MotionPreferenceContextValue {
  const ctx = React.useContext(MotionPreferenceContext);
  const domState = useDomMotionState();

  const fallbackSetMode = React.useCallback((nextMode: MotionMode) => {
    applyMotionMode(nextMode);
  }, []);

  if (ctx) return ctx;
  return {
    mode: domState.mode,
    setMode: fallbackSetMode,
    osReduced: domState.osReduced,
    effectiveReduced: domState.effectiveReduced,
  };
}

export type { MotionMode };
