/*
 * Derived from xLumi (Copyright (c) 2026 Naresh Khatri, MIT License).
 * Refactored for Lumetry: decoupled from app-specific hooks, consumes --lm-*
 * semantic tokens, and caches item center coordinates to prevent layout thrashing.
 */
"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  useEffectiveReducedMotion,
  useIsomorphicLayoutEffect,
} from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface FloatingDockItem {
  id?: string;
  title: string;
  icon: React.ReactNode;
  href?: string;
  onClick?: () => void;
  active?: boolean;
}

export interface FloatingDockProps {
  items: readonly FloatingDockItem[];
  className?: string;
  navClassName?: string;
  itemClassName?: string;
  ariaLabel?: string;
}

function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = React.useState(false);

  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const media = window.matchMedia("(pointer: coarse)");
    const sync = () => setCoarse(media.matches);
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);

  return coarse;
}

export function FloatingDock({
  items,
  className,
  navClassName,
  itemClassName,
  ariaLabel = "快捷停靠栏",
}: FloatingDockProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const isCoarsePointer = useCoarsePointer();
  const disableWave = reducedMotion || isCoarsePointer;

  const mouseX = useMotionValue(Infinity);
  const [measureVersion, setMeasureVersion] = React.useState(0);
  const navRef = React.useRef<HTMLElement>(null);
  const lastLeaveTimeRef = React.useRef(0);

  const bumpMeasure = React.useCallback(() => {
    setMeasureVersion((v) => v + 1);
  }, []);

  React.useEffect(() => {
    if (disableWave) {
      mouseX.set(Infinity);
    }
  }, [disableWave, mouseX]);

  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(bumpMeasure);
    observer.observe(nav);
    window.addEventListener("scroll", bumpMeasure, { passive: true });
    window.addEventListener("resize", bumpMeasure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", bumpMeasure);
      window.removeEventListener("resize", bumpMeasure);
    };
  }, [bumpMeasure, items.length]);

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      data-slot="floating-dock"
      className={cn(
        "relative flex min-h-[108px] w-full items-end justify-center pt-7 select-none",
        navClassName,
      )}
    >
      <div
        onPointerEnter={(event) => {
          if (!disableWave) {
            if (performance.now() - lastLeaveTimeRef.current > 450) {
              bumpMeasure();
            }
            mouseX.set(event.clientX);
          }
        }}
        onPointerMove={(event) => {
          mouseX.set(disableWave ? Infinity : event.clientX);
        }}
        onPointerLeave={() => {
          lastLeaveTimeRef.current = performance.now();
          mouseX.set(Infinity);
        }}
        className={cn(
          "flex min-h-[60px] flex-wrap items-end justify-center gap-2 rounded-xl border border-line bg-surface/90 px-3 py-2.5 shadow-[var(--lm-shadow-md)] backdrop-blur-md sm:gap-2.5",
          className,
        )}
      >
        {items.map((item, index) => (
          <DockItemContainer
            key={item.id ?? `${item.title}-${index}`}
            item={item}
            mouseX={mouseX}
            disableWave={disableWave}
            measureVersion={measureVersion}
            className={itemClassName}
          />
        ))}
      </div>
    </nav>
  );
}

interface DockItemContainerProps {
  item: FloatingDockItem;
  mouseX: MotionValue<number>;
  disableWave: boolean;
  measureVersion: number;
  className?: string;
}

const SPRING_CONFIG = { mass: 0.1, stiffness: 150, damping: 12 };

function DockItemContainer({
  item,
  mouseX,
  disableWave,
  measureVersion,
  className,
}: DockItemContainerProps) {
  const itemRef = React.useRef<HTMLDivElement>(null);
  const centerX = useMotionValue(0);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = itemRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    centerX.set(rect.left + rect.width / 2);
  }, [centerX, measureVersion]);

  const distance = useTransform([mouseX, centerX], (latest) => {
    const pointerX = latest[0] as number;
    const cachedCenter = latest[1] as number;
    if (!Number.isFinite(pointerX)) return Infinity;
    return pointerX - cachedCenter;
  });

  const targetSize = useTransform(distance, [-140, 0, 140], [38, 56, 38]);
  const targetIconSize = useTransform(distance, [-140, 0, 140], [18, 28, 18]);

  const size = useSpring(targetSize, SPRING_CONFIG);
  const iconSize = useSpring(targetIconSize, SPRING_CONFIG);

  const showLabel = hovered || focused;

  const content = (
    <>
      <AnimatePresence>
        {showLabel ? (
          <motion.span
            initial={disableWave ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={disableWave ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={
              disableWave
                ? { duration: 0 }
                : { duration: 0.12, ease: [0.16, 1, 0.3, 1] }
            }
            className="pointer-events-none absolute -top-8 left-1/2 z-[var(--lm-z-popover)] -translate-x-1/2 rounded-sm border border-line-strong bg-popover px-2 py-0.5 text-xs font-medium whitespace-nowrap text-ink shadow-[var(--lm-shadow-sm)]"
          >
            {item.title}
          </motion.span>
        ) : null}
      </AnimatePresence>

      <motion.span
        style={
          disableWave
            ? { width: 18, height: 18 }
            : { width: iconSize, height: iconSize }
        }
        className="flex items-center justify-center [&_svg]:size-full"
      >
        {item.icon}
      </motion.span>
    </>
  );

  const interactiveClasses = cn(
    "relative flex aspect-square items-center justify-center rounded-lg border transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none focus-visible:ring-3 focus-visible:ring-ring",
    item.active
      ? "border-accent bg-accent-soft text-accent"
      : "border-line bg-bg-subtle text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink",
    className,
  );

  return (
    <motion.div
      ref={itemRef}
      style={
        disableWave ? { width: 38, height: 38 } : { width: size, height: size }
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex items-center justify-center"
    >
      {item.href ? (
        <a
          href={item.href}
          aria-label={item.title}
          onClick={item.onClick}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn(interactiveClasses, "size-full")}
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          aria-label={item.title}
          aria-pressed={item.active}
          onClick={item.onClick}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn(interactiveClasses, "size-full cursor-pointer")}
        >
          {content}
        </button>
      )}
    </motion.div>
  );
}
