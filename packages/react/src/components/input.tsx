/*
 * Spotlight hover glow derived from xLumi (Copyright (c) 2026 Naresh Khatri, MIT License).
 * Refactored for Lumetry: built on @base-ui/react/input, consumes --lm-* tokens,
 * and respects global reduced-motion preference via motion-preference.
 */
"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface InputProps extends Omit<InputPrimitive.Props, "size"> {
  size?: "sm" | "default" | "lg";
  spotlight?: boolean;
  spotlightRadius?: number;
  invalid?: boolean;
  wrapperClassName?: string;
}

const SIZE_CLASSES: Record<NonNullable<InputProps["size"]>, string> = {
  sm: "h-8 rounded-sm px-2.5 text-xs",
  default: "h-9 rounded-md px-3 text-sm",
  lg: "h-10 rounded-md px-3.5 text-sm",
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      className,
      size = "default",
      spotlight = false,
      spotlightRadius = 120,
      invalid,
      wrapperClassName,
      type,
      disabled,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) {
    const wrapperRef = React.useRef<HTMLDivElement>(null);
    const [spotVisible, setSpotVisible] = React.useState(false);
    const reducedMotion = useEffectiveReducedMotion();

    const updateSpotlight = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!spotlight || event.pointerType === "touch") return;
      if (disabled || reducedMotion) {
        if (spotVisible) setSpotVisible(false);
        return;
      }
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      wrapper.style.setProperty("--lm-spot-x", `${event.clientX - rect.left}px`);
      wrapper.style.setProperty("--lm-spot-y", `${event.clientY - rect.top}px`);
      if (!spotVisible) setSpotVisible(true);
    };

    const showSpotlight = spotlight && !disabled && !reducedMotion && spotVisible;

    return (
      <div
        ref={wrapperRef}
        data-slot={spotlight ? "input-spotlight" : "input-wrapper"}
        onPointerEnter={spotlight ? updateSpotlight : undefined}
        onPointerMove={spotlight ? updateSpotlight : undefined}
        onPointerLeave={spotlight ? () => setSpotVisible(false) : undefined}
        onPointerCancel={spotlight ? () => setSpotVisible(false) : undefined}
        className={cn(
          "relative w-full",
          size === "sm" ? "rounded-sm" : "rounded-md",
          wrapperClassName,
        )}
      >
        <InputPrimitive
          ref={ref}
          type={type}
          disabled={disabled}
          aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
          data-slot="input"
          className={cn(
            "w-full min-w-0 border border-line-strong bg-surface text-ink shadow-[var(--lm-shadow-sm)] transition-[border-color,box-shadow,background-color] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none",
            "placeholder:text-muted file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-ink",
            "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
            "hover:border-line-strong focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-ring",
            "aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/25",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:opacity-50",
            SIZE_CLASSES[size],
            className,
          )}
          {...props}
        />
        {spotlight ? (
          <div
            aria-hidden="true"
            data-slot="input-spotlight-overlay"
            className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] p-[1.5px] transition-opacity duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]"
            style={{
              opacity: showSpotlight ? 1 : 0,
              background: `radial-gradient(${spotlightRadius}px circle at var(--lm-spot-x, 50%) var(--lm-spot-y, 50%), var(--lm-accent), transparent 78%)`,
              mask: "linear-gradient(rgb(0 0 0) 0 0) content-box, linear-gradient(rgb(0 0 0) 0 0)",
              maskComposite: "exclude",
              WebkitMask:
                "linear-gradient(rgb(0 0 0) 0 0) content-box, linear-gradient(rgb(0 0 0) 0 0)",
              WebkitMaskComposite: "xor",
            }}
          />
        ) : null}
      </div>
    );
  },
);
