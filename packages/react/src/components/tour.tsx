"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import {
  useEffectiveReducedMotion,
  useIsomorphicLayoutEffect,
} from "../lib/motion-preference";
import { cn } from "../lib/utils";
import { Button } from "./button";

export type TourPlacement =
  | "auto"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "center";

export interface TourRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TourStep {
  /** Optional unique identifier for this step. */
  id?: string;
  /**
   * Target element to spotlight:
   * - CSS selector string (e.g. "#search-input")
   * - React ref object
   * - Resolver function returning an HTMLElement | null
   * - Omit or pass null to display a centered guide card without a spotlight cutout.
   */
  target?:
    | string
    | React.RefObject<HTMLElement | null>
    | (() => HTMLElement | null)
    | null;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Optional custom content rendered beneath the description. */
  content?: React.ReactNode;
  /** Preferred guide card placement relative to the spotlighted target. Defaults to "auto". */
  placement?: TourPlacement;
  /** Spotlight padding around the target in px. Overrides Tour's `spotlightPadding`. */
  spotlightPadding?: number;
  /** Spotlight corner radius in px. Overrides Tour's `spotlightRadius`. */
  spotlightRadius?: number;
  nextLabel?: string;
  prevLabel?: string;
}

export interface TourProps {
  steps: readonly TourStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled 0-based active step index. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (stepIndex: number) => void;
  /** Called when the user clicks Finish on the final step. */
  onFinish?: () => void;
  /** Called when the user skips or closes the tour before finishing. */
  onSkip?: (stepIndex: number) => void;
  /** Show translucent scrim mask with spotlight cutout. Defaults to true. */
  mask?: boolean;
  /** Close tour when clicking outside the guide card on the mask. Defaults to false. */
  maskClosable?: boolean;
  /** Close tour when pressing Escape. Defaults to true. */
  closeOnEscape?: boolean;
  /** Enable ArrowLeft / ArrowRight keyboard navigation between steps. Defaults to true. */
  keyboardNavigation?: boolean;
  /** Allow pointer interaction with the highlighted target element through the mask. Defaults to false. */
  allowTargetInteraction?: boolean;
  /** Default spotlight padding around target in px. Defaults to 8. */
  spotlightPadding?: number;
  /** Default spotlight corner radius in px. Defaults to 12. */
  spotlightRadius?: number;
  /** Optional container ref for scoped rendering inside a card or workspace instead of document.body. */
  containerRef?: React.RefObject<HTMLElement | null>;
  prevLabel?: string;
  nextLabel?: string;
  finishLabel?: string;
  skipLabel?: string;
  closeLabel?: string;
  className?: string;
}

const CARD_GAP = 14;
const VIEWPORT_MARGIN = 12;
const DEFAULT_CARD_WIDTH = 340;
const DEFAULT_CARD_HEIGHT = 196;

export function computeTourCardPosition(
  targetRect: TourRect | null,
  cardSize: { width: number; height: number },
  viewportSize: { width: number; height: number },
  preferredPlacement: TourPlacement = "auto",
  gap = CARD_GAP,
): { left: number; top: number; placement: Exclude<TourPlacement, "auto"> } {
  const clampLeft = (val: number) =>
    Math.max(
      VIEWPORT_MARGIN,
      Math.min(val, Math.max(VIEWPORT_MARGIN, viewportSize.width - cardSize.width - VIEWPORT_MARGIN)),
    );
  const clampTop = (val: number) =>
    Math.max(
      VIEWPORT_MARGIN,
      Math.min(val, Math.max(VIEWPORT_MARGIN, viewportSize.height - cardSize.height - VIEWPORT_MARGIN)),
    );

  if (!targetRect || preferredPlacement === "center") {
    return {
      left: clampLeft((viewportSize.width - cardSize.width) / 2),
      top: clampTop((viewportSize.height - cardSize.height) / 2),
      placement: "center",
    };
  }

  const spaceBottom = viewportSize.height - (targetRect.top + targetRect.height) - gap - VIEWPORT_MARGIN;
  const spaceTop = targetRect.top - gap - VIEWPORT_MARGIN;
  const spaceRight = viewportSize.width - (targetRect.left + targetRect.width) - gap - VIEWPORT_MARGIN;
  const spaceLeft = targetRect.left - gap - VIEWPORT_MARGIN;

  const fits = (side: "top" | "bottom" | "left" | "right") => {
    if (side === "bottom") return spaceBottom >= cardSize.height;
    if (side === "top") return spaceTop >= cardSize.height;
    if (side === "right") return spaceRight >= cardSize.width;
    return spaceLeft >= cardSize.width;
  };

  let resolved: Exclude<TourPlacement, "auto">;
  if (preferredPlacement !== "auto") {
    if (fits(preferredPlacement)) {
      resolved = preferredPlacement;
    } else {
      const fallbackOrder: Array<"bottom" | "top" | "right" | "left"> =
        preferredPlacement === "top"
          ? ["bottom", "right", "left", "top"]
          : preferredPlacement === "bottom"
            ? ["top", "right", "left", "bottom"]
            : preferredPlacement === "left"
              ? ["right", "bottom", "top", "left"]
              : ["left", "bottom", "top", "right"];
      resolved = fallbackOrder.find(fits) ?? preferredPlacement;
    }
  } else {
    const order: Array<"bottom" | "top" | "right" | "left"> = [
      "bottom",
      "top",
      "right",
      "left",
    ];
    const firstFit = order.find(fits);
    if (firstFit) {
      resolved = firstFit;
    } else {
      const scores: Array<{ side: "bottom" | "top" | "right" | "left"; score: number }> = [
        { side: "bottom", score: spaceBottom },
        { side: "top", score: spaceTop },
        { side: "right", score: spaceRight },
        { side: "left", score: spaceLeft },
      ];
      scores.sort((a, b) => b.score - a.score);
      resolved = scores[0]!.side;
    }
  }

  const centerX = targetRect.left + targetRect.width / 2 - cardSize.width / 2;
  const centerY = targetRect.top + targetRect.height / 2 - cardSize.height / 2;

  if (resolved === "bottom") {
    return {
      left: clampLeft(centerX),
      top: clampTop(targetRect.top + targetRect.height + gap),
      placement: "bottom",
    };
  }
  if (resolved === "top") {
    return {
      left: clampLeft(centerX),
      top: clampTop(targetRect.top - cardSize.height - gap),
      placement: "top",
    };
  }
  if (resolved === "right") {
    return {
      left: clampLeft(targetRect.left + targetRect.width + gap),
      top: clampTop(centerY),
      placement: "right",
    };
  }
  return {
    left: clampLeft(targetRect.left - cardSize.width - gap),
    top: clampTop(centerY),
    placement: "left",
  };
}

function resolveTargetElement(
  target: TourStep["target"],
  scopeRoot: HTMLElement | null,
): HTMLElement | null {
  if (!target || typeof document === "undefined") return null;
  if (typeof target === "string") {
    const root: ParentNode = scopeRoot ?? document;
    return root.querySelector<HTMLElement>(target);
  }
  if (typeof target === "function") {
    return target();
  }
  return target.current;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function Tour({
  steps,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  step: controlledStep,
  defaultStep = 0,
  onStepChange,
  onFinish,
  onSkip,
  mask = true,
  maskClosable = false,
  closeOnEscape = true,
  keyboardNavigation = true,
  allowTargetInteraction = false,
  spotlightPadding = 8,
  spotlightRadius = 12,
  containerRef,
  prevLabel = "上一步",
  nextLabel = "下一步",
  finishLabel = "完成",
  skipLabel = "跳过",
  closeLabel = "关闭引导",
  className,
}: TourProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const isClient = useIsClient();
  const maskId = React.useId().replaceAll(":", "");
  const titleId = React.useId();
  const descId = React.useId();

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [uncontrolledStep, setUncontrolledStep] = React.useState(defaultStep);

  const isOpenControlled = controlledOpen !== undefined;
  const isStepControlled = controlledStep !== undefined;

  const open = isOpenControlled ? controlledOpen : uncontrolledOpen;
  const rawStep = isStepControlled ? controlledStep : uncontrolledStep;
  const totalSteps = steps.length;
  const activeIndex =
    totalSteps > 0 ? Math.max(0, Math.min(rawStep, totalSteps - 1)) : 0;
  const activeStep = totalSteps > 0 ? steps[activeIndex] : undefined;

  const cardRef = React.useRef<HTMLDivElement>(null);
  const [targetRect, setTargetRect] = React.useState<TourRect | null>(null);
  const [viewportSize, setViewportSize] = React.useState({
    width: 1024,
    height: 768,
  });
  const [cardSize, setCardSize] = React.useState({
    width: DEFAULT_CARD_WIDTH,
    height: DEFAULT_CARD_HEIGHT,
  });

  const isScoped = containerRef !== undefined;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isOpenControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange],
  );

  const setStepIndex = React.useCallback(
    (next: number) => {
      if (totalSteps <= 0) return;
      const clamped = Math.max(0, Math.min(next, totalSteps - 1));
      if (!isStepControlled) {
        setUncontrolledStep(clamped);
      }
      onStepChange?.(clamped);
    },
    [isStepControlled, onStepChange, totalSteps],
  );

  const handleClose = React.useCallback(
    (completed: boolean) => {
      if (completed) {
        onFinish?.();
      } else {
        onSkip?.(activeIndex);
      }
      setOpen(false);
    },
    [activeIndex, onFinish, onSkip, setOpen],
  );

  const handleNext = React.useCallback(() => {
    if (activeIndex >= totalSteps - 1) {
      handleClose(true);
    } else {
      setStepIndex(activeIndex + 1);
    }
  }, [activeIndex, handleClose, setStepIndex, totalSteps]);

  const handlePrev = React.useCallback(() => {
    if (activeIndex > 0) {
      setStepIndex(activeIndex - 1);
    }
  }, [activeIndex, setStepIndex]);

  const activePadding = activeStep?.spotlightPadding ?? spotlightPadding;
  const activeRadius = activeStep?.spotlightRadius ?? spotlightRadius;

  // Measure target element & viewport/container dimensions
  const measure = React.useCallback(() => {
    if (typeof window === "undefined") return;
    const scopeEl = containerRef?.current ?? null;
    const containerRect = scopeEl?.getBoundingClientRect() ?? null;

    const nextViewport = containerRect
      ? { width: containerRect.width, height: containerRect.height }
      : { width: window.innerWidth, height: window.innerHeight };

    setViewportSize((prev) =>
      prev.width === nextViewport.width && prev.height === nextViewport.height
        ? prev
        : nextViewport,
    );

    const cardEl = cardRef.current;
    if (cardEl) {
      const rect = cardEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCardSize((prev) =>
          Math.abs(prev.width - rect.width) < 1 &&
          Math.abs(prev.height - rect.height) < 1
            ? prev
            : { width: rect.width, height: rect.height },
        );
      }
    }

    const targetEl = resolveTargetElement(activeStep?.target, scopeEl);
    if (!targetEl) {
      setTargetRect(null);
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    const rawLeft = containerRect ? rect.left - containerRect.left : rect.left;
    const rawTop = containerRect ? rect.top - containerRect.top : rect.top;

    const paddedLeft = Math.max(0, rawLeft - activePadding);
    const paddedTop = Math.max(0, rawTop - activePadding);
    const paddedWidth = Math.min(
      nextViewport.width - paddedLeft,
      rect.width + activePadding * 2,
    );
    const paddedHeight = Math.min(
      nextViewport.height - paddedTop,
      rect.height + activePadding * 2,
    );

    setTargetRect({
      left: paddedLeft,
      top: paddedTop,
      width: Math.max(0, paddedWidth),
      height: Math.max(0, paddedHeight),
    });
  }, [activePadding, activeStep?.target, containerRef]);

  // Auto-scroll target into view when step opens or changes (viewport mode)
  useIsomorphicLayoutEffect(() => {
    if (!open || !activeStep) return;
    const scopeEl = containerRef?.current ?? null;
    const targetEl = resolveTargetElement(activeStep.target, scopeEl);

    if (targetEl && !isScoped && typeof window !== "undefined") {
      const rect = targetEl.getBoundingClientRect();
      const outOfView =
        rect.top < 72 ||
        rect.bottom > window.innerHeight - 72 ||
        rect.left < 0 ||
        rect.right > window.innerWidth;
      if (outOfView && typeof targetEl.scrollIntoView === "function") {
        targetEl.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
          inline: "nearest",
        });
      }
    }

    measure();
  }, [activeIndex, activeStep, containerRef, isScoped, measure, open, reducedMotion]);

  // Keep spotlight synced with scroll, resize, and target size changes
  React.useEffect(() => {
    if (!open || typeof window === "undefined") return;

    let rafId: number | null = null;
    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measure();
      });
    };

    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.addEventListener("scroll", scheduleMeasure, {
      passive: true,
      capture: true,
    });

    const scopeEl = containerRef?.current ?? null;
    const targetEl = resolveTargetElement(activeStep?.target, scopeEl);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(scheduleMeasure);
      if (targetEl) observer.observe(targetEl);
      if (scopeEl) observer.observe(scopeEl);
      if (cardRef.current) observer.observe(cardRef.current);
    }

    return () => {
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure, true);
      observer?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [activeStep?.target, containerRef, measure, open]);

  // Keyboard shortcuts: Escape, ArrowRight, ArrowLeft
  React.useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === "Escape") {
        event.preventDefault();
        handleClose(false);
        return;
      }
      if (!keyboardNavigation) return;
      const targetTag = (event.target as HTMLElement | null)?.tagName;
      if (targetTag === "INPUT" || targetTag === "TEXTAREA") return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeOnEscape, handleClose, handleNext, handlePrev, keyboardNavigation, open]);

  const cardPosition = React.useMemo(
    () =>
      computeTourCardPosition(
        targetRect,
        cardSize,
        viewportSize,
        activeStep?.placement ?? "auto",
      ),
    [activeStep?.placement, cardSize, targetRect, viewportSize],
  );

  const transition = reducedMotion
    ? { duration: 0.15, ease: [0.4, 0, 0.2, 1] as const }
    : { duration: 0.28, ease: [0.16, 1, 0.3, 1] as const };

  const portalTarget =
    !isScoped && isClient && typeof document !== "undefined"
      ? document.body
      : null;

  const isLastStep = activeIndex >= totalSteps - 1;
  const resolvedPrevLabel = activeStep?.prevLabel ?? prevLabel;
  const resolvedNextLabel =
    activeStep?.nextLabel ?? (isLastStep ? finishLabel : nextLabel);

  const overlay = (
    <AnimatePresence>
      {open && activeStep ? (
        <motion.div
          key="lumetry-tour-root"
          data-slot="tour"
          data-step={activeIndex + 1}
          data-total-steps={totalSteps}
          data-scoped={isScoped ? "true" : "false"}
          data-no-custom-cursor="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
          className={cn(
            isScoped
              ? "absolute inset-0 z-[var(--lm-z-popover)] overflow-hidden"
              : "fixed inset-0 z-[var(--lm-z-modal)]",
            allowTargetInteraction ? "pointer-events-none" : "pointer-events-auto",
          )}
        >
          {/* SVG Spotlight Mask */}
          {mask ? (
            <svg
              aria-hidden="true"
              data-slot="tour-mask"
              onClick={
                maskClosable && !allowTargetInteraction
                  ? () => handleClose(false)
                  : undefined
              }
              className={cn(
                "absolute inset-0 size-full",
                allowTargetInteraction
                  ? "pointer-events-none"
                  : maskClosable
                    ? "cursor-pointer"
                    : "cursor-default",
              )}
            >
              <defs>
                <mask id={maskId}>
                  <rect width="100%" height="100%" fill="white" />
                  {targetRect ? (
                    <motion.rect
                      initial={false}
                      animate={{
                        x: targetRect.left,
                        y: targetRect.top,
                        width: targetRect.width,
                        height: targetRect.height,
                        rx: activeRadius,
                        ry: activeRadius,
                      }}
                      transition={transition}
                      fill="black"
                    />
                  ) : null}
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="var(--lm-scrim)"
                mask={`url(#${maskId})`}
              />
            </svg>
          ) : null}

          {/* Animated Spotlight Focus Ring */}
          {targetRect ? (
            <motion.div
              aria-hidden="true"
              data-slot="tour-spotlight"
              initial={false}
              animate={{
                left: targetRect.left,
                top: targetRect.top,
                width: targetRect.width,
                height: targetRect.height,
                borderRadius: activeRadius,
              }}
              transition={transition}
              className="pointer-events-none absolute border-2 border-accent ring-4 ring-ring/40"
            />
          ) : null}

          {/* Floating Guide Card */}
          <motion.div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={activeStep.description ? descId : undefined}
            data-slot="tour-card"
            data-placement={cardPosition.placement}
            initial={
              reducedMotion
                ? { opacity: 0, left: cardPosition.left, top: cardPosition.top }
                : {
                    opacity: 0,
                    scale: 0.96,
                    left: cardPosition.left,
                    top: cardPosition.top,
                  }
            }
            animate={
              reducedMotion
                ? { opacity: 1, left: cardPosition.left, top: cardPosition.top }
                : {
                    opacity: 1,
                    scale: 1,
                    left: cardPosition.left,
                    top: cardPosition.top,
                  }
            }
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={transition}
            className={cn(
              "pointer-events-auto absolute w-[min(340px,calc(100%-1.5rem))] rounded-lg border border-line bg-popover p-4 text-ink shadow-[var(--lm-shadow-lg)]",
              className,
            )}
          >
            {/* Header: Step Counter + Close */}
            <div className="mb-2 flex items-center justify-between gap-2">
              <div
                data-slot="tour-progress"
                className="lm-tabular inline-flex items-baseline gap-1 font-mono leading-none select-none"
              >
                <span className="text-sm font-semibold text-accent">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="text-xs text-muted">/</span>
                <span className="text-xs text-muted">
                  {String(totalSteps).padStart(2, "0")}
                </span>
              </div>
              <button
                type="button"
                aria-label={closeLabel}
                onClick={() => handleClose(false)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-muted transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] hover:bg-surface-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-1.5">
              <h3
                id={titleId}
                className="font-display text-sm leading-snug font-semibold tracking-[var(--lm-track-tight)] text-ink"
              >
                {activeStep.title}
              </h3>
              {activeStep.description ? (
                <p
                  id={descId}
                  className="text-xs leading-[var(--lm-leading-body)] text-ink-secondary"
                >
                  {activeStep.description}
                </p>
              ) : null}
              {activeStep.content ? (
                <div className="pt-1.5">{activeStep.content}</div>
              ) : null}
            </div>

            {/* Step Dots + Controls */}
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="引导步骤">
                {steps.map((s, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={s.id ?? idx}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`跳至第 ${idx + 1} 步`}
                      onClick={() => setStepIndex(idx)}
                      className={cn(
                        "h-1.5 cursor-pointer rounded-pill transition-all duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        isCurrent
                          ? "w-4 bg-accent"
                          : "w-1.5 bg-line-strong hover:bg-muted",
                      )}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                {!isLastStep ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => handleClose(false)}
                  >
                    {skipLabel}
                  </Button>
                ) : null}

                {activeIndex > 0 ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={handlePrev}
                  >
                    <ArrowLeft className="size-3" aria-hidden="true" />
                    {resolvedPrevLabel}
                  </Button>
                ) : null}

                <Button type="button" size="xs" onClick={handleNext}>
                  {resolvedNextLabel}
                  {isLastStep ? (
                    <Check className="size-3" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="size-3" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  if (isScoped) return overlay;
  if (!portalTarget) return null;
  return createPortal(overlay, portalTarget);
}
