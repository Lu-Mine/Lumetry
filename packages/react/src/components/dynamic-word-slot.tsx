"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffectiveReducedMotion,
  useIsomorphicLayoutEffect,
} from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface DynamicWordSlotProps
  extends Omit<React.ComponentPropsWithoutRef<"span">, "children"> {
  text: string;
}

const WORD_TRANSITION = {
  duration: 0.24,
  ease: [0.16, 1, 0.3, 1] as const,
};

export function DynamicWordSlot({
  text,
  className,
  ...props
}: DynamicWordSlotProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const [widthPx, setWidthPx] = React.useState<number | null>(null);
  const [readyToAnimate, setReadyToAnimate] = React.useState(false);
  const [textState, setTextState] = React.useState({ text, changeId: 0 });

  if (textState.text !== text) {
    setTextState({ text, changeId: textState.changeId + 1 });
  }

  const measureWidth = React.useCallback(() => {
    const el = measureRef.current;
    if (!el) return;
    if ((el.textContent ?? "").length === 0) {
      setWidthPx(0);
      return;
    }
    const next = Math.ceil(el.getBoundingClientRect().width * 10) / 10;
    if (next > 0) {
      setWidthPx(next);
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion) {
      setReadyToAnimate(false);
      setWidthPx(null);
      return;
    }
    measureWidth();
  }, [text, reducedMotion, measureWidth]);

  React.useEffect(() => {
    if (reducedMotion) {
      setReadyToAnimate(false);
      return;
    }
    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (!cancelled) {
        setReadyToAnimate(true);
      }
    });

    const el = measureRef.current;
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        if (!cancelled) {
          measureWidth();
        }
      });
      observer.observe(el);
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          measureWidth();
        }
      });
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [reducedMotion, measureWidth]);

  if (reducedMotion) {
    return (
      <span
        data-slot="dynamic-word-slot"
        className={cn("inline-flex items-center whitespace-nowrap", className)}
        {...props}
      >
        <motion.span
          key={`${textState.changeId}-${text}`}
          initial={textState.changeId > 0 ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          className="inline-block whitespace-nowrap"
        >
          {text}
        </motion.span>
      </span>
    );
  }

  return (
    <span
      data-slot="dynamic-word-slot"
      className={cn("relative inline-flex items-center", className)}
      {...props}
    >
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 left-0 whitespace-nowrap"
      >
        {text}
      </span>
      <span
        style={widthPx !== null ? { width: `${widthPx}px` } : undefined}
        className={cn(
          "relative inline-grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden py-[0.08em] -my-[0.08em] whitespace-nowrap",
          readyToAnimate &&
            "transition-[width] duration-[240ms] ease-[var(--lm-ease-out)]",
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none invisible col-start-1 row-start-1 select-none"
        >
          {"\u200B"}
        </span>
        <AnimatePresence mode="sync" initial={false}>
          <motion.span
            key={`${textState.changeId}-${text}`}
            initial={readyToAnimate ? { opacity: 0, y: 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={WORD_TRANSITION}
            className="col-start-1 row-start-1 inline-block whitespace-nowrap"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
