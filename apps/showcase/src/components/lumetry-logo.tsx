"use client";

import type { SVGProps } from "react";
import { motion } from "motion/react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffectiveReducedMotion } from "@lumetry/react";

export interface LumetryMarkProps
  extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  /** Optical square size in pixels. Defaults to 24. */
  size?: number;
}

/**
 * Geometric Lumetry brand mark on an exact 32x32 integer grid.
 *
 * Construction:
 * - Primary bottom-left L-frame (`currentColor`) and 180-degree mirrored
 *   calibration arm (`currentColor` at 0.30 opacity) share concentric radii
 *   (R=5 outer, r=2 inner) and 45-degree mitered terminals.
 * - Centered focal lumen prism (`var(--lm-accent)`) sits flush along the
 *   collinear 45-degree diagonal corridor with exact 4-unit clearance.
 */
export function LumetryMark({
  size = 24,
  className,
  "aria-label": ariaLabel,
  ...props
}: LumetryMarkProps) {
  const isDecorative = !ariaLabel && !props["aria-labelledby"];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={isDecorative ? undefined : "img"}
      aria-label={ariaLabel}
      aria-hidden={isDecorative ? true : undefined}
      className={twMerge(clsx("shrink-0", className))}
      {...props}
    >
      <path
        d="M9 3H24A5 5 0 0 1 29 8V23L26 20V8A2 2 0 0 0 24 6H12Z"
        fill="currentColor"
        fillOpacity="0.3"
      />
      <path
        d="M3 9L6 12V24A2 2 0 0 0 8 26H20L23 29H8A5 5 0 0 1 3 24Z"
        fill="currentColor"
      />
      <path
        d="M16 10L22 16L16 22L10 16Z"
        fill="var(--lm-accent)"
      />
    </svg>
  );
}

export interface LumetryLogoProps {
  /** Optical size in pixels for the icon mark. Defaults to 24. */
  size?: number;
  /** Whether to render the "Lumetry" wordmark beside the mark. Defaults to true. */
  showWordmark?: boolean;
  className?: string;
}

/**
 * Lumetry brand lockup combining `LumetryMark` with the display wordmark.
 * Adapts automatically to Light/Dark themes and every `--lm-accent` skin.
 */
export function LumetryLogo({
  size = 24,
  showWordmark = true,
  className,
}: LumetryLogoProps) {
  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex select-none items-center gap-2 text-sm text-ink",
          className,
        ),
      )}
    >
      <LumetryMark
        size={size}
        aria-label={showWordmark ? undefined : "Lumetry"}
      />
      {showWordmark ? (
        <span className="font-display font-semibold leading-none tracking-[var(--lm-track-tight)]">
          Lumetry
        </span>
      ) : null}
    </span>
  );
}

export interface LumetryHeroEmblemProps {
  /** Optical size in pixels for the central mark. Defaults to 84. */
  size?: number;
  className?: string;
}

/**
 * Animated geometric Hero emblem for Lumetry.
 * - Concentric calibration rings rotate smoothly in opposite directions.
 * - The upper-right calibration arm and lower-left L-frame breathe symmetrically along the 45° corridor.
 * - The central lumen prism pulses and rotates smoothly in a continuous loop.
 * - Honors `useEffectiveReducedMotion()` (freezes cleanly when motion is off).
 */
export function LumetryHeroEmblem({
  size = 84,
  className,
}: LumetryHeroEmblemProps) {
  const reducedMotion = useEffectiveReducedMotion();

  return (
    <div
      aria-hidden="true"
      data-slot="hero-emblem"
      className={twMerge(
        clsx(
          "relative flex size-40 shrink-0 items-center justify-center rounded-xl border border-line bg-bg-subtle/70 shadow-[var(--lm-shadow-sm)] sm:size-44",
          className,
        ),
      )}
    >
      {/* Subtle radial accent aura */}
      <motion.div
        animate={
          reducedMotion
            ? { opacity: 0.45, scale: 1 }
            : { opacity: [0.32, 0.62, 0.32], scale: [0.92, 1.08, 0.92] }
        }
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
        }
        className="pointer-events-none absolute size-24 rounded-pill bg-accent/20 blur-xl"
      />

      {/* Precision outer dashed calibration ring */}
      <motion.svg
        viewBox="0 0 160 160"
        fill="none"
        className="pointer-events-none absolute inset-0 size-full text-line-strong"
        animate={reducedMotion ? { rotate: 0 } : { rotate: 360 }}
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 28, repeat: Infinity, ease: "linear" }
        }
      >
        <circle
          cx="80"
          cy="80"
          r="66"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 6"
          opacity="0.7"
        />
        <circle cx="80" cy="14" r="2.2" fill="var(--lm-accent)" opacity="0.85" />
        <circle cx="146" cy="80" r="1.6" fill="currentColor" opacity="0.65" />
        <circle cx="80" cy="146" r="1.6" fill="currentColor" opacity="0.65" />
        <circle cx="14" cy="80" r="1.6" fill="currentColor" opacity="0.65" />
      </motion.svg>

      {/* Inner hairline ring counter-rotating */}
      <motion.svg
        viewBox="0 0 160 160"
        fill="none"
        className="pointer-events-none absolute inset-0 size-full text-line"
        animate={reducedMotion ? { rotate: 0 } : { rotate: -360 }}
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 20, repeat: Infinity, ease: "linear" }
        }
      >
        <circle
          cx="80"
          cy="80"
          r="52"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="18 10"
        />
      </motion.svg>

      {/* Animated Lumetry geometric mark */}
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-[1] text-ink"
        animate={
          reducedMotion
            ? { y: 0 }
            : { y: [-2, 2, -2] }
        }
        transition={
          reducedMotion
            ? { duration: 0.15 }
            : { duration: 4.4, repeat: Infinity, ease: "easeInOut" }
        }
      >
        {/* Upper-right calibration arm */}
        <motion.path
          d="M9 3H24A5 5 0 0 1 29 8V23L26 20V8A2 2 0 0 0 24 6H12Z"
          fill="currentColor"
          animate={
            reducedMotion
              ? { x: 0, y: 0, fillOpacity: 0.3 }
              : {
                  x: [0, 1.1, 0],
                  y: [0, -1.1, 0],
                  fillOpacity: [0.28, 0.48, 0.28],
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
          }
        />

        {/* Lower-left primary L-frame */}
        <motion.path
          d="M3 9L6 12V24A2 2 0 0 0 8 26H20L23 29H8A5 5 0 0 1 3 24Z"
          fill="currentColor"
          animate={
            reducedMotion
              ? { x: 0, y: 0 }
              : {
                  x: [0, -1.1, 0],
                  y: [0, 1.1, 0],
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
          }
        />

        {/* Centered accent lumen prism */}
        <motion.path
          d="M16 10L22 16L16 22L10 16Z"
          fill="var(--lm-accent)"
          style={{ transformOrigin: "16px 16px" }}
          animate={
            reducedMotion
              ? { scale: 1, rotate: 0 }
              : {
                  scale: [1, 1.12, 1],
                  rotate: [0, 90, 90, 180, 180, 270, 270, 360],
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  scale: {
                    duration: 3.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                  rotate: {
                    duration: 9.6,
                    repeat: Infinity,
                    ease: [0.16, 1, 0.3, 1],
                  },
                }
          }
        />
      </motion.svg>
    </div>
  );
}
