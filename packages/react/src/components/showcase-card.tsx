"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Card } from "./card";

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export interface ShowcaseCardProps
  extends Omit<React.ComponentProps<"section">, "title" | "onCopy"> {
  /** Primary display title shown in the card header. */
  title: React.ReactNode;
  /** Optional monospace identifier shown next to the title (e.g. component name or key). */
  identifier?: string;
  /** Whether clicking the identifier copies it to the clipboard. Defaults to true. */
  copyable?: boolean;
  /** Custom string to copy when clicking the identifier. Defaults to `identifier`. */
  copyValue?: string;
  /** Called after the identifier is successfully copied. */
  onCopy?: (value: string) => void;
  /** Accessible label for the copy button. */
  copyAriaLabel?: string;
  /** Optional brief description rendered beneath the title row. */
  description?: React.ReactNode;
  /** Optional right-aligned header action slot (e.g. "Get Code" button). */
  action?: React.ReactNode;
  /** Optional interactive controls strip rendered between header and stage. */
  controls?: React.ReactNode;
  /** Optional footer strip rendered beneath the preview stage. */
  footer?: React.ReactNode;
  /** Extra classes for the outer Card surface. */
  cardClassName?: string;
  /** Extra classes for the preview stage area. */
  stageClassName?: string;
  children: React.ReactNode;
}

export function ShowcaseCard({
  title,
  identifier,
  copyable = true,
  copyValue,
  onCopy,
  copyAriaLabel,
  description,
  action,
  controls,
  footer,
  className,
  cardClassName,
  stageClassName,
  children,
  ...props
}: ShowcaseCardProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const targetCopyValue = copyValue ?? identifier ?? "";

  const handleCopy = async () => {
    if (!targetCopyValue) return;
    const ok = await copyText(targetCopyValue);
    if (!ok) return;
    setCopied(true);
    onCopy?.(targetCopyValue);
    if (typeof window !== "undefined") {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1600);
    }
  };

  return (
    <section
      data-slot="showcase-card"
      className={cn("scroll-mt-20", className)}
      {...props}
    >
      <Card className={cn("overflow-hidden", cardClassName)}>
        {/* Header */}
        <div
          data-slot="showcase-card-header"
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink">
                {title}
              </h3>

              {identifier ? (
                copyable ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    data-slot="showcase-card-identifier"
                    onClick={() => void handleCopy()}
                    aria-label={copyAriaLabel ?? `复制 ${targetCopyValue}`}
                    title={`点击复制 ${targetCopyValue}`}
                    className="h-7 gap-1.5 px-2 font-mono text-xs font-medium text-muted hover:text-ink"
                  >
                    <span>{identifier}</span>
                    {copied ? (
                      <Check
                        className="size-3.5 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy
                        className="size-3 opacity-70"
                        aria-hidden="true"
                      />
                    )}
                  </Button>
                ) : (
                  <span
                    data-slot="showcase-card-identifier"
                    className="inline-flex h-7 items-center px-1.5 font-mono text-xs font-medium text-muted"
                  >
                    {identifier}
                  </span>
                )
              ) : null}
            </div>

            {description ? (
              <p className="text-xs leading-[var(--lm-leading-body)] text-ink-secondary">
                {description}
              </p>
            ) : null}
          </div>

          {action ? (
            <div className="flex shrink-0 items-center gap-2">{action}</div>
          ) : null}
        </div>

        {/* Interactive Controls Strip */}
        {controls ? (
          <div
            data-slot="showcase-card-controls"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-bg/60 px-5 py-2.5 text-xs"
          >
            {controls}
          </div>
        ) : null}

        {/* Live Preview Stage */}
        <div
          data-slot="showcase-card-stage"
          className={cn(
            "border-t border-line bg-bg-subtle/45 px-5 py-6",
            stageClassName,
          )}
        >
          {children}
        </div>

        {/* Optional Footer */}
        {footer ? (
          <div
            data-slot="showcase-card-footer"
            className="border-t border-line bg-surface px-5 py-3 text-xs text-muted"
          >
            {footer}
          </div>
        ) : null}
      </Card>
    </section>
  );
}

export interface ShowcaseControlGroupProps {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function ShowcaseControlGroup({
  label,
  children,
  className,
}: ShowcaseControlGroupProps) {
  return (
    <div
      data-slot="showcase-control-group"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <span className="text-xs font-medium text-ink-secondary">{label}</span>
      {children}
    </div>
  );
}
