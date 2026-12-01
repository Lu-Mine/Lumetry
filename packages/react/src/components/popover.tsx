"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "../lib/utils";

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;
const PopoverClose = PopoverPrimitive.Close;

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-display text-sm font-semibold text-ink", className)}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn(
        "text-xs leading-[var(--lm-leading-body)] text-ink-secondary",
        className,
      )}
      {...props}
    />
  );
}

export type PopoverSide =
  | NonNullable<PopoverPrimitive.Positioner.Props["side"]>
  | "auto";

export type PopoverContentProps = PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "sideOffset" | "collisionAvoidance" | "collisionPadding"
  > & {
    side?: PopoverSide;
  };

const AUTO_COLLISION_AVOIDANCE: NonNullable<
  PopoverPrimitive.Positioner.Props["collisionAvoidance"]
> = {
  side: "flip",
  align: "shift",
  fallbackAxisSide: "end",
};

function PopoverContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionAvoidance,
  collisionPadding,
  children,
  ...props
}: PopoverContentProps) {
  const isAuto = side === "auto";
  const resolvedSide: NonNullable<PopoverPrimitive.Positioner.Props["side"]> =
    isAuto ? "bottom" : side;
  const resolvedCollisionAvoidance =
    collisionAvoidance ?? (isAuto ? AUTO_COLLISION_AVOIDANCE : undefined);
  const resolvedCollisionPadding =
    collisionPadding ?? (isAuto ? 8 : undefined);

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={resolvedSide}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionAvoidance={resolvedCollisionAvoidance}
        collisionPadding={resolvedCollisionPadding}
        className="isolate z-[var(--lm-z-popover)] outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          data-side-mode={isAuto ? "auto" : "fixed"}
          data-reduced-motion="fade"
          className={cn(
            "w-72 max-w-[calc(100vw-2rem)] origin-[var(--transform-origin)] rounded-lg border border-line bg-popover p-4 text-ink shadow-[var(--lm-shadow-md)] outline-none transition-[opacity,scale,translate] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)]",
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
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
};
