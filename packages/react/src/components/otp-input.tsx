"use client";

import * as React from "react";
import { cn } from "../lib/utils";

export interface OtpInputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  name?: string;
  length?: number;
  disabled?: boolean;
  pattern?: RegExp;
  uppercase?: boolean;
  status?: "default" | "valid" | "invalid";
  autoFocus?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  ariaLabel?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
  slotClassName?: string;
}

function filterByPattern(
  raw: string,
  pattern: RegExp,
  uppercase: boolean,
): string {
  const safeFlags = pattern.flags.replace(/g/g, "");
  const charRegex = new RegExp(pattern.source, safeFlags);
  return Array.from(raw)
    .map((ch) => (uppercase ? ch.toUpperCase() : ch))
    .filter((ch) => charRegex.test(ch))
    .join("");
}

export function OtpInput({
  value,
  defaultValue = "",
  onChange,
  onComplete,
  name,
  length = 6,
  disabled = false,
  pattern = /\d/,
  uppercase = false,
  status = "default",
  autoFocus = false,
  inputMode = "numeric",
  ariaLabel = "一次性验证码",
  onFocus,
  onBlur,
  className,
  slotClassName,
}: OtpInputProps) {
  const safeLength = Math.max(1, length);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(() =>
    filterByPattern(defaultValue, pattern, uppercase).slice(0, safeLength),
  );
  const resolvedValue = isControlled ? value : internalValue;

  const groupRef = React.useRef<HTMLDivElement>(null);
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null);

  const slots = React.useMemo(
    () => Array.from({ length: safeLength }, (_, i) => resolvedValue[i] ?? ""),
    [resolvedValue, safeLength],
  );

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(safeLength - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const commitSlots = (nextSlots: string[], nextFocusIndex?: number) => {
    const nextValue = nextSlots.join("").slice(0, safeLength);
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue);
    if (nextValue.length === safeLength) {
      onComplete?.(nextValue);
    }
    if (nextFocusIndex !== undefined) {
      focusSlot(nextFocusIndex);
    }
  };

  const handleChange = (index: number, raw: string) => {
    const filtered = filterByPattern(raw, pattern, uppercase);
    if (!filtered) return;

    const nextSlots = [...slots];
    const chars = Array.from(filtered);
    const writeIndex = Math.min(index, resolvedValue.length);

    if (chars.length === 1) {
      nextSlots[writeIndex] = chars[0]!;
      const nextFocus = writeIndex < safeLength - 1 ? writeIndex + 1 : writeIndex;
      commitSlots(nextSlots, nextFocus);
      return;
    }

    // Handle multi-character autofill or rapid input starting at writeIndex
    let cursor = writeIndex;
    for (const ch of chars) {
      if (cursor >= safeLength) break;
      nextSlots[cursor] = ch;
      cursor += 1;
    }
    commitSlots(nextSlots, Math.min(cursor, safeLength - 1));
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusSlot(index - 1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusSlot(index + 1);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      focusSlot(0);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      focusSlot(safeLength - 1);
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      const nextSlots = [...slots];
      if (nextSlots[index]) {
        nextSlots[index] = "";
        commitSlots(nextSlots, index);
      } else if (index > 0) {
        nextSlots[index - 1] = "";
        commitSlots(nextSlots, index - 1);
      }
      return;
    }
    if (event.key === "Delete") {
      event.preventDefault();
      if (slots[index]) {
        const nextSlots = [...slots];
        nextSlots[index] = "";
        commitSlots(nextSlots, index);
      }
    }
  };

  const handlePaste = (
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    const pasted = filterByPattern(
      event.clipboardData.getData("text"),
      pattern,
      uppercase,
    );
    if (!pasted) return;

    const nextSlots = [...slots];
    const startIndex = index === 0 || !slots[index] ? 0 : index;
    let cursor = startIndex;
    for (const ch of Array.from(pasted)) {
      if (cursor >= safeLength) break;
      nextSlots[cursor] = ch;
      cursor += 1;
    }
    commitSlots(nextSlots, Math.min(cursor - 1, safeLength - 1));
  };

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={ariaLabel}
      data-slot="otp-input"
      data-status={status}
      className={cn("inline-flex flex-wrap items-center gap-1.5 sm:gap-2", className)}
    >
      {name ? (
        <input type="hidden" name={name} value={resolvedValue} />
      ) : null}
      {slots.map((char, index) => {
        const isFocused = !disabled && focusedIndex === index;
        return (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode={inputMode}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && index === 0}
            aria-label={`${ariaLabel} 第 ${index + 1} 位`}
            aria-invalid={status === "invalid" || undefined}
            value={char}
            disabled={disabled}
            onClick={() => {
              if (index > resolvedValue.length) {
                focusSlot(resolvedValue.length);
              }
            }}
            onFocus={(event) => {
              const enteredFromOutside = !groupRef.current?.contains(
                event.relatedTarget as Node | null,
              );
              setFocusedIndex(index);
              event.currentTarget.select();
              if (enteredFromOutside) {
                onFocus?.();
              }
            }}
            onBlur={(event) => {
              setFocusedIndex((prev) => (prev === index ? null : prev));
              if (
                !groupRef.current?.contains(event.relatedTarget as Node | null)
              ) {
                onBlur?.();
              }
            }}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            className={cn(
              "lm-tabular h-10 w-8 rounded-md border bg-surface text-center font-mono text-base font-semibold text-ink shadow-[var(--lm-shadow-sm)] transition-[border-color,box-shadow,background-color,opacity] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none select-none sm:h-11 sm:w-10 sm:text-lg",
              status === "invalid"
                ? isFocused
                  ? "border-danger ring-3 ring-danger/25"
                  : "border-danger"
                : status === "valid"
                  ? isFocused
                    ? "border-success ring-3 ring-success/25"
                    : "border-success"
                  : isFocused
                    ? "border-accent ring-3 ring-ring"
                    : "border-line-strong hover:border-ink-secondary/50",
              "disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:opacity-50",
              slotClassName,
            )}
          />
        );
      })}
    </div>
  );
}
