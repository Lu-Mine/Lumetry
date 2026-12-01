"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { AlertTriangle, Check, X } from "lucide-react";
import { cn } from "../lib/utils";

function Field({ className, ...props }: FieldPrimitive.Root.Props) {
  return (
    <FieldPrimitive.Root
      data-slot="field"
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    />
  );
}

export interface FieldLabelProps extends FieldPrimitive.Label.Props {
  required?: boolean;
}

function FieldLabel({
  className,
  required = false,
  children,
  ...props
}: FieldLabelProps) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(
        "inline-flex items-center gap-1 text-sm font-medium text-ink select-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      {required ? (
        <span aria-hidden="true" className="text-danger">
          *
        </span>
      ) : null}
    </FieldPrimitive.Label>
  );
}

function FieldDescription({
  className,
  ...props
}: FieldPrimitive.Description.Props) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn(
        "text-xs leading-[var(--lm-leading-body)] text-muted",
        className,
      )}
      {...props}
    />
  );
}

function FieldControl({ className, ...props }: FieldPrimitive.Control.Props) {
  return (
    <FieldPrimitive.Control
      data-slot="field-control"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 text-sm text-ink shadow-[var(--lm-shadow-sm)] transition-[border-color,box-shadow,background-color] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none placeholder:text-muted focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldError({ className, ...props }: FieldPrimitive.Error.Props) {
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      className={cn(
        "text-xs leading-[var(--lm-leading-body)] font-medium text-danger",
        className,
      )}
      {...props}
    />
  );
}

export type InlineMessageTone = "error" | "success" | "warning" | "muted";

export interface InlineMessageProps {
  message?: string | null;
  tone?: InlineMessageTone;
  centered?: boolean;
  className?: string;
}

const MESSAGE_TONE_CLASS: Record<InlineMessageTone, string> = {
  error: "text-danger",
  success: "text-success",
  warning: "text-warning",
  muted: "text-muted",
};

function InlineMessage({
  message,
  tone = "error",
  centered = false,
  className,
}: InlineMessageProps) {
  const open = Boolean(message);
  const [renderedMessage, setRenderedMessage] = React.useState(message ?? "");
  const [renderedTone, setRenderedTone] = React.useState<InlineMessageTone>(tone);

  if (message && message !== renderedMessage) {
    setRenderedMessage(message);
  }
  if (message && tone !== renderedTone) {
    setRenderedTone(tone);
  }

  return (
    <div
      data-slot="inline-message-collapse"
      data-open={open ? "true" : "false"}
      aria-hidden={!open || undefined}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-in-out)]",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
    >
      <div className="min-h-0 overflow-hidden">
        {renderedMessage ? (
          <p
            role={open ? (renderedTone === "error" ? "alert" : "status") : undefined}
            data-slot="inline-message"
            data-tone={renderedTone}
            className={cn(
              "mt-1 flex items-center gap-1.5 text-xs leading-[var(--lm-leading-body)] font-medium",
              centered && "justify-center text-center",
              MESSAGE_TONE_CLASS[renderedTone],
              className,
            )}
          >
            {renderedTone === "success" ? (
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
            ) : renderedTone === "warning" ? (
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            ) : renderedTone === "muted" ? (
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 shrink-0 rounded-pill bg-current",
                  open && "animate-pulse",
                )}
              />
            ) : (
              <X className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{renderedMessage}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

export type ValidationMode = "blur" | "live";

export interface UseDeferredValidationOptions {
  value: string;
  valid: boolean;
  mode?: ValidationMode;
  debounceMs?: number;
  submitCount?: number;
  allowEmptyUntilSubmit?: boolean;
}

export interface DeferredValidationState {
  showError: boolean;
  showSuccess: boolean;
  isTyping: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onValueChange: () => void;
  validateNow: () => void;
  reset: () => void;
}

function useDeferredValidation({
  value,
  valid,
  mode = "blur",
  debounceMs = 650,
  submitCount = 0,
  allowEmptyUntilSubmit = true,
}: UseDeferredValidationOptions): DeferredValidationState {
  const [dirty, setDirty] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [isTyping, setIsTyping] = React.useState(false);
  const [liveSettled, setLiveSettled] = React.useState(false);
  const [submittedActive, setSubmittedActive] = React.useState(submitCount > 0);
  const [prevSubmitCount, setPrevSubmitCount] = React.useState(submitCount);

  if (submitCount !== prevSubmitCount) {
    setPrevSubmitCount(submitCount);
    if (submitCount > prevSubmitCount) {
      setSubmittedActive(true);
      setTouched(true);
      setIsTyping(false);
      setLiveSettled(true);
    } else if (submitCount === 0) {
      setSubmittedActive(false);
    }
  }

  React.useEffect(() => {
    if (mode !== "live" || !isTyping) return;
    const timer = setTimeout(() => {
      setIsTyping(false);
      setLiveSettled(true);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [mode, value, isTyping, debounceMs]);

  const onFocus = React.useCallback(() => {}, []);

  const onValueChange = React.useCallback(() => {
    setDirty(true);
    setIsTyping(true);
    setLiveSettled(false);
  }, []);

  const onBlur = React.useCallback(() => {
    setIsTyping(false);
    if (dirty || Boolean(value) || submittedActive) {
      setTouched(true);
    }
  }, [dirty, value, submittedActive]);

  const validateNow = React.useCallback(() => {
    setIsTyping(false);
    setTouched(true);
    setSubmittedActive(true);
    setLiveSettled(true);
  }, []);

  const reset = React.useCallback(() => {
    setDirty(false);
    setTouched(false);
    setIsTyping(false);
    setLiveSettled(false);
    setSubmittedActive(false);
  }, []);

  const emptyBlocked = allowEmptyUntilSubmit && !value && !submittedActive;
  const evaluated =
    mode === "live"
      ? touched || liveSettled || submittedActive
      : touched || submittedActive;
  const showError = !valid && !emptyBlocked && !isTyping && evaluated;
  const showSuccess = valid && Boolean(value);

  return {
    showError,
    showSuccess,
    isTyping,
    onFocus,
    onBlur,
    onValueChange,
    validateNow,
    reset,
  };
}

export {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  InlineMessage,
  useDeferredValidation,
};
