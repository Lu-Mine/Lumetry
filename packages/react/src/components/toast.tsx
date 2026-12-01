"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  X,
} from "lucide-react";
import {
  useEffectiveReducedMotion,
  useIsomorphicLayoutEffect,
} from "../lib/motion-preference";
import { cn } from "../lib/utils";

export type ToastTone = "info" | "success" | "warning" | "error";
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToastUndoOption {
  /** Callback invoked when the user clicks the undo button. */
  onUndo: () => void | Promise<void>;
  /** Button label. Defaults to "撤销". */
  label?: string;
  /** Optional confirmation toast shown after undo executes. Pass false to stay silent. */
  undoneMessage?: string | false;
}

export interface ToastOptions {
  durationMs?: number;
  id?: string;
  /**
   * Optional undo action for reversible non-critical operations.
   * Pass a callback directly or `{ onUndo, label?, undoneMessage? }`.
   */
  undo?: (() => void | Promise<void>) | ToastUndoOption;
  /** Optional label override when `undo` is passed as a callback function. */
  undoLabel?: string;
}

export interface ToastEntry {
  id: string;
  tone: ToastTone;
  message: string;
  durationMs: number;
  undo?: {
    label: string;
    onUndo: () => void | Promise<void>;
    undoneMessage?: string | false;
  };
  /** True after the user clicked the undo button; toast stays in-place with undone visual styling. */
  undone?: boolean;
  /** Original message preserved when replaced in-place by an undone state. */
  originalMessage?: string;
}

export interface ToastStore {
  info: (message: string, options?: ToastOptions | number) => string;
  success: (message: string, options?: ToastOptions | number) => string;
  warning: (message: string, options?: ToastOptions | number) => string;
  error: (message: string, options?: ToastOptions | number) => string;
  dismiss: (id: string) => void;
  markUndone: (id: string, undoneMessage?: string) => void;
  clear: () => void;
  pauseTimer: (id: string) => void;
  resetTimer: (id: string) => void;
  pauseAllTimers: () => void;
  resumeAllTimers: () => void;
  setDefaultDurationMs: (durationMs: number | undefined) => void;
  getDefaultDurationMs: () => number | undefined;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => readonly ToastEntry[];
  registerProvider: (id: number) => () => void;
  subscribeActiveProvider: (listener: () => void) => () => void;
  getActiveProviderId: () => number | null;
  getProviderCount: () => number;
  isTimersPaused: () => boolean;
}

export const MIN_TOASTS = 3;
export const MAX_TOASTS = 9;
export const DEFAULT_MAX_TOASTS = 5;

export function clampMaxToasts(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_MAX_TOASTS;
  return Math.min(MAX_TOASTS, Math.max(MIN_TOASTS, Math.round(value)));
}

const DEDUP_WINDOW_MS = 1500;
const MAX_STORED_TOASTS = 50;
const EMPTY_TOASTS: readonly ToastEntry[] = Object.freeze([]);
const MAX_TIMEOUT_MS = 2_147_483_647;

type Listener = () => void;

let globalProviderSeq = 0;

export function createToastStore(): ToastStore {
  const listeners = new Set<Listener>();
  const autoTimers = new Map<string, number>();
  let entries: ToastEntry[] = [];
  let snapshot: readonly ToastEntry[] = EMPTY_TOASTS;
  let timersPaused = false;
  let defaultDurationMs: number | undefined;
  let seq = 0;
  let lastDedup: { key: string; at: number } | null = null;
  let warnedMissingProvider = false;

  const mountedProviders: number[] = [];
  const providerListeners = new Set<Listener>();

  const emitProviderChange = () => {
    for (const listener of providerListeners) {
      listener();
    }
  };

  const registerProvider = (id: number): (() => void) => {
    mountedProviders.push(id);
    emitProviderChange();
    return () => {
      const idx = mountedProviders.indexOf(id);
      if (idx !== -1) {
        mountedProviders.splice(idx, 1);
        emitProviderChange();
      }
    };
  };

  const subscribeActiveProvider = (listener: Listener): (() => void) => {
    providerListeners.add(listener);
    return () => {
      providerListeners.delete(listener);
    };
  };

  const getActiveProviderId = (): number | null =>
    mountedProviders.length > 0 ? mountedProviders[0]! : null;

  const emit = () => {
    snapshot = entries.slice();
    for (const listener of listeners) {
      listener();
    }
  };

  const clearAutoTimer = (id: string) => {
    const timer = autoTimers.get(id);
    if (timer !== undefined && typeof window !== "undefined") {
      window.clearTimeout(timer);
      autoTimers.delete(id);
    }
  };

  const dismiss = (id: string) => {
    clearAutoTimer(id);
    const next = entries.filter((item) => item.id !== id);
    if (next.length === entries.length) return;
    entries = next;
    if (entries.length === 0) {
      timersPaused = false;
    }
    emit();
  };

  const markUndone = (id: string, undoneMessage?: string) => {
    const idx = entries.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const prev = entries[idx]!;
    const nextMessage =
      undoneMessage && undoneMessage.trim()
        ? undoneMessage.trim()
        : prev.message;
    const nextDuration = prev.durationMs > 0 ? Math.min(prev.durationMs, 3000) : 0;

    const updated: ToastEntry = {
      id: prev.id,
      tone: "info",
      message: nextMessage,
      durationMs: nextDuration,
      undone: true,
      originalMessage: prev.message,
    };

    const nextEntries = entries.slice();
    nextEntries[idx] = updated;
    entries = nextEntries;
    emit();

    clearAutoTimer(id);
    if (!timersPaused && nextDuration > 0) {
      scheduleAutoDismiss(id, nextDuration);
    }
  };

  const scheduleAutoDismiss = (id: string, delayMs: number) => {
    if (
      typeof window === "undefined" ||
      !Number.isFinite(delayMs) ||
      delayMs <= 0
    ) {
      return;
    }
    clearAutoTimer(id);
    const safeDelay = Math.min(delayMs, MAX_TIMEOUT_MS);
    const timer = window.setTimeout(() => {
      dismiss(id);
    }, safeDelay);
    autoTimers.set(id, timer);
  };

  const pauseTimer = (id: string) => {
    clearAutoTimer(id);
  };

  const resetTimer = (id: string) => {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return;
    scheduleAutoDismiss(entry.id, entry.durationMs);
  };

  const pauseAllTimers = () => {
    timersPaused = true;
    for (const id of autoTimers.keys()) {
      clearAutoTimer(id);
    }
  };

  const resumeAllTimers = () => {
    timersPaused = false;
    for (const entry of entries) {
      scheduleAutoDismiss(entry.id, entry.durationMs);
    }
  };

  const clear = () => {
    timersPaused = false;
    for (const id of autoTimers.keys()) clearAutoTimer(id);
    entries = [];
    lastDedup = null;
    emit();
  };

  const pushToast = (
    tone: ToastTone,
    rawMessage: string,
    options?: ToastOptions | number,
  ): string => {
    const message = rawMessage.trim();
    if (!message) return "";

    if (
      listeners.size === 0 &&
      !warnedMissingProvider &&
      typeof process !== "undefined" &&
      process.env?.NODE_ENV !== "production"
    ) {
      warnedMissingProvider = true;
      console.warn(
        "[Lumetry] toast.* was called without a mounted <ToastProvider>. Render <ToastProvider /> near the root of your application to display toasts.",
      );
    }

    const normalizedOptions =
      typeof options === "number" ? { durationMs: options } : options;
    const rawUndo = normalizedOptions?.undo;
    const undo =
      typeof rawUndo === "function"
        ? {
            label: normalizedOptions?.undoLabel ?? "撤销",
            onUndo: rawUndo,
          }
        : rawUndo
          ? {
              label: rawUndo.label ?? normalizedOptions?.undoLabel ?? "撤销",
              onUndo: rawUndo.onUndo,
              undoneMessage: rawUndo.undoneMessage,
            }
          : undefined;

    const durationMs =
      normalizedOptions?.durationMs ??
      defaultDurationMs ??
      (undo ? 5000 : tone === "error" ? 5000 : 3500);

    const now = Date.now();
    const dedupKey = `${tone}:${message}`;
    if (
      !undo &&
      lastDedup &&
      lastDedup.key === dedupKey &&
      now - lastDedup.at < DEDUP_WINDOW_MS
    ) {
      const existing = entries.find(
        (item) => item.tone === tone && item.message === message && !item.undo,
      );
      if (existing) {
        if (!timersPaused) {
          scheduleAutoDismiss(existing.id, existing.durationMs);
        }
        return existing.id;
      }
    }
    if (!undo) {
      lastDedup = { key: dedupKey, at: now };
    }

    const id = normalizedOptions?.id ?? `lm-toast-${++seq}`;
    clearAutoTimer(id);

    const nextEntry: ToastEntry = {
      id,
      tone,
      message,
      durationMs,
      ...(undo ? { undo } : {}),
    };

    entries = [...entries.filter((item) => item.id !== id), nextEntry];
    if (entries.length > MAX_STORED_TOASTS) {
      const overflow = entries.slice(0, entries.length - MAX_STORED_TOASTS);
      for (const old of overflow) {
        clearAutoTimer(old.id);
      }
      entries = entries.slice(entries.length - MAX_STORED_TOASTS);
    }

    emit();
    if (!timersPaused) {
      scheduleAutoDismiss(id, durationMs);
    }
    return id;
  };

  return {
    info: (message, options) => pushToast("info", message, options),
    success: (message, options) => pushToast("success", message, options),
    warning: (message, options) => pushToast("warning", message, options),
    error: (message, options) => pushToast("error", message, options),
    dismiss,
    markUndone,
    clear,
    pauseTimer,
    resetTimer,
    pauseAllTimers,
    resumeAllTimers,
    setDefaultDurationMs: (next) => {
      defaultDurationMs = next;
    },
    getDefaultDurationMs: () => defaultDurationMs,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    registerProvider,
    subscribeActiveProvider,
    getActiveProviderId,
    getProviderCount: () => mountedProviders.length,
    isTimersPaused: () => timersPaused,
  };
}

const defaultToastStore = createToastStore();

export const pauseToastTimer = defaultToastStore.pauseTimer;
export const resetToastTimer = defaultToastStore.resetTimer;
export const pauseAllToastTimers = defaultToastStore.pauseAllTimers;
export const resumeAllToastTimers = defaultToastStore.resumeAllTimers;
export const dismissToast = defaultToastStore.dismiss;
export const clearToasts = defaultToastStore.clear;

export const toast = {
  info: defaultToastStore.info,
  success: defaultToastStore.success,
  warning: defaultToastStore.warning,
  error: defaultToastStore.error,
  dismiss: defaultToastStore.dismiss,
  clear: defaultToastStore.clear,
};

function getServerSnapshot(): readonly ToastEntry[] {
  return EMPTY_TOASTS;
}

function getServerActiveProviderId(): number | null {
  return null;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

const VIEWPORT_POSITION_CLASS: Record<ToastPosition, string> = {
  "top-left": "left-4 flex-col sm:left-6",
  "top-center": "left-1/2 -translate-x-1/2 flex-col",
  "top-right": "right-4 flex-col sm:right-6",
  "bottom-left": "bottom-6 left-4 flex-col-reverse sm:bottom-8 sm:left-6",
  "bottom-center":
    "bottom-6 left-1/2 -translate-x-1/2 flex-col-reverse sm:bottom-8",
  "bottom-right": "right-4 bottom-6 flex-col-reverse sm:right-6 sm:bottom-8",
};

const SCOPED_POSITION_CLASS: Record<ToastPosition, string> = {
  "top-left": "left-3 flex-col",
  "top-center": "left-1/2 -translate-x-1/2 flex-col",
  "top-right": "right-3 flex-col",
  "bottom-left": "bottom-3 left-3 flex-col-reverse",
  "bottom-center": "bottom-3 left-1/2 -translate-x-1/2 flex-col-reverse",
  "bottom-right": "right-3 bottom-3 flex-col-reverse",
};

const TOGGLE_ALIGN_CLASS: Record<ToastPosition, string> = {
  "top-left": "justify-start",
  "top-center": "justify-center",
  "top-right": "justify-end",
  "bottom-left": "justify-start",
  "bottom-center": "justify-center",
  "bottom-right": "justify-end",
};

const TONE_BORDER_CLASS: Record<ToastTone, string> = {
  info: "border-accent/40",
  success: "border-success/40",
  warning: "border-warning/40",
  error: "border-danger/40",
};

function ToastToneIcon({ tone }: { tone: ToastTone }) {
  if (tone === "error") {
    return (
      <AlertCircle
        className="mt-0.5 size-4 shrink-0 text-danger"
        aria-hidden="true"
      />
    );
  }
  if (tone === "success") {
    return (
      <CheckCircle2
        className="mt-0.5 size-4 shrink-0 text-success"
        aria-hidden="true"
      />
    );
  }
  if (tone === "warning") {
    return (
      <AlertTriangle
        className="mt-0.5 size-4 shrink-0 text-warning"
        aria-hidden="true"
      />
    );
  }
  return (
    <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
  );
}

interface ToastCardBodyProps {
  entry: ToastEntry;
  closeLabel: string;
  onDismiss: (id: string) => void;
  onMarkUndone: (id: string, message?: string) => void;
  trail?: React.ReactNode;
}

function UndoneToastMessage({
  originalMessage,
  nextMessage,
  reducedMotion,
}: {
  originalMessage?: string;
  nextMessage: string;
  reducedMotion: boolean;
}) {
  const hasDistinctOriginal =
    Boolean(originalMessage) && originalMessage !== nextMessage;
  const [phase, setPhase] = React.useState<"striking" | "replaced">(
    hasDistinctOriginal && !reducedMotion ? "striking" : "replaced",
  );

  React.useEffect(() => {
    if (!hasDistinctOriginal || reducedMotion) {
      setPhase("replaced");
      return;
    }
    setPhase("striking");
    const timer = window.setTimeout(() => {
      setPhase("replaced");
    }, 360);
    return () => window.clearTimeout(timer);
  }, [hasDistinctOriginal, originalMessage, nextMessage, reducedMotion]);

  return (
    <span className="relative min-w-0 flex-1 leading-[var(--lm-leading-body)]">
      <AnimatePresence mode="wait" initial={false}>
        {phase === "striking" && originalMessage ? (
          <motion.span
            key="toast-undo-strike"
            data-slot="toast-undo-strike"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0.72 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
            className="relative inline-block max-w-full text-muted"
          >
            <span>{originalMessage}</span>
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "left center" }}
              className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 rounded-pill bg-ink-secondary/80"
            />
          </motion.span>
        ) : (
          <motion.span
            key="toast-undo-message"
            data-slot="toast-undo-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reducedMotion ? 0.15 : 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block text-ink-secondary"
          >
            {nextMessage}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function ToastCardBody({
  entry,
  closeLabel,
  onDismiss,
  onMarkUndone,
  trail,
}: ToastCardBodyProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const undoCalledRef = React.useRef(false);

  const handleUndo = () => {
    if (!entry.undo || undoCalledRef.current) return;
    undoCalledRef.current = true;
    const { onUndo, undoneMessage } = entry.undo;
    const result = onUndo();
    const applyUndone = () => {
      if (undoneMessage === false) {
        onDismiss(entry.id);
      } else {
        onMarkUndone(entry.id, undoneMessage);
      }
    };

    if (result && typeof (result as Promise<void>).then === "function") {
      void (result as Promise<void>).then(applyUndone);
    } else {
      applyUndone();
    }
  };

  if (entry.undone) {
    return (
      <>
        <RotateCcw
          className="mt-0.5 size-4 shrink-0 text-muted"
          aria-hidden="true"
        />
        <UndoneToastMessage
          originalMessage={entry.originalMessage}
          nextMessage={entry.message}
          reducedMotion={reducedMotion}
        />
        {trail}
        <button
          type="button"
          onClick={() => onDismiss(entry.id)}
          aria-label={closeLabel}
          className="shrink-0 cursor-pointer rounded-xs p-0.5 text-muted transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] hover:bg-surface-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </>
    );
  }

  return (
    <>
      <ToastToneIcon tone={entry.tone} />
      <span className="min-w-0 flex-1 leading-[var(--lm-leading-body)]">
        {entry.message}
      </span>
      {entry.undo ? (
        <button
          type="button"
          data-slot="toast-undo"
          onClick={handleUndo}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-line-strong bg-surface px-2 py-0.5 text-xs font-medium text-ink transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <RotateCcw className="size-3 text-muted" aria-hidden="true" />
          <span>{entry.undo.label}</span>
        </button>
      ) : null}
      {trail}
      <button
        type="button"
        onClick={() => onDismiss(entry.id)}
        aria-label={closeLabel}
        className="shrink-0 cursor-pointer rounded-xs p-0.5 text-muted transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] hover:bg-surface-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </>
  );
}

export interface ToastProviderProps {
  children?: React.ReactNode;
  position?: ToastPosition;
  maxToasts?: number;
  /**
   * Default auto-dismiss duration in milliseconds for toasts pushed without an explicit `durationMs`.
   * Pass `0` to keep toasts open until manually dismissed.
   */
  defaultDurationMs?: number;
  topOffset?: number | string;
  closeLabel?: string;
  expandStackLabel?: string;
  collapseStackLabel?: string;
  /** Optional isolated store created via `createToastStore()`. Defaults to the global `toast` store. */
  store?: ToastStore;
  /**
   * Optional container ref for scoped rendering (`position: absolute` inside
   * the container instead of a `fixed` document viewport portal).
   */
  containerRef?: React.RefObject<HTMLElement | null>;
}

export function ToastProvider({
  children,
  position = "bottom-center",
  maxToasts = DEFAULT_MAX_TOASTS,
  defaultDurationMs,
  topOffset,
  closeLabel = "关闭通知",
  expandStackLabel = "展开叠放通知",
  collapseStackLabel = "收起叠放",
  store = defaultToastStore,
  containerRef,
}: ToastProviderProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const items = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );
  const isClient = useIsClient();
  const [stackExpanded, setStackExpanded] = React.useState(false);

  const [providerId] = React.useState(() => ++globalProviderSeq);

  useIsomorphicLayoutEffect(() => {
    return store.registerProvider(providerId);
  }, [providerId, store]);

  React.useEffect(() => {
    store.setDefaultDurationMs(defaultDurationMs);
    return () => {
      if (store.getProviderCount() === 0) {
        store.setDefaultDurationMs(undefined);
      }
    };
  }, [defaultDurationMs, store]);

  const activeProviderId = React.useSyncExternalStore(
    store.subscribeActiveProvider,
    store.getActiveProviderId,
    getServerActiveProviderId,
  );
  const isPrimaryProvider = activeProviderId === providerId;

  React.useEffect(() => {
    return () => {
      if (store.isTimersPaused() && store.getProviderCount() === 0) {
        store.resumeAllTimers();
      }
    };
  }, [store]);

  const limit = clampMaxToasts(maxToasts);
  const ordered = React.useMemo(() => [...items].reverse(), [items]);
  const primaryItems = ordered.slice(0, limit);
  const overflowItems = ordered.slice(limit);
  const hasOverflow = overflowItems.length > 0;
  const isExpanded = hasOverflow && stackExpanded;

  React.useEffect(() => {
    if (!hasOverflow && stackExpanded) {
      setStackExpanded(false);
    }
  }, [hasOverflow, stackExpanded]);

  const isScoped = containerRef !== undefined;
  const portalTarget =
    !isScoped && isClient && isPrimaryProvider && typeof document !== "undefined"
      ? document.body
      : null;
  const shouldRenderViewport = isClient && isPrimaryProvider && (isScoped || Boolean(portalTarget));

  const isTop = position.startsWith("top-");
  const isLeft = position.endsWith("-left");
  const isRight = position.endsWith("-right");
  const isCorner = isLeft || isRight;
  const offsetX = isLeft ? -36 : isRight ? 36 : 0;
  const offsetY = isTop ? -14 : 14;
  const enterAxis = isCorner ? "horizontal" : "vertical";
  const enterSide = isLeft ? "left" : isRight ? "right" : isTop ? "top" : "bottom";

  const toastInitial = reducedMotion
    ? { opacity: 0 }
    : isCorner
      ? { opacity: 0, x: offsetX, y: 0, scale: 0.98 }
      : { opacity: 0, x: 0, y: offsetY, scale: 0.96 };
  const toastAnimate = reducedMotion
    ? { opacity: 1 }
    : { opacity: 1, x: 0, y: 0, scale: 1 };
  const toastExit = reducedMotion
    ? { opacity: 0 }
    : isCorner
      ? { opacity: 0, x: offsetX, y: 0, scale: 0.98 }
      : { opacity: 0, x: 0, y: offsetY, scale: 0.96 };

  const resolvedTopOffset =
    topOffset !== undefined
      ? typeof topOffset === "number"
        ? `${topOffset}px`
        : topOffset
      : isScoped
        ? "12px"
        : "var(--lm-toast-top-offset, 4.75rem)";
  const transitionConfig = reducedMotion
    ? { duration: 0.14, ease: [0.4, 0, 0.2, 1] as const }
    : {
        duration: 0.28,
        ease: [0.16, 1, 0.3, 1] as const,
        layout: { duration: 0.26, ease: [0.16, 1, 0.3, 1] as const },
      };

  const getToastSurfaceClass = (item: ToastEntry) =>
    cn(
      "flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm text-ink shadow-[var(--lm-shadow-lg)] backdrop-blur-md transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)]",
      item.undone
        ? "border-dashed border-line-strong bg-bg-subtle/95"
        : cn("bg-popover/95", TONE_BORDER_CLASS[item.tone]),
    );

  const viewportNode = shouldRenderViewport ? (
    <div
      data-slot="toast-viewport"
      data-position={position}
      data-enter-axis={enterAxis}
      data-enter-side={enterSide}
      data-max-toasts={limit}
      data-scoped={isScoped ? "true" : "false"}
      data-expanded={isExpanded ? "true" : "false"}
      data-no-custom-cursor="true"
      aria-live="polite"
      aria-atomic="false"
      style={isTop ? { top: resolvedTopOffset } : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch" && items.length > 0) {
          store.pauseAllTimers();
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch" && items.length > 0) {
          store.resumeAllTimers();
        }
      }}
      onTouchStart={() => {
        if (items.length > 0) store.pauseAllTimers();
      }}
      onTouchEnd={() => {
        if (items.length > 0) store.resumeAllTimers();
      }}
      onTouchCancel={() => {
        if (items.length > 0) store.resumeAllTimers();
      }}
      onFocus={() => {
        if (items.length > 0) store.pauseAllTimers();
      }}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget as Node | null,
          ) &&
          items.length > 0
        ) {
          store.resumeAllTimers();
        }
      }}
      className={cn(
        isScoped
          ? "absolute z-[var(--lm-z-popover)] flex max-h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] max-w-xs gap-2"
          : cn(
              "fixed z-[var(--lm-z-toast)] flex w-[calc(100%-2rem)] max-w-md gap-2",
              isTop
                ? "max-h-[calc(100dvh-6.25rem)]"
                : "max-h-[calc(100dvh-3.5rem)]",
            ),
        items.length > 0 ? "pointer-events-auto" : "pointer-events-none",
        isScoped
          ? SCOPED_POSITION_CLASS[position]
          : VIEWPORT_POSITION_CLASS[position],
      )}
    >
      <div
        data-slot="toast-scroll-area"
        data-scrollable={isExpanded ? "true" : "false"}
        className={cn(
          "flex",
          isTop ? "flex-col" : "flex-col-reverse",
          isExpanded
            ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-0.5 py-0.5"
            : "overflow-visible",
        )}
      >
      <div
        data-slot="toast-primary-list"
        className={cn(
          "flex shrink-0 gap-2.5",
          isTop ? "flex-col" : "flex-col-reverse",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {primaryItems.map((item, index) => {
            const isTailStack = index === limit - 1 && hasOverflow;

            return (
              <motion.div
                key={item.id}
                layout={reducedMotion ? false : "position"}
                data-slot={isTailStack ? "toast-stack" : "toast"}
                data-tone={isTailStack ? undefined : item.tone}
                data-undone={
                  !isTailStack && item.undone ? "true" : undefined
                }
                data-count={
                  isTailStack ? overflowItems.length + 1 : undefined
                }
                data-expanded={
                  isTailStack ? (isExpanded ? "true" : "false") : undefined
                }
                role={
                  !isTailStack && item.tone === "error"
                    ? "alert"
                    : !isTailStack
                      ? "status"
                      : undefined
                }
                initial={toastInitial}
                animate={toastAnimate}
                exit={toastExit}
                transition={transitionConfig}
                className={cn(
                  isTailStack
                    ? cn(
                        "relative transition-[padding] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
                        !isExpanded && (isTop ? "pb-3" : "pt-3"),
                      )
                    : getToastSurfaceClass(item),
                )}
              >
                {isTailStack ? (
                  <div className="relative">
                    <AnimatePresence initial={false}>
                      {!isExpanded && overflowItems.length > 1 ? (
                        <motion.div
                          key="toast-stack-back-2"
                          aria-hidden="true"
                          initial={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.98, y: 0 }
                          }
                          animate={{
                            opacity: 1,
                            scale: 0.92,
                            y: isTop ? 12 : -12,
                          }}
                          exit={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.98, y: 0 }
                          }
                          transition={transitionConfig}
                          className={cn(
                            "pointer-events-none absolute inset-0 rounded-lg border border-line bg-popover/65 shadow-[var(--lm-shadow-md)]",
                            isTop ? "origin-bottom" : "origin-top",
                          )}
                        />
                      ) : null}
                      {!isExpanded ? (
                        <motion.div
                          key="toast-stack-back-1"
                          aria-hidden="true"
                          initial={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.99, y: 0 }
                          }
                          animate={{
                            opacity: 1,
                            scale: 0.96,
                            y: isTop ? 6 : -6,
                          }}
                          exit={
                            reducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.99, y: 0 }
                          }
                          transition={transitionConfig}
                          className={cn(
                            "pointer-events-none absolute inset-0 rounded-lg border border-line bg-popover/85 shadow-[var(--lm-shadow-md)]",
                            isTop ? "origin-bottom" : "origin-top",
                          )}
                        />
                      ) : null}
                    </AnimatePresence>
                    <div
                      data-slot="toast"
                      data-tone={item.tone}
                      data-undone={item.undone ? "true" : undefined}
                      role={item.tone === "error" ? "alert" : "status"}
                      className={cn("relative z-[2]", getToastSurfaceClass(item))}
                    >
                      <ToastCardBody
                        entry={item}
                        closeLabel={closeLabel}
                        onDismiss={store.dismiss}
                        onMarkUndone={store.markUndone}
                      />
                    </div>
                  </div>
                ) : (
                  <ToastCardBody
                    entry={item}
                    closeLabel={closeLabel}
                    onDismiss={store.dismiss}
                    onMarkUndone={store.markUndone}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            key="lm-toast-overflow-drawer"
            data-slot="toast-overflow-drawer"
            initial={
              reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
            }
            animate={
              reducedMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }
            }
            exit={
              reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
            }
            transition={transitionConfig}
            className="shrink-0 overflow-hidden"
          >
            <div
              className={cn(
                "flex gap-2.5",
                isTop ? "flex-col pt-2.5" : "flex-col-reverse pb-2.5",
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {overflowItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout={reducedMotion ? false : "position"}
                    data-slot="toast"
                    data-tone={item.tone}
                    data-undone={item.undone ? "true" : undefined}
                    role={item.tone === "error" ? "alert" : "status"}
                    initial={toastInitial}
                    animate={toastAnimate}
                    exit={toastExit}
                    transition={transitionConfig}
                    className={getToastSurfaceClass(item)}
                  >
                    <ToastCardBody
                      entry={item}
                      closeLabel={closeLabel}
                      onDismiss={store.dismiss}
                      onMarkUndone={store.markUndone}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {hasOverflow ? (
          <motion.div
            key="lm-toast-stack-controls"
            data-slot="toast-stack-controls"
            initial={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: offsetY / 2 }
            }
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: offsetY / 2 }
            }
            transition={transitionConfig}
            className={cn(
              "flex shrink-0 items-center",
              TOGGLE_ALIGN_CLASS[position],
            )}
          >
            <button
              type="button"
              data-slot={
                isExpanded ? "toast-stack-collapse" : "toast-stack-expand"
              }
              aria-label={isExpanded ? collapseStackLabel : expandStackLabel}
              aria-expanded={isExpanded}
              onClick={() => setStackExpanded((v) => !v)}
              className="lm-tabular inline-flex cursor-pointer items-center gap-1.5 rounded-pill border border-line-strong bg-popover/95 px-3 py-1 text-xs font-medium text-ink shadow-[var(--lm-shadow-md)] backdrop-blur-md transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {isExpanded ? (
                <>
                  {isTop ? (
                    <ChevronUp className="size-3.5 text-muted" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="size-3.5 text-muted" aria-hidden="true" />
                  )}
                  <span>{collapseStackLabel}</span>
                </>
              ) : (
                <>
                  {isTop ? (
                    <ChevronDown className="size-3.5 text-muted" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="size-3.5 text-muted" aria-hidden="true" />
                  )}
                  <span>+{overflowItems.length} 叠放</span>
                </>
              )}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  ) : null;

  return (
    <>
      {children}
      {isScoped
        ? viewportNode
        : portalTarget && viewportNode
          ? createPortal(viewportNode, portalTarget)
          : null}
    </>
  );
}
