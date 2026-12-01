"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";

export interface CollapsibleCardProps
  extends Omit<
    ComponentPropsWithRef<typeof Collapsible.Root>,
    "title" | "children" | "onOpenChange" | "className"
  > {
  blockId?: string;
  title: ReactNode;
  description?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}

export function CollapsibleCard({
  blockId,
  title,
  description,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  contentClassName,
  children,
  ...rootProps
}: CollapsibleCardProps) {
  const panelId = blockId ? `collapsible-card-panel-${blockId}` : undefined;

  return (
    <Collapsible.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
      data-source-block-id={blockId}
      data-slot="collapsible-card"
      className={cn(
        "self-start overflow-hidden rounded-lg border border-line bg-surface text-ink shadow-[var(--lm-shadow-sm)]",
        className,
      )}
      {...rootProps}
    >
      <Collapsible.Trigger className="group/trigger flex w-full cursor-pointer items-center justify-between gap-3 px-6 py-4 text-left transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none hover:bg-surface-hover focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
        <div className="min-w-0 space-y-0.5">
          <div className="font-display text-base leading-snug font-semibold tracking-[var(--lm-track-tight)] text-ink">
            {title}
          </div>
          {description ? (
            <div className="text-sm leading-[var(--lm-leading-body)] text-ink-secondary">
              {description}
            </div>
          ) : null}
        </div>
        <ChevronDown
          aria-hidden="true"
          data-slot="collapsible-chevron"
          className="size-4 shrink-0 text-muted transition-transform duration-[var(--lm-dur-2)] ease-[var(--lm-ease-in-out)] group-data-[panel-open]/trigger:rotate-180"
        />
      </Collapsible.Trigger>

      <Collapsible.Panel
        id={panelId}
        data-reduced-motion="fade"
        className="h-[var(--collapsible-panel-height)] overflow-hidden transition-[height,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-in-out)] data-[starting-style]:h-0 data-[starting-style]:opacity-0 data-[ending-style]:h-0 data-[ending-style]:opacity-0"
      >
        <div
          className={cn(
            "border-t border-line px-6 py-4 text-sm leading-[var(--lm-leading-body)] text-ink-secondary",
            contentClassName,
          )}
        >
          {children}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
