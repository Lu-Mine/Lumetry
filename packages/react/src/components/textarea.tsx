/*
 * Spotlight hover glow derived from xLumi (Copyright (c) 2026 Naresh Khatri, MIT License).
 * Refactored for Lumetry: built on @base-ui/react/field, consumes --lm-* tokens,
 * and respects global reduced-motion preference via motion-preference.
 */
"use client";

import * as React from "react";
import { Field } from "@base-ui/react/field";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  spotlight?: boolean;
  spotlightRadius?: number;
  invalid?: boolean;
  wrapperClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      className,
      spotlight = false,
      spotlightRadius = 140,
      invalid,
      wrapperClassName,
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
        data-slot={spotlight ? "textarea-spotlight" : "textarea-wrapper"}
        onPointerEnter={spotlight ? updateSpotlight : undefined}
        onPointerMove={spotlight ? updateSpotlight : undefined}
        onPointerLeave={spotlight ? () => setSpotVisible(false) : undefined}
        onPointerCancel={spotlight ? () => setSpotVisible(false) : undefined}
        className={cn("relative w-full rounded-md", wrapperClassName)}
      >
        <Field.Control
          ref={ref as React.Ref<HTMLElement>}
          render={<textarea />}
          disabled={disabled}
          aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
          data-slot="textarea"
          className={cn(
            "flex min-h-24 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 py-2 text-sm leading-[var(--lm-leading-body)] text-ink shadow-[var(--lm-shadow-sm)] transition-[border-color,box-shadow,background-color] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none",
            "placeholder:text-muted focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-ring",
            "aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/25",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:opacity-50",
            className,
          )}
          {...(props as unknown as Field.Control.Props)}
        />
        {spotlight ? (
          <div
            aria-hidden="true"
            data-slot="textarea-spotlight-overlay"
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
