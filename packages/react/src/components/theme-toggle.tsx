"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { isReducedMotionActive } from "../lib/motion-preference";
import { cn } from "../lib/utils";
import { Button } from "./button";

export type LumetryTheme = "light" | "dark";

export interface ThemeToggleProps
  extends Pick<
    React.ComponentPropsWithRef<typeof Button>,
    "variant" | "size" | "disabled" | "className" | "ref"
  > {
  theme?: LumetryTheme;
  onThemeChange?: (nextTheme: LumetryTheme) => void;
  /** Enable View Transition / synchronized CSS dissolve on toggle (default true). */
  transition?: boolean;
  ariaLabel?: string;
}

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

function readDomTheme(): LumetryTheme {
  if (typeof document === "undefined") return "light";
  const root = document.documentElement;
  if (root.classList.contains("dark") || root.dataset.theme === "dark") {
    return "dark";
  }
  if (root.dataset.theme === "light") {
    return "light";
  }
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_SCHEME_QUERY).matches
  ) {
    return "dark";
  }
  return "light";
}

export function ThemeToggle({
  theme,
  onThemeChange,
  transition = true,
  variant = "outline",
  size = "icon-sm",
  disabled,
  className,
  ariaLabel = "切换明暗主题",
  ref,
}: ThemeToggleProps) {
  const [uncontrolledTheme, setUncontrolledTheme] =
    React.useState<LumetryTheme>("light");

  const transitionTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  React.useEffect(() => {
    if (theme !== undefined) return;
    const syncFromDom = () => setUncontrolledTheme(readDomTheme());
    syncFromDom();

    let observer: MutationObserver | null = null;
    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(syncFromDom);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      });
    }

    const media =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia(DARK_SCHEME_QUERY)
        : null;
    media?.addEventListener?.("change", syncFromDom);

    return () => {
      observer?.disconnect();
      media?.removeEventListener?.("change", syncFromDom);
    };
  }, [theme]);

  React.useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
      if (typeof document !== "undefined") {
        delete document.documentElement.dataset.themeTransition;
      }
    };
  }, []);

  const activeTheme = theme ?? uncontrolledTheme;
  const isDark = activeTheme === "dark";
  const nextTheme: LumetryTheme = isDark ? "light" : "dark";

  const handleToggle = () => {
    const applyUncontrolled = () => {
      if (typeof document !== "undefined") {
        const root = document.documentElement;
        root.classList.toggle("dark", nextTheme === "dark");
        root.dataset.theme = nextTheme;
        root.style.colorScheme = nextTheme;
      }
      setUncontrolledTheme(nextTheme);
    };

    const runToggle = () => {
      if (theme === undefined) {
        applyUncontrolled();
      }
      onThemeChange?.(nextTheme);
    };

    if (typeof document === "undefined" || !transition || isReducedMotionActive()) {
      runToggle();
      return;
    }

    const root = document.documentElement;
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (typeof docWithVT.startViewTransition === "function") {
      try {
        const vt = docWithVT.startViewTransition(() => {
          flushSync(() => {
            runToggle();
          });
        });
        vt.finished.catch(() => {});
        return;
      } catch {
        // Fall through to synchronized CSS transition if View Transition is unavailable.
      }
    }

    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
    }
    root.dataset.themeTransition = "css";
    runToggle();
    transitionTimerRef.current = setTimeout(() => {
      transitionTimerRef.current = null;
      delete root.dataset.themeTransition;
    }, 460);
  };

  return (
    <Button
      ref={ref}
      type="button"
      variant={variant}
      size={size}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={nextTheme === "light" ? "切换浅色主题" : "切换深色主题"}
      onClick={handleToggle}
      className={cn("relative", className)}
    >
      <Sun
        aria-hidden="true"
        data-slot="theme-toggle-icon"
        data-dark={isDark ? "true" : "false"}
        className={cn(
          "size-4 transition-[rotate,scale,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-in-out)]",
          isDark ? "-rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
        )}
      />
      <Moon
        aria-hidden="true"
        data-slot="theme-toggle-icon"
        data-dark={isDark ? "true" : "false"}
        className={cn(
          "absolute size-4 transition-[rotate,scale,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-in-out)]",
          isDark ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0",
        )}
      />
      <span className="sr-only">{ariaLabel}</span>
    </Button>
  );
}
