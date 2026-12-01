/*
 * Derived from xLumi (Copyright (c) 2026 Naresh Khatri, MIT License).
 * Rewritten for Lumetry: zero-GSAP pure requestAnimationFrame timeline-anchored
 * elastic.out(1, 0.5) / elastic.out(1, 0.35) kinematics, --lm-* semantic
 * tokens, scoped container support, and automatic coarse-pointer /
 * reduced-motion degradation.
 */
"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface ElasticCursorProps {
  containerRef?: React.RefObject<HTMLElement | null>;
  enabled?: boolean;
  selector?: string;
  invert?: boolean;
  wrapsTarget?: boolean;
  movesTarget?: boolean;
  diameter?: number;
  wrapPadding?: number;
  wrapRadius?: number;
  magneticPull?: number;
  maxPull?: number;
  className?: string;
  dotClassName?: string;
}

interface BoundsSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

interface SpringBackEntry {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  startTime: number;
}

interface CursorPhysics {
  rafId: number;
  prevFrameTime: number;
  moved: boolean;
  focused: boolean;
  hidden: boolean;
  inScope: boolean;
  pointerX: number;
  pointerY: number;
  hasPendingMove: boolean;
  pendingTargetX: number;
  pendingTargetY: number;
  posX: number;
  posY: number;
  velX: number;
  velY: number;
  tweenActive: boolean;
  tweenStartX: number;
  tweenStartY: number;
  tweenTargetX: number;
  tweenTargetY: number;
  tweenStartTime: number;
  jellyX: number;
  jellyY: number;
  jellyW: number;
  jellyH: number;
  jellyR: number;
  jellySx: number;
  jellySy: number;
  jellyRot: number;
  exitingWrap: boolean;
  alpha: number;
  dotAlpha: number;
  activeEl: HTMLElement | null;
  activeBase: BoundsSnapshot | null;
  activeOffX: number;
  activeOffY: number;
  springBack: Map<HTMLElement, SpringBackEntry>;
}

const FREE_ROAM_DURATION_MS = 1500;
const RELEASE_DURATION_MS = 700;
const INVERT_BACKDROP_FILTER = "invert(100%) sepia(24%) saturate(145%)";
const COARSE_MEDIA_QUERY = "(pointer: coarse), (hover: none)";

function subscribeCoarsePointer(callback: () => void): () => void {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }
  const media = window.matchMedia(COARSE_MEDIA_QUERY);
  media.addEventListener?.("change", callback);
  return () => media.removeEventListener?.("change", callback);
}

function getCoarseSnapshot(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia(COARSE_MEDIA_QUERY).matches;
}

function getCoarseServerSnapshot(): boolean {
  return false;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// Exact GSAP elastic.out(amplitude = 1, period) equation
function elasticOut(t: number, period: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const s = period / 4;
  return (
    Math.pow(2, -10 * t) * Math.sin(((t - s) * (Math.PI * 2)) / period) + 1
  );
}

// Frame-rate-independent equivalent of 60fps lerp(a, b, factor60)
function lerpFrame(
  current: number,
  target: number,
  factor60: number,
  dt: number,
): number {
  const alpha = 1 - Math.pow(1 - factor60, dt * 60);
  return current + (target - current) * alpha;
}

function measureElement(el: HTMLElement): BoundsSnapshot {
  const r = el.getBoundingClientRect();
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
  };
}

function isInsideContainer(
  container: HTMLElement | null | undefined,
  clientX: number,
  clientY: number,
): boolean {
  if (!container) return true;
  const r = container.getBoundingClientRect();
  return (
    clientX >= r.left &&
    clientX <= r.right &&
    clientY >= r.top &&
    clientY <= r.bottom
  );
}

export function ElasticCursor({
  containerRef,
  enabled = true,
  selector = "[data-magnetic], .cursor-can-hover",
  invert = true,
  wrapsTarget = true,
  movesTarget = true,
  diameter = 50,
  wrapPadding = 8,
  wrapRadius = 12,
  magneticPull = 0.35,
  maxPull = 12,
  className,
  dotClassName,
}: ElasticCursorProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const isCoarsePointer = React.useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarseSnapshot,
    getCoarseServerSnapshot,
  );
  const isClient = useIsClient();
  const activeMode = enabled && !reducedMotion && !isCoarsePointer;
  const portalTarget =
    isClient && typeof document !== "undefined" ? document.body : null;

  const jellyRef = React.useRef<HTMLDivElement>(null);
  const dotRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!activeMode || !portalTarget) return;
    const jellyEl = jellyRef.current;
    const dotEl = dotRef.current;
    if (!jellyEl || !dotEl) return;

    const physics: CursorPhysics = {
      rafId: 0,
      prevFrameTime: 0,
      moved: false,
      focused: true,
      hidden: false,
      inScope: containerRef ? false : true,
      pointerX: 0,
      pointerY: 0,
      hasPendingMove: false,
      pendingTargetX: 0,
      pendingTargetY: 0,
      posX: 0,
      posY: 0,
      velX: 0,
      velY: 0,
      tweenActive: false,
      tweenStartX: 0,
      tweenStartY: 0,
      tweenTargetX: 0,
      tweenTargetY: 0,
      tweenStartTime: 0,
      jellyX: 0,
      jellyY: 0,
      jellyW: diameter,
      jellyH: diameter,
      jellyR: diameter / 2,
      jellySx: 1,
      jellySy: 1,
      jellyRot: 0,
      exitingWrap: false,
      alpha: 0,
      dotAlpha: 0,
      activeEl: null,
      activeBase: null,
      activeOffX: 0,
      activeOffY: 0,
      springBack: new Map(),
    };

    const releaseTarget = () => {
      const el = physics.activeEl;
      if (el && movesTarget && el.isConnected) {
        physics.springBack.set(el, {
          startX: physics.activeOffX,
          startY: physics.activeOffY,
          currentX: physics.activeOffX,
          currentY: physics.activeOffY,
          startTime: -1,
        });
      } else if (el) {
        el.style.translate = "";
        el.style.willChange = "";
      }
      physics.activeEl = null;
      physics.activeBase = null;
      physics.activeOffX = 0;
      physics.activeOffY = 0;
      if (wrapsTarget) {
        physics.exitingWrap = true;
      }
    };

    const acquireTarget = (el: HTMLElement) => {
      const existingSpring = physics.springBack.get(el);
      if (existingSpring) {
        physics.activeOffX = existingSpring.currentX;
        physics.activeOffY = existingSpring.currentY;
        physics.springBack.delete(el);
      } else {
        physics.activeOffX = 0;
        physics.activeOffY = 0;
      }

      const rawRect = measureElement(el);
      physics.activeEl = el;
      physics.activeBase = {
        left: rawRect.left - physics.activeOffX,
        top: rawRect.top - physics.activeOffY,
        width: rawRect.width,
        height: rawRect.height,
        cx: rawRect.left - physics.activeOffX + rawRect.width / 2,
        cy: rawRect.top - physics.activeOffY + rawRect.height / 2,
      };
      physics.exitingWrap = false;
      if (movesTarget) {
        el.style.willChange = "translate";
      }
    };

    const tick = (now: number) => {
      physics.rafId = 0;
      const frameTime = now;
      const dt =
        physics.prevFrameTime > 0
          ? clamp((frameTime - physics.prevFrameTime) / 1000, 0.001, 0.05)
          : 1 / 60;
      physics.prevFrameTime = frameTime;

      // 1. Advance active free-roam elastic.out(1, 0.5) tween to frameTime
      if (physics.tweenActive) {
        const u = clamp(
          (frameTime - physics.tweenStartTime) / FREE_ROAM_DURATION_MS,
          0,
          1,
        );
        if (u >= 1) {
          physics.posX = physics.tweenTargetX;
          physics.posY = physics.tweenTargetY;
          physics.velX = 0;
          physics.velY = 0;
          physics.tweenActive = false;
        } else {
          const e = elasticOut(u, 0.5);
          physics.posX =
            physics.tweenStartX +
            (physics.tweenTargetX - physics.tweenStartX) * e;
          physics.posY =
            physics.tweenStartY +
            (physics.tweenTargetY - physics.tweenStartY) * e;
          physics.velX = (physics.tweenTargetX - physics.posX) * 1.2;
          physics.velY = (physics.tweenTargetY - physics.posY) * 1.2;
        }
      }

      // 2. Anchor any pending pointer move to the previous tick's timestamp
      //    so the new tween starts from the Step-1-advanced pos and evaluates
      //    one full frame step (exact GSAP timeline-anchored semantics).
      if (physics.hasPendingMove) {
        physics.hasPendingMove = false;
        physics.tweenStartTime = frameTime - dt * 1000;
        physics.tweenStartX = physics.posX;
        physics.tweenStartY = physics.posY;
        physics.tweenTargetX = physics.pendingTargetX;
        physics.tweenTargetY = physics.pendingTargetY;
        physics.tweenActive = true;

        const u = clamp((dt * 1000) / FREE_ROAM_DURATION_MS, 0, 1);
        const e = elasticOut(u, 0.5);
        physics.posX =
          physics.tweenStartX +
          (physics.tweenTargetX - physics.tweenStartX) * e;
        physics.posY =
          physics.tweenStartY +
          (physics.tweenTargetY - physics.tweenStartY) * e;
        physics.velX = (physics.tweenTargetX - physics.posX) * 1.2;
        physics.velY = (physics.tweenTargetY - physics.posY) * 1.2;
      }

      // 3. Guard against unmounted active magnetic targets
      if (physics.activeEl && !physics.activeEl.isConnected) {
        physics.activeEl = null;
        physics.activeBase = null;
        physics.activeOffX = 0;
        physics.activeOffY = 0;
        if (wrapsTarget) {
          physics.exitingWrap = true;
        }
      }

      // 4. Elastic.out(1, 0.35) spring-back for released magnetic elements
      for (const [el, sb] of physics.springBack.entries()) {
        if (!el.isConnected) {
          physics.springBack.delete(el);
          continue;
        }
        if (sb.startTime < 0) {
          sb.startTime = frameTime - dt * 1000;
        }
        const u = clamp(
          (frameTime - sb.startTime) / RELEASE_DURATION_MS,
          0,
          1,
        );
        if (u >= 1) {
          el.style.translate = "";
          el.style.willChange = "";
          physics.springBack.delete(el);
        } else {
          const e = elasticOut(u, 0.35);
          sb.currentX = sb.startX * (1 - e);
          sb.currentY = sb.startY * (1 - e);
          el.style.translate = `${sb.currentX.toFixed(2)}px ${sb.currentY.toFixed(2)}px`;
        }
      }

      const active = physics.activeEl;
      const base = physics.activeBase;
      const wrapping = Boolean(active && base && wrapsTarget);
      const pulling = Boolean(active && base && movesTarget);
      const visible =
        physics.moved &&
        physics.focused &&
        !physics.hidden &&
        physics.inScope;

      const targetAlpha = visible ? 1 : 0;
      const targetDotAlpha = visible && !wrapping ? 1 : 0;
      physics.alpha = lerpFrame(physics.alpha, targetAlpha, 0.16, dt);
      physics.dotAlpha = lerpFrame(physics.dotAlpha, targetDotAlpha, 0.16, dt);

      if (pulling && active && base) {
        const pullX = clamp(
          (physics.pointerX - base.cx) * magneticPull,
          -maxPull,
          maxPull,
        );
        const pullY = clamp(
          (physics.pointerY - base.cy) * magneticPull,
          -maxPull,
          maxPull,
        );
        physics.activeOffX = lerpFrame(physics.activeOffX, pullX, 0.25, dt);
        physics.activeOffY = lerpFrame(physics.activeOffY, pullY, 0.25, dt);
        active.style.translate = `${physics.activeOffX.toFixed(2)}px ${physics.activeOffY.toFixed(2)}px`;
      }

      if (wrapping && base) {
        const leadX = clamp((physics.pointerX - base.cx) * 0.12, -10, 10);
        const leadY = clamp((physics.pointerY - base.cy) * 0.12, -10, 10);
        const tx = base.cx + physics.activeOffX + leadX;
        const ty = base.cy + physics.activeOffY + leadY;
        physics.jellyX = lerpFrame(physics.jellyX, tx, 0.2, dt);
        physics.jellyY = lerpFrame(physics.jellyY, ty, 0.2, dt);
        physics.jellyW = lerpFrame(
          physics.jellyW,
          base.width + wrapPadding * 2,
          0.2,
          dt,
        );
        physics.jellyH = lerpFrame(
          physics.jellyH,
          base.height + wrapPadding * 2,
          0.2,
          dt,
        );
        physics.jellyR = lerpFrame(physics.jellyR, wrapRadius, 0.2, dt);
        physics.jellySx = lerpFrame(physics.jellySx, 1, 0.3, dt);
        physics.jellySy = lerpFrame(physics.jellySy, 1, 0.3, dt);
        physics.jellyRot = 0;
      } else {
        const dist = Math.hypot(physics.velX, physics.velY);
        const scale = Math.min(dist / 735, 0.35);
        const targetW = diameter + scale * 300;
        const targetH = diameter;
        const targetR = diameter / 2;

        if (physics.exitingWrap) {
          physics.jellyX = lerpFrame(physics.jellyX, physics.posX, 0.35, dt);
          physics.jellyY = lerpFrame(physics.jellyY, physics.posY, 0.35, dt);
          if (
            Math.abs(physics.jellyX - physics.posX) < 0.25 &&
            Math.abs(physics.jellyY - physics.posY) < 0.25
          ) {
            physics.jellyX = physics.posX;
            physics.jellyY = physics.posY;
            physics.exitingWrap = false;
          }
        } else {
          physics.jellyX = physics.posX;
          physics.jellyY = physics.posY;
        }

        // Match xLumi free-roam kinematics: direct velocity-axis alignment and
        // instant squash/stretch with crisp 0.4 width/height/radius recovery.
        // Because the capsule is 180°-symmetric, direct angle assignment lets
        // rapid reversals stay along the travel axis without swinging sideways.
        physics.jellyW = lerpFrame(physics.jellyW, targetW, 0.4, dt);
        physics.jellyH = lerpFrame(physics.jellyH, targetH, 0.4, dt);
        physics.jellyR = lerpFrame(physics.jellyR, targetR, 0.4, dt);
        physics.jellySx = 1 + scale;
        physics.jellySy = 1 - scale * 2;
        if (dist > 1e-4) {
          physics.jellyRot =
            (Math.atan2(physics.velY, physics.velX) * 180) / Math.PI;
        }
      }

      jellyEl.style.width = `${physics.jellyW.toFixed(2)}px`;
      jellyEl.style.height = `${physics.jellyH.toFixed(2)}px`;
      jellyEl.style.borderRadius = `${physics.jellyR.toFixed(2)}px`;
      jellyEl.style.opacity = `${physics.alpha.toFixed(3)}`;
      jellyEl.style.transform = `translate3d(${physics.jellyX.toFixed(2)}px, ${physics.jellyY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${physics.jellyRot.toFixed(2)}deg) scale(${physics.jellySx.toFixed(3)}, ${physics.jellySy.toFixed(3)})`;

      dotEl.style.opacity = `${physics.dotAlpha.toFixed(3)}`;
      dotEl.style.transform = `translate3d(${physics.pointerX.toFixed(2)}px, ${physics.pointerY.toFixed(2)}px, 0) translate(-50%, -50%)`;

      const settled =
        !physics.tweenActive &&
        !physics.hasPendingMove &&
        !physics.exitingWrap &&
        Math.abs(physics.jellyW - diameter) < 0.1 &&
        Math.abs(physics.jellyH - diameter) < 0.1 &&
        Math.abs(physics.jellyR - diameter / 2) < 0.1 &&
        Math.abs(physics.jellySx - 1) < 0.005 &&
        Math.abs(physics.jellySy - 1) < 0.005 &&
        Math.abs(physics.alpha - targetAlpha) < 0.005 &&
        Math.abs(physics.dotAlpha - targetDotAlpha) < 0.005 &&
        !physics.activeEl &&
        physics.springBack.size === 0;

      if (!settled) {
        physics.rafId = window.requestAnimationFrame(tick);
      } else {
        physics.prevFrameTime = 0;
      }
    };

    const ensureLoop = () => {
      if (physics.rafId === 0) {
        physics.rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      const containerEl = containerRef?.current ?? null;
      if (containerRef && !containerEl) return;

      const wasInScope = physics.inScope;
      const inside = isInsideContainer(containerEl, event.clientX, event.clientY);
      physics.inScope = inside;
      physics.pointerX = event.clientX;
      physics.pointerY = event.clientY;
      physics.focused = true;

      if (!physics.moved || (!wasInScope && inside)) {
        physics.moved = true;
        physics.posX = event.clientX;
        physics.posY = event.clientY;
        physics.velX = 0;
        physics.velY = 0;
        physics.tweenActive = false;
        physics.hasPendingMove = false;
        physics.tweenStartX = event.clientX;
        physics.tweenStartY = event.clientY;
        physics.tweenTargetX = event.clientX;
        physics.tweenTargetY = event.clientY;
        physics.jellyX = event.clientX;
        physics.jellyY = event.clientY;
        physics.exitingWrap = false;
      } else if (inside) {
        physics.pendingTargetX = event.clientX;
        physics.pendingTargetY = event.clientY;
        physics.hasPendingMove = true;
      }

      const targetEl = event.target as Element | null;
      physics.hidden = Boolean(
        targetEl?.closest?.('[data-no-custom-cursor="true"]'),
      );
      if (!inside && physics.activeEl) {
        releaseTarget();
      }
      ensureLoop();
    };

    const onPointerOver = (event: Event) => {
      const containerEl = containerRef?.current ?? null;
      if (containerRef && !containerEl) return;
      const target = event.target as Element | null;
      if (!target) return;

      if (containerEl && !containerEl.contains(target)) {
        if (physics.activeEl) {
          releaseTarget();
          ensureLoop();
        }
        return;
      }

      if (target.closest('[data-no-custom-cursor="true"]')) {
        if (physics.activeEl) {
          releaseTarget();
          ensureLoop();
        }
        return;
      }

      const candidate = selector
        ? (target.closest(selector) as HTMLElement | null)
        : null;
      const scopedCandidate =
        candidate && (!containerEl || containerEl.contains(candidate))
          ? candidate
          : null;

      if (scopedCandidate === physics.activeEl) return;
      if (physics.activeEl) releaseTarget();
      if (scopedCandidate) acquireTarget(scopedCandidate);
      ensureLoop();
    };

    const onLeave = () => {
      physics.focused = false;
      if (physics.activeEl) releaseTarget();
      ensureLoop();
    };

    const onEnter = () => {
      physics.focused = true;
      ensureLoop();
    };

    const onScroll = () => {
      if (!physics.activeEl || !physics.activeEl.isConnected) return;
      const r = physics.activeEl.getBoundingClientRect();
      physics.activeBase = {
        left: r.left - physics.activeOffX,
        top: r.top - physics.activeOffY,
        width: r.width,
        height: r.height,
        cx: r.left - physics.activeOffX + r.width / 2,
        cy: r.top - physics.activeOffY + r.height / 2,
      };
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("mouseenter", onEnter);
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("focus", onEnter);
    window.addEventListener("blur", onLeave);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });

    return () => {
      if (physics.rafId !== 0) {
        window.cancelAnimationFrame(physics.rafId);
      }
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("mouseenter", onEnter);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("focus", onEnter);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("scroll", onScroll, true);

      if (physics.activeEl) {
        physics.activeEl.style.translate = "";
        physics.activeEl.style.willChange = "";
      }
      for (const el of physics.springBack.keys()) {
        el.style.translate = "";
        el.style.willChange = "";
      }
      physics.springBack.clear();
    };
  }, [
    activeMode,
    containerRef,
    diameter,
    magneticPull,
    maxPull,
    movesTarget,
    portalTarget,
    selector,
    wrapPadding,
    wrapRadius,
    wrapsTarget,
  ]);

  if (!activeMode || !portalTarget) return null;

  return createPortal(
    <>
      <div
        ref={jellyRef}
        aria-hidden="true"
        data-slot="elastic-cursor"
        data-custom-cursor="true"
        className={cn(
          "pointer-events-none fixed top-0 left-0 z-[var(--lm-z-toast)] box-border border-2 border-ink will-change-transform",
          className,
        )}
        style={{
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          opacity: 0,
          backdropFilter: invert ? INVERT_BACKDROP_FILTER : undefined,
          WebkitBackdropFilter: invert ? INVERT_BACKDROP_FILTER : undefined,
          backgroundColor:
            "color-mix(in oklch, var(--lm-accent) 9%, transparent)",
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        data-slot="elastic-cursor-dot"
        data-custom-cursor="true"
        className={cn(
          "pointer-events-none fixed top-0 left-0 z-[calc(var(--lm-z-toast)+1)] size-3 rounded-pill will-change-transform",
          dotClassName,
        )}
        style={{
          opacity: 0,
          backdropFilter: invert ? INVERT_BACKDROP_FILTER : undefined,
          WebkitBackdropFilter: invert ? INVERT_BACKDROP_FILTER : undefined,
          backgroundColor:
            "color-mix(in oklch, var(--lm-accent) 14%, transparent)",
        }}
      />
    </>,
    portalTarget,
  );
}
