"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { isReducedMotionActive } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface OverlayScrollbarProps {
  /** Enable or disable the floating scrollbar overlay. */
  enabled?: boolean;
  /**
   * Optional scrollable container ref. When provided, attaches the floating
   * scrollbar to that container (`position: absolute` inside its nearest
   * `relative` wrapper) instead of the document viewport.
   */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Milliseconds after scroll/interaction ends before the thumb fades out. */
  autoHideDelay?: number;
  /** Minimum thumb height in CSS pixels. */
  minThumbLength?: number;
  /** Top and bottom inset of the floating track in CSS pixels. */
  inset?: number;
  /** Keep the thumb visible whenever the target is scrollable. */
  alwaysVisible?: boolean;
  /** Additional class names applied to the outer track container. */
  className?: string;
  /** Additional class names applied to the floating draggable thumb. */
  thumbClassName?: string;
}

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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function OverlayScrollbar({
  enabled = true,
  containerRef,
  autoHideDelay = 900,
  minThumbLength = 36,
  inset = 4,
  alwaysVisible = false,
  className,
  thumbClassName,
}: OverlayScrollbarProps) {
  const isCoarsePointer = React.useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarseSnapshot,
    getCoarseServerSnapshot,
  );
  const isClient = useIsClient();
  const isScoped = containerRef !== undefined;
  const activeMode = enabled && isClient && !isCoarsePointer;
  const portalTarget =
    !isScoped && isClient && typeof document !== "undefined"
      ? document.body
      : null;

  const trackRef = React.useRef<HTMLDivElement>(null);
  const railRef = React.useRef<HTMLDivElement>(null);
  const thumbRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!activeMode) return;
    if (!isScoped && !portalTarget) return;

    const containerEl = isScoped ? (containerRef?.current ?? null) : null;
    if (isScoped && !containerEl) return;

    const trackEl = trackRef.current;
    const railEl = railRef.current;
    const thumbEl = thumbRef.current;
    if (!trackEl || !railEl || !thumbEl) return;

    const hostEl = containerEl ?? document.documentElement;
    const didAddClass = !hostEl.classList.contains("lm-overlay-scroll");
    if (didAddClass) {
      hostEl.classList.add("lm-overlay-scroll");
    }

    const readScrollTop = (): number => {
      if (containerEl) return containerEl.scrollTop;
      return window.scrollY || document.documentElement.scrollTop || 0;
    };

    const writeScrollTop = (top: number, behavior: ScrollBehavior) => {
      if (containerEl) {
        if (typeof containerEl.scrollTo === "function") {
          containerEl.scrollTo({ top, behavior });
        } else {
          containerEl.scrollTop = top;
        }
        return;
      }
      window.scrollTo({ top, behavior });
    };

    const state = {
      visible: alwaysVisible,
      hovering: false,
      dragging: false,
      scrollable: false,
      maxScroll: 0,
      maxThumbTravel: 0,
      thumbHeight: minThumbLength,
      dragPointerId: null as number | null,
      dragStartY: 0,
      dragStartScrollY: 0,
      rafId: 0,
      hideTimer: null as ReturnType<typeof setTimeout> | null,
    };

    const syncVisibilityAttrs = () => {
      const showThumb =
        state.scrollable &&
        (alwaysVisible || state.visible || state.hovering || state.dragging);
      trackEl.dataset.scrollable = state.scrollable ? "true" : "false";
      thumbEl.dataset.visible = showThumb ? "true" : "false";
      thumbEl.dataset.hovering = state.hovering ? "true" : "false";
      thumbEl.dataset.dragging = state.dragging ? "true" : "false";
    };

    const clearHideTimer = () => {
      if (state.hideTimer !== null) {
        clearTimeout(state.hideTimer);
        state.hideTimer = null;
      }
    };

    const scheduleHide = () => {
      clearHideTimer();
      if (alwaysVisible || state.hovering || state.dragging) return;
      state.hideTimer = setTimeout(() => {
        state.hideTimer = null;
        state.visible = false;
        syncVisibilityAttrs();
      }, autoHideDelay);
    };

    const revealThumb = () => {
      state.visible = true;
      syncVisibilityAttrs();
      scheduleHide();
    };

    const syncMetrics = () => {
      state.rafId = 0;
      const viewportHeight = containerEl
        ? Math.max(containerEl.clientHeight, 0)
        : Math.max(window.innerHeight, 0);
      const scrollHeight = containerEl
        ? Math.max(containerEl.scrollHeight, 0)
        : Math.max(
            document.documentElement.scrollHeight,
            document.body?.scrollHeight ?? 0,
          );
      const maxScroll = Math.max(0, scrollHeight - viewportHeight);
      const scrollable = maxScroll > 1;
      const trackHeight = Math.max(0, viewportHeight - inset * 2);
      const thumbHeight =
        scrollable && scrollHeight > 0 && trackHeight > 0
          ? clamp(
              (viewportHeight / scrollHeight) * trackHeight,
              Math.min(minThumbLength, trackHeight),
              trackHeight,
            )
          : trackHeight;
      const maxThumbTravel = Math.max(0, trackHeight - thumbHeight);
      const currentScroll = clamp(readScrollTop(), 0, maxScroll);
      const thumbTop =
        maxScroll > 0 ? (currentScroll / maxScroll) * maxThumbTravel : 0;

      state.scrollable = scrollable;
      state.maxScroll = maxScroll;
      state.thumbHeight = thumbHeight;
      state.maxThumbTravel = maxThumbTravel;

      thumbEl.style.height = `${thumbHeight.toFixed(1)}px`;
      thumbEl.style.transform = `translate3d(0, ${thumbTop.toFixed(1)}px, 0)`;
      syncVisibilityAttrs();
    };

    const scheduleSync = () => {
      if (state.rafId === 0) {
        state.rafId = window.requestAnimationFrame(syncMetrics);
      }
    };

    const onScroll = () => {
      revealThumb();
      scheduleSync();
    };

    const onTrackPointerEnter = () => {
      state.hovering = true;
      state.visible = true;
      clearHideTimer();
      syncVisibilityAttrs();
    };

    const onTrackPointerLeave = () => {
      state.hovering = false;
      syncVisibilityAttrs();
      if (!state.dragging) {
        scheduleHide();
      }
    };

    const stopDragging = () => {
      if (!state.dragging) return;
      if (state.dragPointerId !== null) {
        try {
          if (thumbEl.hasPointerCapture?.(state.dragPointerId)) {
            thumbEl.releasePointerCapture(state.dragPointerId);
          }
        } catch {
          // Ignore environments without active pointer capture.
        }
      }
      state.dragging = false;
      state.dragPointerId = null;
      syncVisibilityAttrs();
      scheduleHide();
    };

    const onThumbPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !state.scrollable || state.maxThumbTravel <= 0) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();

      state.dragging = true;
      state.visible = true;
      state.dragPointerId = event.pointerId;
      state.dragStartY = event.clientY;
      state.dragStartScrollY = clamp(readScrollTop(), 0, state.maxScroll);
      clearHideTimer();

      try {
        thumbEl.setPointerCapture?.(event.pointerId);
      } catch {
        // Synthetic pointer events may not correspond to a capturable pointer.
      }
      syncVisibilityAttrs();
    };

    const onWindowPointerMove = (event: PointerEvent) => {
      if (!state.dragging) return;
      if (
        state.dragPointerId !== null &&
        event.pointerId !== state.dragPointerId
      ) {
        return;
      }
      if (state.maxThumbTravel <= 0 || state.maxScroll <= 0) return;

      const deltaY = event.clientY - state.dragStartY;
      const nextScrollY = clamp(
        state.dragStartScrollY +
          (deltaY / state.maxThumbTravel) * state.maxScroll,
        0,
        state.maxScroll,
      );
      writeScrollTop(nextScrollY, "instant");
      scheduleSync();
    };

    const onWindowPointerUp = (event: PointerEvent) => {
      if (!state.dragging) return;
      if (
        state.dragPointerId !== null &&
        event.pointerId !== state.dragPointerId
      ) {
        return;
      }
      stopDragging();
    };

    const onTrackPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !state.scrollable) return;
      if (thumbEl.contains(event.target as Node | null)) return;
      event.preventDefault();

      const railRect = railEl.getBoundingClientRect();
      const clickY = event.clientY - railRect.top;
      const targetThumbTop = clamp(
        clickY - state.thumbHeight / 2,
        0,
        state.maxThumbTravel,
      );
      const targetScrollY =
        state.maxThumbTravel > 0
          ? (targetThumbTop / state.maxThumbTravel) * state.maxScroll
          : 0;

      writeScrollTop(
        targetScrollY,
        isReducedMotionActive() ? "instant" : "smooth",
      );
      revealThumb();
      scheduleSync();
    };

    syncMetrics();

    const scrollTarget: EventTarget = containerEl ?? window;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    window.addEventListener("blur", stopDragging);
    trackEl.addEventListener("pointerenter", onTrackPointerEnter);
    trackEl.addEventListener("pointerleave", onTrackPointerLeave);
    trackEl.addEventListener("pointerdown", onTrackPointerDown);
    thumbEl.addEventListener("pointerdown", onThumbPointerDown);

    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            scheduleSync();
          })
        : null;
    if (containerEl) {
      observer?.observe(containerEl);
      if (containerEl.firstElementChild) {
        observer?.observe(containerEl.firstElementChild);
      }
    } else {
      observer?.observe(document.documentElement);
      if (document.body) {
        observer?.observe(document.body);
      }
    }

    return () => {
      if (state.rafId !== 0) {
        window.cancelAnimationFrame(state.rafId);
      }
      clearHideTimer();
      observer?.disconnect();
      scrollTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
      window.removeEventListener("blur", stopDragging);
      trackEl.removeEventListener("pointerenter", onTrackPointerEnter);
      trackEl.removeEventListener("pointerleave", onTrackPointerLeave);
      trackEl.removeEventListener("pointerdown", onTrackPointerDown);
      thumbEl.removeEventListener("pointerdown", onThumbPointerDown);
      if (didAddClass) {
        hostEl.classList.remove("lm-overlay-scroll");
      }
    };
  }, [
    activeMode,
    alwaysVisible,
    autoHideDelay,
    containerRef,
    inset,
    isScoped,
    minThumbLength,
    portalTarget,
  ]);

  if (!activeMode) return null;
  if (!isScoped && !portalTarget) return null;

  const trackNode = (
    <div
      ref={trackRef}
      aria-hidden="true"
      data-slot="overlay-scrollbar"
      data-scoped={isScoped ? "true" : "false"}
      data-no-custom-cursor="true"
      data-scrollable="false"
      style={{ top: inset, bottom: inset }}
      className={cn(
        isScoped
          ? "absolute right-0 z-[var(--lm-z-sticky)]"
          : "fixed right-0 z-[var(--lm-z-header)]",
        "flex w-3.5 pr-[3px] select-none touch-none data-[scrollable=false]:pointer-events-none",
        className,
      )}
    >
      <div ref={railRef} className="relative h-full w-full">
        <div
          ref={thumbRef}
          data-slot="overlay-scrollbar-thumb"
          data-reduced-motion="fade"
          data-visible={alwaysVisible ? "true" : "false"}
          data-hovering="false"
          data-dragging="false"
          className={cn(
            "absolute top-0 right-0 w-1.5 rounded-pill bg-ink/25 ring-1 ring-bg/20 opacity-0 will-change-transform transition-[opacity,width,background-color] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)] data-[visible=true]:opacity-100 data-[hovering=true]:w-2 data-[hovering=true]:bg-ink/40 data-[dragging=true]:w-2 data-[dragging=true]:bg-ink/55",
            thumbClassName,
          )}
        />
      </div>
    </div>
  );

  if (isScoped) {
    return trackNode;
  }

  return createPortal(trackNode, portalTarget!);
}
