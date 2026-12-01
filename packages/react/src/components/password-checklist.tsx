"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "../lib/utils";

export interface PasswordRule {
  id: string;
  label: string;
  test: (password: string) => boolean;
}

const DIGIT_OR_SYMBOL_RE = /[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;

export const DEFAULT_PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: "length",
    label: "长度至少 8 位（不超过 128 位）",
    test: (pw) => pw.length >= 8 && pw.length <= 128,
  },
  {
    id: "letter",
    label: "包含英文字母",
    test: (pw) => /[A-Za-z]/.test(pw),
  },
  {
    id: "digit-or-symbol",
    label: "包含数字或特殊符号",
    test: (pw) => DIGIT_OR_SYMBOL_RE.test(pw),
  },
];

export interface PasswordChecklistProps
  extends Omit<React.ComponentProps<"ul">, "children"> {
  value?: string;
  rules?: readonly PasswordRule[];
  showError?: boolean;
}

export function PasswordChecklist({
  value = "",
  rules = DEFAULT_PASSWORD_RULES,
  showError = false,
  className,
  ...props
}: PasswordChecklistProps) {
  return (
    <ul
      data-slot="password-checklist"
      className={cn("space-y-1.5 pt-1 pl-0.5 select-none", className)}
      {...props}
    >
      {rules.map((rule) => {
        const passed = rule.test(value);
        const failed = Boolean(value) && showError && !passed;
        const status = passed ? "passed" : failed ? "failed" : "idle";
        const statusLabel =
          status === "passed" ? "已满足" : status === "failed" ? "未满足" : "待输入";

        return (
          <li
            key={rule.id}
            data-status={status}
            className={cn(
              "flex items-center gap-1.5 text-xs leading-[var(--lm-leading-body)] transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)]",
              passed && "font-medium text-success",
              failed && "font-medium text-danger",
              !passed && !failed && "text-muted",
            )}
          >
            {passed ? (
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
            ) : failed ? (
              <X className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="mx-1 size-1.5 shrink-0 rounded-pill bg-current opacity-50"
              />
            )}
            <span>{rule.label}</span>
            <span className="sr-only">：{statusLabel}</span>
          </li>
        );
      })}
    </ul>
  );
}
