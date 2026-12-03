"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

const DRAG_THRESHOLD_PX = 4;

interface TabSlotMetric {
  element: HTMLElement;
  left: number;
  top: number;
  width: number;
  height: number;
  start: number;
  size: number;
}

function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref != null) {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
  };
}

function isTabDisabled(element: HTMLElement): boolean {
  return (
    element.hasAttribute("disabled") ||
    element.getAttribute("aria-disabled") === "true" ||
    element.hasAttribute("data-disabled")
  );
}

function isTabActive(element: HTMLElement): boolean {
  return (
    element.hasAttribute("data-active") ||
    element.getAttribute("aria-selected") === "true"
  );
}

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "group/tabs grid gap-4 overflow-x-clip data-[orientation=horizontal]:grid-cols-1 data-[orientation=vertical]:grid-cols-[auto_1fr] data-[orientation=vertical]:items-start",
        className,
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative z-0 inline-flex w-fit max-w-full items-center justify-start overflow-hidden rounded-md p-1 text-muted group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch data-[dragging=true]:cursor-grabbing",
  {
    variants: {
      variant: {
        default: "border border-line bg-bg-subtle",
        line: "gap-3 rounded-none border-b border-line bg-transparent p-0 group-data-[orientation=vertical]/tabs:border-r group-data-[orientation=vertical]/tabs:border-b-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function TabsIndicator({
  className,
  renderBeforeHydration = true,
  ...props
}: TabsPrimitive.Indicator.Props) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      renderBeforeHydration={renderBeforeHydration}
      className={cn(
        "pointer-events-none absolute z-0 transition-[translate,width,height,box-shadow] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-snappy)] group-data-[dragging=true]/tabs-list:transition-none",
        "group-data-[variant=default]/tabs-list:top-0 group-data-[variant=default]/tabs-list:left-0 group-data-[variant=default]/tabs-list:h-[var(--active-tab-height)] group-data-[variant=default]/tabs-list:w-[var(--active-tab-width)] group-data-[variant=default]/tabs-list:translate-x-[var(--active-tab-left)] group-data-[variant=default]/tabs-list:translate-y-[var(--active-tab-top)] group-data-[variant=default]/tabs-list:rounded-sm group-data-[variant=default]/tabs-list:bg-surface group-data-[variant=default]/tabs-list:shadow-[var(--lm-shadow-sm)]",
        "group-data-[variant=default]/tabs-list:group-data-[dragging=true]/tabs-list:h-[var(--tabs-drag-height,var(--active-tab-height))] group-data-[variant=default]/tabs-list:group-data-[dragging=true]/tabs-list:w-[var(--tabs-drag-width,var(--active-tab-width))] group-data-[variant=default]/tabs-list:group-data-[dragging=true]/tabs-list:translate-x-[var(--tabs-drag-left,var(--active-tab-left))] group-data-[variant=default]/tabs-list:group-data-[dragging=true]/tabs-list:translate-y-[var(--tabs-drag-top,var(--active-tab-top))] group-data-[variant=default]/tabs-list:group-data-[dragging=true]/tabs-list:shadow-[var(--lm-shadow-md)]",
        "group-data-[variant=line]/tabs-list:rounded-pill group-data-[variant=line]/tabs-list:bg-accent",
        "group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:bottom-0 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:left-0 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:h-0.5 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:w-[var(--active-tab-width)] group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:translate-x-[var(--active-tab-left)]",
        "group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:group-data-[dragging=true]/tabs-list:w-[var(--tabs-drag-width,var(--active-tab-width))] group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:group-data-[dragging=true]/tabs-list:translate-x-[var(--tabs-drag-left,var(--active-tab-left))]",
        "group-data-[variant=line]/tabs-list:data-[orientation=vertical]:top-0 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:right-0 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:h-[var(--active-tab-height)] group-data-[variant=line]/tabs-list:data-[orientation=vertical]:w-0.5 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:translate-y-[var(--active-tab-top)]",
        "group-data-[variant=line]/tabs-list:data-[orientation=vertical]:group-data-[dragging=true]/tabs-list:h-[var(--tabs-drag-height,var(--active-tab-height))] group-data-[variant=line]/tabs-list:data-[orientation=vertical]:group-data-[dragging=true]/tabs-list:translate-y-[var(--tabs-drag-top,var(--active-tab-top))]",
        className,
      )}
      {...props}
    />
  );
}

export interface TabsListProps
  extends TabsPrimitive.List.Props,
    VariantProps<typeof tabsListVariants> {
  hideIndicator?: boolean;
  /**
   * Allow pressing and dragging the sliding indicator across tabs to switch selection.
   * Defaults to `true` for the segmented `"default"` variant and `false` for `"line"`.
   */
  dragToSelect?: boolean;
}

function TabsList({
  className,
  variant = "default",
  hideIndicator = false,
  dragToSelect,
  children,
  ref,
  onPointerDown,
  onClickCapture,
  ...props
}: TabsListProps) {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const cleanupDragRef = React.useRef<(() => void) | null>(null);
  const suppressNextClickRef = React.useRef(false);
  const suppressTimerRef = React.useRef<number | null>(null);
  const committingClickRef = React.useRef(false);

  const canDrag = dragToSelect ?? variant === "default";

  React.useEffect(() => {
    return () => {
      cleanupDragRef.current?.();
      if (suppressTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown: NonNullable<
    TabsPrimitive.List.Props["onPointerDown"]
  > = (event) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || !canDrag || event.button !== 0) {
      return;
    }

    const listEl = listRef.current;
    if (!listEl) return;

    const targetEl = event.target instanceof Element ? event.target : null;
    const pressedTab = targetEl?.closest<HTMLElement>('[role="tab"]') ?? null;
    if (pressedTab && isTabDisabled(pressedTab)) {
      return;
    }

    const isVertical = listEl.getAttribute("data-orientation") === "vertical";
    const listRect = listEl.getBoundingClientRect();
    const scaleX =
      listEl.offsetWidth > 0 && listRect.width > 0
        ? listRect.width / listEl.offsetWidth
        : 1;
    const scaleY =
      listEl.offsetHeight > 0 && listRect.height > 0
        ? listRect.height / listEl.offsetHeight
        : 1;

    const tabElements = Array.from(
      listEl.querySelectorAll<HTMLElement>('[role="tab"]'),
    ).filter((el) => !isTabDisabled(el));

    if (tabElements.length < 2) return;

    const slots: TabSlotMetric[] = tabElements
      .map((element) => {
        const rect = element.getBoundingClientRect();
        const left =
          (rect.left - listRect.left) / scaleX +
          listEl.scrollLeft -
          listEl.clientLeft;
        const top =
          (rect.top - listRect.top) / scaleY +
          listEl.scrollTop -
          listEl.clientTop;
        const width = rect.width / scaleX;
        const height = rect.height / scaleY;
        return {
          element,
          left,
          top,
          width,
          height,
          start: isVertical ? top : left,
          size: isVertical ? height : width,
        };
      })
      .sort((a, b) => a.start - b.start);

    if (slots.every((slot) => slot.size <= 0)) {
      return;
    }

    const toAxisCoord = (clientX: number, clientY: number) =>
      isVertical
        ? (clientY - listRect.top) / scaleY +
          listEl.scrollTop -
          listEl.clientTop
        : (clientX - listRect.left) / scaleX +
          listEl.scrollLeft -
          listEl.clientLeft;

    const startClientX = event.clientX;
    const startClientY = event.clientY;
    const startAxis = toAxisCoord(startClientX, startClientY);
    const activeSlot = slots.find((slot) => isTabActive(slot.element)) ?? null;

    const grabRatio =
      pressedTab &&
      activeSlot &&
      pressedTab === activeSlot.element &&
      activeSlot.size > 0
        ? Math.min(1, Math.max(0, (startAxis - activeSlot.start) / activeSlot.size))
        : 0.5;

    const anchors = slots.map((slot) => slot.start + grabRatio * slot.size);

    const resolveSample = (axisCoord: number) => {
      if (axisCoord <= anchors[0]!) {
        const first = slots[0]!;
        return {
          slot: first,
          left: first.left,
          top: first.top,
          width: first.width,
          height: first.height,
        };
      }
      const lastIdx = slots.length - 1;
      if (axisCoord >= anchors[lastIdx]!) {
        const last = slots[lastIdx]!;
        return {
          slot: last,
          left: last.left,
          top: last.top,
          width: last.width,
          height: last.height,
        };
      }
      for (let i = 0; i < lastIdx; i += 1) {
        const aAnchor = anchors[i]!;
        const bAnchor = anchors[i + 1]!;
        if (axisCoord >= aAnchor && axisCoord <= bAnchor) {
          const span = bAnchor - aAnchor;
          const t =
            span > 0
              ? Math.min(1, Math.max(0, (axisCoord - aAnchor) / span))
              : 0;
          const a = slots[i]!;
          const b = slots[i + 1]!;
          return {
            slot: t >= 0.5 ? b : a,
            left: a.left + (b.left - a.left) * t,
            top: a.top + (b.top - a.top) * t,
            width: a.width + (b.width - a.width) * t,
            height: a.height + (b.height - a.height) * t,
          };
        }
      }
      const fallback = activeSlot ?? slots[0]!;
      return {
        slot: fallback,
        left: fallback.left,
        top: fallback.top,
        width: fallback.width,
        height: fallback.height,
      };
    };

    const pointerId = event.pointerId;
    const win = listEl.ownerDocument.defaultView ?? window;
    let isDragging = false;
    let currentTarget: TabSlotMetric | null = null;

    const clearVisualDrag = () => {
      if (currentTarget) {
        delete currentTarget.element.dataset.dragTarget;
        currentTarget = null;
      }
      delete listEl.dataset.dragging;
      listEl.style.removeProperty("--tabs-drag-left");
      listEl.style.removeProperty("--tabs-drag-top");
      listEl.style.removeProperty("--tabs-drag-width");
      listEl.style.removeProperty("--tabs-drag-height");
    };

    const detachListeners = () => {
      win.removeEventListener("pointermove", handleWindowPointerMove);
      win.removeEventListener("pointerup", handleWindowPointerEnd);
      win.removeEventListener("pointercancel", handleWindowPointerEnd);
      try {
        if (listEl.hasPointerCapture?.(pointerId)) {
          listEl.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore capture release errors in synthetic environments
      }
      if (cleanupDragRef.current === abortDrag) {
        cleanupDragRef.current = null;
      }
    };

    const abortDrag = () => {
      detachListeners();
      clearVisualDrag();
    };

    const updateVisualDrag = (clientX: number, clientY: number) => {
      const sample = resolveSample(toAxisCoord(clientX, clientY));
      listEl.style.setProperty("--tabs-drag-left", `${sample.left}px`);
      listEl.style.setProperty("--tabs-drag-top", `${sample.top}px`);
      listEl.style.setProperty("--tabs-drag-width", `${sample.width}px`);
      listEl.style.setProperty("--tabs-drag-height", `${sample.height}px`);
      if (currentTarget !== sample.slot) {
        if (currentTarget) {
          delete currentTarget.element.dataset.dragTarget;
        }
        currentTarget = sample.slot;
        currentTarget.element.dataset.dragTarget = "true";
      }
      return sample.slot;
    };

    const handleWindowPointerMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;

      if (!isDragging) {
        const dx = moveEvent.clientX - startClientX;
        const dy = moveEvent.clientY - startClientY;
        const primaryDelta = Math.abs(isVertical ? dy : dx);
        const crossDelta = Math.abs(isVertical ? dx : dy);

        if (primaryDelta < DRAG_THRESHOLD_PX) {
          if (
            moveEvent.pointerType === "touch" &&
            crossDelta > DRAG_THRESHOLD_PX * 2
          ) {
            abortDrag();
          }
          return;
        }
        if (moveEvent.pointerType === "touch" && crossDelta > primaryDelta) {
          abortDrag();
          return;
        }

        isDragging = true;
        listEl.dataset.dragging = "true";
        try {
          listEl.setPointerCapture?.(pointerId);
        } catch {
          // Ignore capture errors in synthetic / test pointer events
        }
      }

      if (moveEvent.cancelable) {
        moveEvent.preventDefault();
      }
      updateVisualDrag(moveEvent.clientX, moveEvent.clientY);
    };

    const handleWindowPointerEnd = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== pointerId) return;

      const wasDragging = isDragging;
      const committedSlot =
        wasDragging && endEvent.type === "pointerup"
          ? updateVisualDrag(endEvent.clientX, endEvent.clientY)
          : null;

      detachListeners();

      if (wasDragging) {
        suppressNextClickRef.current = true;
        if (suppressTimerRef.current !== null) {
          win.clearTimeout(suppressTimerRef.current);
        }
        suppressTimerRef.current = win.setTimeout(() => {
          suppressNextClickRef.current = false;
          suppressTimerRef.current = null;
        }, 0);

        if (committedSlot && !isTabActive(committedSlot.element)) {
          committingClickRef.current = true;
          try {
            committedSlot.element.click();
          } finally {
            committingClickRef.current = false;
          }
          const doc = listEl.ownerDocument;
          if (doc.activeElement && listEl.contains(doc.activeElement)) {
            committedSlot.element.focus({ preventScroll: true });
          }
        }
      }

      clearVisualDrag();
    };

    cleanupDragRef.current?.();
    cleanupDragRef.current = abortDrag;
    win.addEventListener("pointermove", handleWindowPointerMove);
    win.addEventListener("pointerup", handleWindowPointerEnd);
    win.addEventListener("pointercancel", handleWindowPointerEnd);
  };

  const handleClickCapture: NonNullable<
    TabsPrimitive.List.Props["onClickCapture"]
  > = (event) => {
    if (suppressNextClickRef.current && !committingClickRef.current) {
      suppressNextClickRef.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClickCapture?.(event);
  };

  return (
    <TabsPrimitive.List
      ref={mergeRefs(listRef, ref)}
      data-slot="tabs-list"
      data-variant={variant}
      data-draggable={canDrag ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onClickCapture={handleClickCapture}
      className={cn(
        tabsListVariants({ variant }),
        canDrag &&
          "group-data-[orientation=horizontal]/tabs:touch-pan-y group-data-[orientation=vertical]/tabs:touch-pan-x",
        className,
      )}
      {...props}
    >
      {children}
      {!hideIndicator ? <TabsIndicator /> : null}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-[1] inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-transparent px-3 py-1.5 text-xs font-medium whitespace-nowrap text-ink-secondary transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] select-none group-data-[orientation=vertical]/tabs:justify-start hover:text-ink focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:text-ink",
        "group-data-[dragging=true]/tabs-list:cursor-grabbing group-data-[dragging=true]/tabs-list:data-[active]:[&:not([data-drag-target=true])]:text-ink-secondary group-data-[dragging=true]/tabs-list:data-[drag-target=true]:text-ink",
        "group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:px-1 group-data-[variant=line]/tabs-list:pb-2.5 group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:pr-3 group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:pb-1.5",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      data-reduced-motion="fade"
      className={cn(
        "min-w-0 outline-none transition-[opacity,translate] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
        "group-data-[orientation=horizontal]/tabs:col-start-1 group-data-[orientation=horizontal]/tabs:row-start-2",
        "group-data-[orientation=vertical]/tabs:col-start-2 group-data-[orientation=vertical]/tabs:row-start-1",
        "data-[starting-style]:opacity-0",
        "data-[starting-style]:data-[activation-direction=right]:translate-x-2",
        "data-[starting-style]:data-[activation-direction=left]:-translate-x-2",
        "data-[starting-style]:data-[activation-direction=down]:translate-y-2",
        "data-[starting-style]:data-[activation-direction=up]:-translate-y-2",
        "data-[ending-style]:pointer-events-none data-[ending-style]:opacity-0",
        "data-[ending-style]:data-[activation-direction=right]:-translate-x-2",
        "data-[ending-style]:data-[activation-direction=left]:translate-x-2",
        "data-[ending-style]:data-[activation-direction=down]:-translate-y-2",
        "data-[ending-style]:data-[activation-direction=up]:translate-y-2",
        className,
      )}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsIndicator,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
};
