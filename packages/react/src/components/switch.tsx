"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "../lib/utils";

export interface SwitchProps extends SwitchPrimitive.Root.Props {
  size?: "sm" | "default";
}

function Switch({ className, size = "default", ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-pill border-0 transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-in-out)] outline-none",
        "after:absolute after:-inset-x-2 after:-inset-y-2",
        "data-[size=default]:h-5 data-[size=default]:w-9 data-[size=sm]:h-4 data-[size=sm]:w-7",
        "data-[checked]:bg-accent data-[unchecked]:bg-line-strong",
        "focus-visible:ring-3 focus-visible:ring-ring",
        "aria-invalid:ring-3 aria-invalid:ring-danger/25",
        "data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-pill bg-surface shadow-[var(--lm-shadow-sm)] transition-[translate,background-color] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)]",
          "group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3",
          "group-data-[size=default]/switch:data-[unchecked]:translate-x-0.5 group-data-[size=default]/switch:data-[checked]:translate-x-[18px]",
          "group-data-[size=sm]/switch:data-[unchecked]:translate-x-0.5 group-data-[size=sm]/switch:data-[checked]:translate-x-3.5",
          "data-[checked]:bg-accent-ink",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
