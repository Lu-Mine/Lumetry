"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface SelectionPopoverInfo {
  text: string;
  blockId: string;
  startOffset: number;
  x: number;
  y: number;
  placement: "top" | "bottom";
  clearSelection: () => void;
}

export interface SelectionPopoverProps {
  children: React.ReactNode;
  renderContent: (info: SelectionPopoverInfo) => React.ReactNode;
  blockSelector?: string;
  estimatedWidth?: number;
  estimatedHeight?: number;
  className?: string;
  popoverClassName?: string;
}

const INTERACTIVE_FORM_CONTROL_SELECTOR =
  'input, textarea, select, [contenteditable="true"]';

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function getElement(node: Node): HTMLElement | null {
  return node.nodeType === Node.ELEMENT_NODE
    ? (node as HTMLElement)
    : node.parentElement;
}

function textOffsetWithin(
  root: HTMLElement,
  container: Node,
  containerOffset: number,
): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let current: Node | null;
  while ((current = walker.nextNode())) {
    if (current === container) {
      return offset + containerOffset;
    }
    offset += current.textContent?.length ?? 0;
  }
  return offset;
}

function computePosition(
  range: Range,
  estimatedWidth: number,
  estimatedHeight: number,
): { x: number; y: number; placement: "top" | "bottom" } | null {
  const rect = range.getBoundingClientRect();
  if (
    rect.bottom <= 0 ||
    rect.top >= window.innerHeight ||
    rect.right <= 0 ||
    rect.left >= window.innerWidth
  ) {
    return null;
  }

  const maxW = Math.min(estimatedWidth, Math.max(180, window.innerWidth - 24));
  const x = Math.max(12, Math.min(rect.left, window.innerWidth - maxW - 12));
  const fitsBelow = rect.bottom + 10 + estimatedHeight <= window.innerHeight;

  return fitsBelow
    ? { x, y: rect.bottom + 10, placement: "bottom" }
    : {
        x,
        y: Math.max(12, rect.top - estimatedHeight - 10),
        placement: "top",
      };
}

interface SelectionPopoverSurfaceProps {
  info: Omit<SelectionPopoverInfo, "clearSelection">;
  clearSelection: () => void;
  renderContent: (info: SelectionPopoverInfo) => React.ReactNode;
  reducedMotion: boolean;
  popoverClassName?: string;
}

function SelectionPopoverSurface({
  info,
  clearSelection,
  renderContent,
  reducedMotion,
  popoverClassName,
}: SelectionPopoverSurfaceProps) {
  const isPresent = useIsPresent();
  const enterY = info.placement === "bottom" ? -6 : 6;

  return (
    <motion.aside
      role="dialog"
      aria-label="选中文本操作浮层"
      data-slot="selection-popover"
      data-placement={info.placement}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.96, y: enterY }
      }
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={
        reducedMotion
          ? { opacity: 0, pointerEvents: "none" }
          : { opacity: 0, scale: 0.96, y: enterY, pointerEvents: "none" }
      }
      transition={
        reducedMotion
          ? { duration: 0.14, ease: [0.4, 0, 0.2, 1] }
          : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
      }
      style={{ left: info.x, top: info.y }}
      onMouseDown={(event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest(INTERACTIVE_FORM_CONTROL_SELECTOR)) {
          return;
        }
        event.preventDefault();
      }}
      className={cn(
        "fixed z-[var(--lm-z-popover)] w-fit max-w-[calc(100vw-24px)] origin-center rounded-lg border border-line-strong bg-popover p-3 text-ink shadow-[var(--lm-shadow-md)]",
        !isPresent && "pointer-events-none",
        popoverClassName,
      )}
    >
      {renderContent({
        ...info,
        clearSelection,
      })}
    </motion.aside>
  );
}

export function SelectionPopover({
  children,
  renderContent,
  blockSelector = "[data-source-block-id]",
  estimatedWidth = 340,
  estimatedHeight = 120,
  className,
  popoverClassName,
}: SelectionPopoverProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const isClient = useIsClient();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rangeRef = React.useRef<Range | null>(null);
  const rafRef = React.useRef(0);
  const sessionRef = React.useRef(0);
  const [popoverState, setPopoverState] = React.useState<{
    sessionId: number;
    info: Omit<SelectionPopoverInfo, "clearSelection">;
  } | null>(null);

  const clearSelection = React.useCallback(() => {
    rangeRef.current = null;
    setPopoverState(null);
    if (typeof window !== "undefined") {
      window.getSelection()?.removeAllRanges();
    }
  }, []);

  React.useEffect(() => {
    const updateFromSelection = (event?: Event) => {
      const eventTarget = event?.target;
      if (
        eventTarget instanceof Element &&
        eventTarget.closest('[data-slot="selection-popover"]')
      ) {
        return;
      }

      const root = rootRef.current;
      const browserSelection = window.getSelection();
      if (
        !root ||
        !browserSelection ||
        browserSelection.isCollapsed ||
        browserSelection.rangeCount === 0
      ) {
        rangeRef.current = null;
        setPopoverState(null);
        return;
      }

      const range = browserSelection.getRangeAt(0);
      const startEl = getElement(range.startContainer);
      const endEl = getElement(range.endContainer);
      if (
        !startEl ||
        !endEl ||
        !root.contains(startEl) ||
        !root.contains(endEl)
      ) {
        rangeRef.current = null;
        setPopoverState(null);
        return;
      }

      const text = browserSelection.toString();
      if (!text.trim()) {
        rangeRef.current = null;
        setPopoverState(null);
        return;
      }

      const position = computePosition(range, estimatedWidth, estimatedHeight);
      if (!position) {
        rangeRef.current = null;
        setPopoverState(null);
        return;
      }

      const block = blockSelector
        ? startEl.closest<HTMLElement>(blockSelector)
        : null;
      const offsetRoot = block && root.contains(block) ? block : root;
      const blockId = block?.dataset.sourceBlockId ?? block?.id ?? "";
      const startOffset = textOffsetWithin(
        offsetRoot,
        range.startContainer,
        range.startOffset,
      );

      rangeRef.current = range.cloneRange();
      const nextInfo: Omit<SelectionPopoverInfo, "clearSelection"> = {
        text,
        blockId,
        startOffset,
        ...position,
      };
      setPopoverState((curr) => {
        if (curr) {
          if (
            curr.info.text === nextInfo.text &&
            curr.info.blockId === nextInfo.blockId &&
            curr.info.startOffset === nextInfo.startOffset &&
            curr.info.x === nextInfo.x &&
            curr.info.y === nextInfo.y &&
            curr.info.placement === nextInfo.placement
          ) {
            return curr;
          }
          return { sessionId: curr.sessionId, info: nextInfo };
        }
        sessionRef.current += 1;
        return { sessionId: sessionRef.current, info: nextInfo };
      });
    };

    const handleSelectionChange = () => {
      const activeEl = document.activeElement;
      if (
        activeEl instanceof Element &&
        activeEl.closest('[data-slot="selection-popover"]')
      ) {
        return;
      }
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        rangeRef.current = null;
        setPopoverState(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && rangeRef.current) {
        clearSelection();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (rangeRef.current) {
          clearSelection();
        }
        return;
      }
      if (event.shiftKey) {
        updateFromSelection(event);
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    document.addEventListener("mouseup", updateFromSelection);
    document.addEventListener("pointerup", updateFromSelection);
    document.addEventListener("touchend", updateFromSelection);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);

    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("mouseup", updateFromSelection);
      document.removeEventListener("pointerup", updateFromSelection);
      document.removeEventListener("touchend", updateFromSelection);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
    };
  }, [blockSelector, clearSelection, estimatedHeight, estimatedWidth]);

  React.useEffect(() => {
    const reposition = () => {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        const range = rangeRef.current;
        if (!range) return;
        try {
          const position = computePosition(
            range,
            estimatedWidth,
            estimatedHeight,
          );
          if (!position) {
            rangeRef.current = null;
            setPopoverState(null);
            return;
          }
          setPopoverState((curr) =>
            curr ? { ...curr, info: { ...curr.info, ...position } } : curr,
          );
        } catch {
          rangeRef.current = null;
          setPopoverState(null);
        }
      });
    };

    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [estimatedHeight, estimatedWidth]);

  const portalTarget =
    isClient && typeof document !== "undefined" ? document.body : null;

  return (
    <div
      ref={rootRef}
      data-slot="selection-popover-root"
      className={cn("relative", className)}
    >
      {children}
      {portalTarget
        ? createPortal(
            <AnimatePresence>
              {popoverState ? (
                <SelectionPopoverSurface
                  key={`selection-popover-${popoverState.sessionId}`}
                  info={popoverState.info}
                  clearSelection={clearSelection}
                  renderContent={renderContent}
                  reducedMotion={reducedMotion}
                  popoverClassName={popoverClassName}
                />
              ) : null}
            </AnimatePresence>,
            portalTarget,
          )
        : null}
    </div>
  );
}
