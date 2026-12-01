"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { AlertTriangle, ShieldAlert, X } from "lucide-react";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogBackdrop({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-backdrop"
      data-reduced-motion="fade"
      className={cn(
        "fixed inset-0 z-[var(--lm-z-modal)] bg-scrim backdrop-blur-[2px] transition-opacity duration-[var(--lm-dur-2)] max-sm:duration-[var(--lm-dur-3)] ease-[var(--lm-ease-out)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function DialogHeightSizer({
  animateHeight,
  children,
}: {
  animateHeight: boolean;
  children: React.ReactNode;
}) {
  const reducedMotion = useEffectiveReducedMotion();
  const sizerRef = React.useRef<HTMLDivElement>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const lastHeightRef = React.useRef<number | null>(null);
  const cleanupTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const sizer = sizerRef.current;
    const body = bodyRef.current;
    if (!sizer || !body) return;

    const resetInlineStyles = () => {
      sizer.style.height = "";
      sizer.style.overflow = "";
    };

    const clearCleanupTimer = () => {
      if (cleanupTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(cleanupTimerRef.current);
        cleanupTimerRef.current = null;
      }
    };

    if (!animateHeight || reducedMotion || typeof ResizeObserver === "undefined") {
      clearCleanupTimer();
      resetInlineStyles();
      lastHeightRef.current = body.getBoundingClientRect().height;
      return;
    }

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target === sizer && event.propertyName === "height") {
        clearCleanupTimer();
        resetInlineStyles();
      }
    };

    sizer.addEventListener("transitionend", onTransitionEnd);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const borderSize = Array.isArray(entry.borderBoxSize)
        ? entry.borderBoxSize[0]?.blockSize
        : undefined;
      const nextHeight =
        borderSize ?? body.offsetHeight ?? entry.contentRect.height;

      if (lastHeightRef.current === null) {
        lastHeightRef.current = nextHeight;
        return;
      }

      const prevHeight =
        sizer.getBoundingClientRect().height || lastHeightRef.current;
      if (Math.abs(nextHeight - prevHeight) <= 1) {
        lastHeightRef.current = nextHeight;
        return;
      }

      clearCleanupTimer();
      sizer.style.height = `${prevHeight}px`;
      sizer.style.overflow = "hidden";
      // Flush current height before applying target height so CSS transition runs smoothly.
      void sizer.offsetHeight;
      sizer.style.height = `${nextHeight}px`;
      lastHeightRef.current = nextHeight;

      if (typeof window !== "undefined") {
        cleanupTimerRef.current = window.setTimeout(() => {
          cleanupTimerRef.current = null;
          resetInlineStyles();
        }, 360);
      }
    });

    observer.observe(body);

    return () => {
      observer.disconnect();
      sizer.removeEventListener("transitionend", onTransitionEnd);
      clearCleanupTimer();
      resetInlineStyles();
    };
  }, [animateHeight, reducedMotion]);

  return (
    <div
      ref={sizerRef}
      data-slot="dialog-height-sizer"
      className="w-full shrink-0 transition-[height] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]"
    >
      <div
        ref={bodyRef}
        data-slot="dialog-body"
        className="flex min-h-0 flex-col gap-4"
      >
        {children}
      </div>
    </div>
  );
}

export interface DialogContentProps extends DialogPrimitive.Popup.Props {
  /**
   * When true (default), renders as a bottom sheet on viewports `< sm` and
   * a centered modal on `sm:`+ using a single CSS-responsive DOM tree.
   */
  responsive?: boolean;
  /**
   * Smoothly animates container height when inner content grows, shrinks, or
   * switches steps/views. Respects `html[data-motion="off"]` and
   * `prefers-reduced-motion: reduce`. Defaults to true.
   */
  animateHeight?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
}

function DialogContent({
  className,
  children,
  responsive = true,
  animateHeight = true,
  showCloseButton = true,
  closeLabel = "关闭",
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogBackdrop />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-reduced-motion="fade"
        data-responsive={responsive ? "true" : "false"}
        data-animate-height={animateHeight ? "true" : "false"}
        className={cn(
          "z-[var(--lm-z-modal)] flex flex-col gap-4 overflow-x-hidden overflow-y-auto border-line bg-popover text-ink shadow-[var(--lm-shadow-lg)] outline-none transition-[opacity,scale,translate] duration-[var(--lm-dur-2)] max-sm:duration-[var(--lm-dur-3)] ease-[var(--lm-ease-out)]",
          responsive
            ? "fixed inset-x-0 bottom-0 max-h-[85dvh] w-full rounded-t-xl rounded-b-none border-t p-5 max-sm:data-[starting-style]:translate-y-full max-sm:data-[ending-style]:translate-y-full sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85dvh] sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg sm:border sm:p-6 sm:data-[starting-style]:scale-95 sm:data-[starting-style]:opacity-0 sm:data-[ending-style]:scale-95 sm:data-[ending-style]:opacity-0"
            : "fixed top-1/2 left-1/2 max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
          className,
        )}
        {...props}
      >
        {responsive ? (
          <div
            aria-hidden="true"
            className="mx-auto -mt-1 mb-0.5 h-1 w-10 shrink-0 rounded-pill bg-line-strong sm:hidden"
          />
        ) : null}

        <DialogHeightSizer animateHeight={animateHeight}>
          {children}
        </DialogHeightSizer>

        {showCloseButton ? (
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-sm text-muted transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] hover:bg-surface-hover hover:text-ink focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">{closeLabel}</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 pr-8 text-left", className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-display text-lg leading-snug font-semibold tracking-[var(--lm-track-tight)] text-ink",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm leading-[var(--lm-leading-body)] text-ink-secondary",
        className,
      )}
      {...props}
    />
  );
}

export interface ConfirmDialogStep {
  title?: React.ReactNode;
  description?: React.ReactNode;
  body?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: ButtonProps["variant"];
  /** Optional confirmation keyword that must match before this step can proceed. */
  requireInput?: string;
  requireInputPlaceholder?: string;
  /** Optional countdown in seconds required before this step's confirm button unlocks. */
  countdownSec?: number;
}

export interface ConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional custom trigger element rendered via DialogTrigger. */
  trigger?: React.ReactElement;
  /** Convenience trigger label rendered inside an outline Button when `trigger` is omitted. */
  triggerLabel?: React.ReactNode;
  /** Base title used on step 1 and as fallback for subsequent steps. */
  title: React.ReactNode;
  /** Base description used on step 1 and as fallback for subsequent steps. */
  description?: React.ReactNode;
  /**
   * Required number of confirmations (1, 2, or 3).
   * Ignored if `steps` is provided with explicit items. Defaults to 2.
   */
  confirmCount?: 1 | 2 | 3;
  /**
   * Optional countdown in seconds before the user can advance or confirm each step.
   * Defaults to 0 (no countdown). Can be overridden per-step via `step.countdownSec`.
   */
  confirmCountdownSec?: number;
  /** Optional per-step overrides for title, description, body, labels, variant, keyword, or countdown. */
  steps?: readonly ConfirmDialogStep[];
  /** Called only when the final confirmation step is confirmed. Supports async handlers. */
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  /** Called whenever the active confirmation step index changes (0-based). */
  onStepChange?: (stepIndex: number) => void;
  cancelLabel?: string;
  backLabel?: string;
  confirmLabel?: string;
  confirmVariant?: ButtonProps["variant"];
  responsive?: boolean;
  animateHeight?: boolean;
  showCloseButton?: boolean;
  showStepIndicator?: boolean;
  className?: string;
  children?: React.ReactNode;
}

function getDefaultStepCopy(
  stepIndex: number,
  totalSteps: number,
  confirmVariant: ButtonProps["variant"],
): {
  badge: string | null;
  callout: string | null;
  confirmLabel: string;
} {
  if (totalSteps <= 1) {
    return { badge: null, callout: null, confirmLabel: "确认" };
  }

  if (stepIndex === 0) {
    return {
      badge: "初次确认",
      callout: null,
      confirmLabel: "继续确认",
    };
  }

  const isFinal = stepIndex === totalSteps - 1;
  if (isFinal && totalSteps >= 3) {
    return {
      badge: "最终确认",
      callout:
        confirmVariant === "destructive"
          ? "这是最后一次确认，执行后将立即生效且无法撤回，请务必核对目标无误。"
          : "这是最后一次确认，点击下方按钮后将立即提交执行。",
      confirmLabel: "最终确认执行",
    };
  }

  return {
    badge: "二次确认",
    callout: isFinal
      ? confirmVariant === "destructive"
        ? "请再次确认此高风险操作，执行后可能无法直接恢复。"
        : "请再次核对操作内容，确认无误后点击执行。"
      : "请再次核对操作影响范围，确认后将进入最终确认步骤。",
    confirmLabel: isFinal ? "再次确认" : "进入最终确认",
  };
}

function ConfirmDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  triggerLabel,
  title,
  description,
  confirmCount = 2,
  confirmCountdownSec = 0,
  steps,
  onConfirm,
  onCancel,
  onStepChange,
  cancelLabel = "取消",
  backLabel = "上一步",
  confirmLabel,
  confirmVariant = "destructive",
  responsive = true,
  animateHeight = true,
  showCloseButton = true,
  showStepIndicator = true,
  className,
  children,
}: ConfirmDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const totalSteps = Math.max(
    1,
    steps && steps.length > 0 ? steps.length : confirmCount,
  );
  const [stepIndex, setStepIndex] = React.useState(0);
  const [inputValue, setInputValue] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const clampedStep = Math.min(stepIndex, totalSteps - 1);
  const stepConfig = steps?.[clampedStep];
  const stepCountdownSec = Math.max(
    0,
    Math.round(stepConfig?.countdownSec ?? confirmCountdownSec ?? 0),
  );
  const [remainingSec, setRemainingSec] = React.useState(
    open ? stepCountdownSec : 0,
  );

  React.useEffect(() => {
    if (!open) {
      setRemainingSec(0);
      return;
    }
    setRemainingSec(stepCountdownSec);
    if (stepCountdownSec <= 0 || typeof window === "undefined") {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, clampedStep, stepCountdownSec]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
      if (!next) {
        setStepIndex(0);
        setInputValue("");
        setSubmitting(false);
        setRemainingSec(0);
      }
    },
    [isControlled, onOpenChange],
  );

  const isFinalStep = clampedStep === totalSteps - 1;
  const resolvedVariant = stepConfig?.confirmVariant ?? confirmVariant;
  const defaults = getDefaultStepCopy(clampedStep, totalSteps, resolvedVariant);

  const resolvedTitle = stepConfig?.title ?? title;
  const resolvedDescription = stepConfig?.description ?? description;
  const resolvedConfirmLabel =
    stepConfig?.confirmLabel ??
    (isFinalStep && totalSteps === 1 ? confirmLabel : undefined) ??
    (clampedStep === 0 && totalSteps > 1 && confirmLabel
      ? confirmLabel
      : defaults.confirmLabel);
  const resolvedCancelLabel = stepConfig?.cancelLabel ?? cancelLabel;
  const requiredKeyword = stepConfig?.requireInput;
  const isKeywordSatisfied =
    !requiredKeyword || inputValue.trim() === requiredKeyword;
  const isCountdownActive = remainingSec > 0;

  const handleAdvance = async () => {
    if (submitting || !isKeywordSatisfied || isCountdownActive) return;

    if (!isFinalStep) {
      const nextStep = clampedStep + 1;
      setStepIndex(nextStep);
      setInputValue("");
      onStepChange?.(nextStep);
      return;
    }

    try {
      setSubmitting(true);
      await onConfirm();
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (submitting || clampedStep === 0) return;
    const prevStep = clampedStep - 1;
    setStepIndex(prevStep);
    setInputValue("");
    onStepChange?.(prevStep);
  };

  const handleCancel = () => {
    if (submitting) return;
    onCancel?.();
    setOpen(false);
  };

  const isDestructive = resolvedVariant === "destructive";
  const isElevatedStep = totalSteps > 1 && clampedStep > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger render={trigger} />
      ) : triggerLabel ? (
        <DialogTrigger render={<Button variant="outline" />}>
          {triggerLabel}
        </DialogTrigger>
      ) : null}

      <DialogContent
        responsive={responsive}
        animateHeight={animateHeight}
        showCloseButton={showCloseButton && !submitting}
        data-confirm-step={clampedStep + 1}
        data-confirm-total={totalSteps}
        className={className}
      >
        <DialogHeader>
          {showStepIndicator && totalSteps > 1 ? (
            <div
              data-slot="confirm-step-indicator"
              className="mb-1 flex items-center gap-2.5"
            >
              <span
                className={cn(
                  "lm-tabular inline-flex items-center rounded-pill px-2 py-0.5 text-[11px] font-medium",
                  isElevatedStep
                    ? isDestructive
                      ? "bg-danger-soft text-danger"
                      : "bg-warning-soft text-warning"
                    : "bg-accent-soft text-accent",
                )}
              >
                {defaults.badge ? `${defaults.badge} · ` : null}
                {clampedStep + 1} / {totalSteps}
              </span>
              <div
                aria-hidden="true"
                className="flex flex-1 items-center gap-1.5"
              >
                {Array.from({ length: totalSteps }, (_, idx) => {
                  const reached = idx <= clampedStep;
                  return (
                    <span
                      key={idx}
                      className={cn(
                        "h-1 flex-1 rounded-pill transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)]",
                        reached
                          ? isElevatedStep && isDestructive
                            ? "bg-danger"
                            : "bg-accent"
                          : "bg-line",
                      )}
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          <DialogTitle>{resolvedTitle}</DialogTitle>
          {resolvedDescription ? (
            <DialogDescription>{resolvedDescription}</DialogDescription>
          ) : null}
        </DialogHeader>

        {clampedStep === 0 && children ? <div>{children}</div> : null}

        {stepConfig?.body ? (
          <div>{stepConfig.body}</div>
        ) : defaults.callout ? (
          <div
            data-slot="confirm-step-callout"
            role="note"
            className={cn(
              "flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-xs leading-[var(--lm-leading-body)]",
              isDestructive
                ? "border-danger/30 bg-danger-soft/70 text-danger"
                : "border-warning/30 bg-warning-soft/70 text-warning",
            )}
          >
            {isFinalStep && totalSteps >= 3 ? (
              <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{defaults.callout}</span>
          </div>
        ) : null}

        {requiredKeyword ? (
          <div className="space-y-1.5">
            <label className="block text-xs text-ink-secondary">
              请输入{" "}
              <code className="rounded-xs bg-bg-subtle px-1.5 py-0.5 font-mono text-ink">
                {requiredKeyword}
              </code>{" "}
              以解锁确认
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder={
                stepConfig?.requireInputPlaceholder ??
                `输入 ${requiredKeyword}`
              }
              aria-label={`输入 ${requiredKeyword} 以确认`}
              className="h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] focus:border-accent focus:ring-3 focus:ring-ring focus:outline-none"
            />
          </div>
        ) : null}

        <DialogFooter>
          {clampedStep > 0 ? (
            <Button
              type="button"
              variant="ghost"
              disabled={submitting}
              onClick={handleBack}
              className="sm:mr-auto"
            >
              {backLabel}
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={handleCancel}
          >
            {resolvedCancelLabel}
          </Button>

          <Button
            type="button"
            variant={resolvedVariant}
            data-countdown-remaining={remainingSec}
            disabled={submitting || !isKeywordSatisfied || isCountdownActive}
            onClick={() => void handleAdvance()}
            className="lm-tabular"
          >
            {submitting
              ? "处理中…"
              : isCountdownActive
                ? `${resolvedConfirmLabel} (${remainingSec}s)`
                : resolvedConfirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  ConfirmDialog,
};
