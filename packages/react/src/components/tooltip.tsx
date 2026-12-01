"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "../lib/utils";

function TooltipProvider({
  delay = 250,
  closeDelay = 0,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      delay={delay}
      closeDelay={closeDelay}
      {...props}
    />
  );
}

const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

export type TooltipSide =
  | NonNullable<TooltipPrimitive.Positioner.Props["side"]>
  | "auto";

export type TooltipContentProps = TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "sideOffset" | "collisionAvoidance" | "collisionPadding"
  > & {
    side?: TooltipSide;
  };

const AUTO_COLLISION_AVOIDANCE: NonNullable<
  TooltipPrimitive.Positioner.Props["collisionAvoidance"]
> = {
  side: "flip",
  align: "shift",
  fallbackAxisSide: "end",
};

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionAvoidance,
  collisionPadding,
  children,
  ...props
}: TooltipContentProps) {
  const isAuto = side === "auto";
  const resolvedSide: NonNullable<TooltipPrimitive.Positioner.Props["side"]> =
    isAuto ? "top" : side;
  const resolvedCollisionAvoidance =
    collisionAvoidance ?? (isAuto ? AUTO_COLLISION_AVOIDANCE : undefined);
  const resolvedCollisionPadding =
    collisionPadding ?? (isAuto ? 8 : undefined);

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={resolvedSide}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionAvoidance={resolvedCollisionAvoidance}
        collisionPadding={resolvedCollisionPadding}
        className="pointer-events-none isolate z-[var(--lm-z-popover)] outline-none"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          data-side-mode={isAuto ? "auto" : "fixed"}
          data-reduced-motion="fade"
          className={cn(
            "max-w-xs origin-[var(--transform-origin)] rounded-sm border border-line-strong bg-popover px-2.5 py-1 text-xs font-medium text-ink shadow-[var(--lm-shadow-md)] outline-none transition-[opacity,scale,translate] duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] data-[instant]:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=bottom]:data-[ending-style]:-translate-y-1",
            "data-[side=top]:data-[starting-style]:translate-y-1 data-[side=top]:data-[ending-style]:translate-y-1",
            "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=left]:data-[ending-style]:translate-x-1",
            "data-[side=right]:data-[starting-style]:-translate-x-1 data-[side=right]:data-[ending-style]:-translate-x-1",
            className,
          )}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
