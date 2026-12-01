"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useIsomorphicLayoutEffect } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface PhoneCountryRule {
  iso: string;
  dialCode: string;
  name: string;
  pattern: RegExp;
  maskGroups: readonly number[];
  placeholder: string;
  hint: string;
}

export const DEFAULT_PHONE_COUNTRY_RULES: readonly PhoneCountryRule[] = [
  {
    iso: "CN",
    dialCode: "+86",
    name: "中国大陆",
    pattern: /^1[3-9]\d{9}$/,
    maskGroups: [3, 4, 4],
    placeholder: "138 0013 8000",
    hint: "11 位大陆手机号，以 13-19 开头",
  },
  {
    iso: "HK",
    dialCode: "+852",
    name: "中国香港",
    pattern: /^[4-9]\d{7}$/,
    maskGroups: [4, 4],
    placeholder: "9123 4567",
    hint: "8 位香港手机号",
  },
  {
    iso: "MO",
    dialCode: "+853",
    name: "中国澳门",
    pattern: /^6\d{7}$/,
    maskGroups: [4, 4],
    placeholder: "6123 4567",
    hint: "8 位澳门手机号，以 6 开头",
  },
  {
    iso: "TW",
    dialCode: "+886",
    name: "中国台湾",
    pattern: /^9\d{8}$/,
    maskGroups: [3, 3, 3],
    placeholder: "912 345 678",
    hint: "9 位台湾手机号，以 9 开头（不含首位 0）",
  },
  {
    iso: "US",
    dialCode: "+1",
    name: "美国 / 加拿大",
    pattern: /^[2-9]\d{9}$/,
    maskGroups: [3, 3, 4],
    placeholder: "415 555 2671",
    hint: "10 位北美号码",
  },
  {
    iso: "GB",
    dialCode: "+44",
    name: "英国",
    pattern: /^7\d{9}$/,
    maskGroups: [4, 6],
    placeholder: "7700 900077",
    hint: "10 位英国手机号，以 7 开头（不含首位 0）",
  },
  {
    iso: "JP",
    dialCode: "+81",
    name: "日本",
    pattern: /^[789]0\d{8}$/,
    maskGroups: [2, 4, 4],
    placeholder: "90 1234 5678",
    hint: "10 位日本手机号，以 70/80/90 开头（不含首位 0）",
  },
  {
    iso: "KR",
    dialCode: "+82",
    name: "韩国",
    pattern: /^1[016789]\d{7,8}$/,
    maskGroups: [2, 4, 4],
    placeholder: "10 1234 5678",
    hint: "9-10 位韩国手机号（不含首位 0）",
  },
  {
    iso: "SG",
    dialCode: "+65",
    name: "新加坡",
    pattern: /^[89]\d{7}$/,
    maskGroups: [4, 4],
    placeholder: "8123 4567",
    hint: "8 位新加坡手机号，以 8 或 9 开头",
  },
  {
    iso: "MY",
    dialCode: "+60",
    name: "马来西亚",
    pattern: /^1\d{8,9}$/,
    maskGroups: [2, 4, 4],
    placeholder: "12 345 6789",
    hint: "9-10 位马来西亚手机号（不含首位 0）",
  },
  {
    iso: "AU",
    dialCode: "+61",
    name: "澳大利亚",
    pattern: /^4\d{8}$/,
    maskGroups: [3, 3, 3],
    placeholder: "412 345 678",
    hint: "9 位澳大利亚手机号，以 4 开头（不含首位 0）",
  },
  {
    iso: "DE",
    dialCode: "+49",
    name: "德国",
    pattern: /^1[5-7]\d{8,9}$/,
    maskGroups: [3, 4, 4],
    placeholder: "151 2345 6789",
    hint: "10-11 位德国手机号（不含首位 0）",
  },
  {
    iso: "FR",
    dialCode: "+33",
    name: "法国",
    pattern: /^[67]\d{8}$/,
    maskGroups: [1, 2, 2, 2, 2],
    placeholder: "6 12 34 56 78",
    hint: "9 位法国手机号，以 6 或 7 开头（不含首位 0）",
  },
];

function sortByLongestDial(
  rules: readonly PhoneCountryRule[],
): PhoneCountryRule[] {
  return [...rules].sort((a, b) => b.dialCode.length - a.dialCode.length);
}

export function matchPhoneCountryByDigits(
  rawDigits: string,
  rules: readonly PhoneCountryRule[] = DEFAULT_PHONE_COUNTRY_RULES,
): PhoneCountryRule | null {
  const digits = rawDigits.replace(/\D/g, "");
  if (!digits) return null;
  for (const rule of sortByLongestDial(rules)) {
    if (digits.startsWith(rule.dialCode.slice(1))) {
      return rule;
    }
  }
  return null;
}

export interface PhoneMaskResult {
  rule: PhoneCountryRule | null;
  digits: string;
  dialDigits: string;
  localDigits: string;
  formatted: string;
  remainingMask: string;
  maxDigits: number;
}

function applyMaskGroups(
  str: string,
  groups: readonly number[],
): { formatted: string; remainingMask: string } {
  const formattedParts: string[] = [];
  const maskParts: string[] = [];
  let cursor = 0;

  for (const groupLen of groups) {
    const taken = str.slice(cursor, cursor + groupLen);
    cursor += taken.length;

    if (taken.length > 0) {
      formattedParts.push(taken);
    }

    const remainingInGroup = groupLen - taken.length;
    if (remainingInGroup > 0) {
      const placeholders = "-".repeat(remainingInGroup);
      if (taken.length === 0 && formattedParts.length > 0 && maskParts.length === 0) {
        maskParts.push(` ${placeholders}`);
      } else {
        maskParts.push(placeholders);
      }
    }
  }

  return {
    formatted: formattedParts.join(" "),
    remainingMask: maskParts.join(" "),
  };
}

export function formatPhoneMask(
  rawDigits: string,
  rules: readonly PhoneCountryRule[] = DEFAULT_PHONE_COUNTRY_RULES,
): PhoneMaskResult {
  const clean = rawDigits.replace(/\D/g, "");
  const sortedRules = sortByLongestDial(rules);
  const rule = matchPhoneCountryByDigits(clean, sortedRules);

  if (rule) {
    const dialDigits = rule.dialCode.slice(1);
    const maxLocal = rule.maskGroups.reduce((sum, len) => sum + len, 0);
    const maxDigits = dialDigits.length + maxLocal;
    const clamped = clean.slice(0, maxDigits);
    const localDigits = clamped.slice(dialDigits.length);
    const { formatted, remainingMask } = applyMaskGroups(clamped, [
      dialDigits.length,
      ...rule.maskGroups,
    ]);
    return {
      rule,
      digits: clamped,
      dialDigits,
      localDigits,
      formatted,
      remainingMask,
      maxDigits,
    };
  }

  const startsWithThreeDigitPrefix =
    clean.length >= 2 &&
    sortedRules.some(
      (candidate) =>
        candidate.dialCode.length - 1 === 3 &&
        candidate.dialCode.slice(1).startsWith(clean),
    );

  const genericGroups = startsWithThreeDigitPrefix
    ? ([3, 4, 4] as const)
    : ([2, 3, 4, 4] as const);
  const maxDigits = 15;
  const clamped = clean.slice(0, maxDigits);
  const genericCapacity = genericGroups.reduce((sum, len) => sum + len, 0);

  if (clamped.length > genericCapacity) {
    const base = applyMaskGroups(
      clamped.slice(0, genericCapacity),
      genericGroups,
    );
    return {
      rule: null,
      digits: clamped,
      dialDigits: "",
      localDigits: clamped,
      formatted: `${base.formatted} ${clamped.slice(genericCapacity)}`,
      remainingMask: "",
      maxDigits,
    };
  }

  const { formatted, remainingMask } = applyMaskGroups(clamped, genericGroups);
  return {
    rule: null,
    digits: clamped,
    dialDigits: "",
    localDigits: clamped,
    formatted,
    remainingMask,
    maxDigits,
  };
}

export function parsePhoneNumber(
  raw: string | null | undefined,
  rules: readonly PhoneCountryRule[] = DEFAULT_PHONE_COUNTRY_RULES,
): { dialCode: string; nationalNumber: string } {
  const compact = (raw ?? "").trim().replace(/[\s-]+/g, "");
  const fallbackDial = rules[0]?.dialCode ?? "+86";
  if (!compact) {
    return { dialCode: fallbackDial, nationalNumber: "" };
  }
  for (const rule of sortByLongestDial(rules)) {
    if (compact.startsWith(rule.dialCode)) {
      return {
        dialCode: rule.dialCode,
        nationalNumber: compact.slice(rule.dialCode.length),
      };
    }
  }
  return {
    dialCode: fallbackDial,
    nationalNumber: compact.replace(/^\+/, ""),
  };
}

export type PhoneValidationResult =
  | { valid: true; normalized: string; rule: PhoneCountryRule }
  | { valid: false; error: string };

export function validatePhoneNumber(
  raw: string,
  rules: readonly PhoneCountryRule[] = DEFAULT_PHONE_COUNTRY_RULES,
): PhoneValidationResult {
  const compact = raw.trim().replace(/[\s-]+/g, "");
  const withPlus = compact.startsWith("+")
    ? compact
    : compact
      ? `+${compact}`
      : "";

  if (!withPlus) {
    return { valid: false, error: "请选择国家或地区区号后再填写手机号" };
  }

  let matchedRule: PhoneCountryRule | undefined;
  for (const rule of sortByLongestDial(rules)) {
    if (withPlus.startsWith(rule.dialCode)) {
      matchedRule = rule;
      break;
    }
  }

  if (!matchedRule) {
    return { valid: false, error: "不支持的国家或地区区号" };
  }

  const local = withPlus.slice(matchedRule.dialCode.length);
  if (!/^\d+$/.test(local) || !matchedRule.pattern.test(local)) {
    return {
      valid: false,
      error: `${matchedRule.name}（${matchedRule.dialCode}）手机号格式不正确：需为 ${matchedRule.hint}`,
    };
  }

  return {
    valid: true,
    normalized: `${matchedRule.dialCode}${local}`,
    rule: matchedRule,
  };
}

function CountryFlag({ iso }: { iso: string }) {
  const cls = "h-3.5 w-5 shrink-0 rounded-[3px] border border-line-strong";

  switch (iso) {
    case "CN":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(222 41 16)" />
          <polygon
            points="5,2.2 5.6,4 7.5,4 6,5.1 6.5,6.9 5,5.8 3.5,6.9 4,5.1 2.5,4 4.4,4"
            fill="rgb(255 222 0)"
          />
          <circle cx="9.2" cy="2.6" r="0.65" fill="rgb(255 222 0)" />
          <circle cx="10.4" cy="4.1" r="0.65" fill="rgb(255 222 0)" />
          <circle cx="10.4" cy="6.1" r="0.65" fill="rgb(255 222 0)" />
          <circle cx="9.2" cy="7.5" r="0.65" fill="rgb(255 222 0)" />
        </svg>
      );
    case "HK":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(222 41 16)" />
          <g transform="translate(12 8)" fill="rgb(255 255 255)">
            <ellipse rx="1.2" ry="3.2" transform="rotate(0) translate(0 -2.6)" />
            <ellipse rx="1.2" ry="3.2" transform="rotate(72) translate(0 -2.6)" />
            <ellipse rx="1.2" ry="3.2" transform="rotate(144) translate(0 -2.6)" />
            <ellipse rx="1.2" ry="3.2" transform="rotate(216) translate(0 -2.6)" />
            <ellipse rx="1.2" ry="3.2" transform="rotate(288) translate(0 -2.6)" />
          </g>
        </svg>
      );
    case "MO":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(0 120 94)" />
          <circle cx="12" cy="3.1" r="0.7" fill="rgb(255 222 0)" />
          <circle cx="9.4" cy="4.2" r="0.55" fill="rgb(255 222 0)" />
          <circle cx="14.6" cy="4.2" r="0.55" fill="rgb(255 222 0)" />
          <ellipse cx="12" cy="9" rx="3.2" ry="2.6" fill="rgb(255 255 255)" />
          <rect
            x="8.5"
            y="11.5"
            width="7"
            height="1.2"
            rx="0.6"
            fill="rgb(255 255 255)"
          />
        </svg>
      );
    case "TW":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(254 0 0)" />
          <rect width="12" height="8" fill="rgb(0 0 149)" />
          <circle cx="6" cy="4" r="2.1" fill="rgb(255 255 255)" />
        </svg>
      );
    case "US":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(255 255 255)" />
          <rect y="0" width="24" height="2.2" fill="rgb(178 34 52)" />
          <rect y="4.6" width="24" height="2.2" fill="rgb(178 34 52)" />
          <rect y="9.2" width="24" height="2.2" fill="rgb(178 34 52)" />
          <rect y="13.8" width="24" height="2.2" fill="rgb(178 34 52)" />
          <rect width="11" height="9" fill="rgb(60 59 110)" />
          <circle cx="3" cy="2.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="5.8" cy="2.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="8.6" cy="2.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="4.4" cy="4.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="7.2" cy="4.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="3" cy="6.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="5.8" cy="6.6" r="0.65" fill="rgb(255 255 255)" />
          <circle cx="8.6" cy="6.6" r="0.65" fill="rgb(255 255 255)" />
        </svg>
      );
    case "GB":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(1 33 105)" />
          <path d="M0 0L24 16M24 0L0 16" stroke="rgb(255 255 255)" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="rgb(200 16 46)" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="rgb(255 255 255)" strokeWidth="4.6" />
          <path d="M12 0V16M0 8H24" stroke="rgb(200 16 46)" strokeWidth="2.6" />
        </svg>
      );
    case "JP":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(255 255 255)" />
          <circle cx="12" cy="8" r="4.2" fill="rgb(188 0 45)" />
        </svg>
      );
    case "KR":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(255 255 255)" />
          <path d="M8.5 8a3.5 3.5 0 0 1 7 0z" fill="rgb(205 46 58)" />
          <path d="M8.5 8a3.5 3.5 0 0 0 7 0z" fill="rgb(0 71 160)" />
          <path
            d="M4 3.5l2.2-1.5M4.6 4.4l2.2-1.5M17.8 2l2.2 1.5M17.2 2.9l2.2 1.5M4 12.5l2.2 1.5M4.6 11.6l2.2 1.5M17.8 14l2.2-1.5M17.2 13.1l2.2-1.5"
            stroke="rgb(17 17 17)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      );
    case "SG":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="8" fill="rgb(239 51 64)" />
          <rect y="8" width="24" height="8" fill="rgb(255 255 255)" />
          <circle cx="6.2" cy="4.1" r="2.2" fill="rgb(255 255 255)" />
          <circle cx="7.1" cy="4.1" r="1.9" fill="rgb(239 51 64)" />
          <circle cx="8.6" cy="3.1" r="0.55" fill="rgb(255 255 255)" />
          <circle cx="9.6" cy="4.1" r="0.55" fill="rgb(255 255 255)" />
          <circle cx="8.8" cy="5.2" r="0.55" fill="rgb(255 255 255)" />
          <circle cx="7.4" cy="5.1" r="0.55" fill="rgb(255 255 255)" />
          <circle cx="7.4" cy="3.1" r="0.55" fill="rgb(255 255 255)" />
        </svg>
      );
    case "MY":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(255 255 255)" />
          <rect y="0" width="24" height="2.2" fill="rgb(204 0 1)" />
          <rect y="4.6" width="24" height="2.2" fill="rgb(204 0 1)" />
          <rect y="9.2" width="24" height="2.2" fill="rgb(204 0 1)" />
          <rect y="13.8" width="24" height="2.2" fill="rgb(204 0 1)" />
          <rect width="12" height="9" fill="rgb(1 0 102)" />
          <circle cx="5.2" cy="4.5" r="2.4" fill="rgb(255 204 0)" />
          <circle cx="6" cy="4.5" r="1.9" fill="rgb(1 0 102)" />
          <circle cx="8.1" cy="4.5" r="1.15" fill="rgb(255 204 0)" />
        </svg>
      );
    case "AU":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="16" fill="rgb(0 0 139)" />
          <path d="M0 0L11 8M11 0L0 8" stroke="rgb(255 255 255)" strokeWidth="1.6" />
          <path d="M5.5 0V8M0 4H11" stroke="rgb(255 255 255)" strokeWidth="2.4" />
          <path d="M5.5 0V8M0 4H11" stroke="rgb(255 0 0)" strokeWidth="1.3" />
          <circle cx="5.5" cy="12.2" r="1.35" fill="rgb(255 255 255)" />
          <circle cx="17.5" cy="4.2" r="0.85" fill="rgb(255 255 255)" />
          <circle cx="20.4" cy="7" r="0.85" fill="rgb(255 255 255)" />
          <circle cx="17.5" cy="12.2" r="0.95" fill="rgb(255 255 255)" />
          <circle cx="14.8" cy="7.6" r="0.8" fill="rgb(255 255 255)" />
        </svg>
      );
    case "DE":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="24" height="5.34" y="0" fill="rgb(17 17 17)" />
          <rect width="24" height="5.34" y="5.33" fill="rgb(221 0 0)" />
          <rect width="24" height="5.34" y="10.66" fill="rgb(255 206 0)" />
        </svg>
      );
    case "FR":
      return (
        <svg viewBox="0 0 24 16" aria-hidden="true" className={cls}>
          <rect width="8" height="16" x="0" fill="rgb(0 85 164)" />
          <rect width="8" height="16" x="8" fill="rgb(255 255 255)" />
          <rect width="8" height="16" x="16" fill="rgb(239 65 53)" />
        </svg>
      );
    default:
      return <Globe className="size-4 shrink-0 text-muted" aria-hidden="true" />;
  }
}

function countDigitsBefore(str: string, pos: number): number {
  let count = 0;
  for (let i = 0; i < Math.min(pos, str.length); i += 1) {
    if (str[i]! >= "0" && str[i]! <= "9") {
      count += 1;
    }
  }
  return count;
}

function digitIndexToFormattedOffset(
  formatted: string,
  digitIndex: number,
): number {
  if (digitIndex <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (formatted[i]! >= "0" && formatted[i]! <= "9") {
      seen += 1;
      if (seen === digitIndex) {
        return i + 1;
      }
    }
  }
  return formatted.length;
}

export interface PhoneInputProps {
  ref?: React.Ref<HTMLInputElement>;
  value?: string;
  defaultValue?: string;
  onChange?: (digits: string, meta: PhoneMaskResult) => void;
  rules?: readonly PhoneCountryRule[];
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  id?: string;
  name?: string;
  ariaLabel?: string;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
  pickerAriaLabel?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
}

export function PhoneInput({
  ref,
  value,
  defaultValue = "",
  onChange,
  rules = DEFAULT_PHONE_COUNTRY_RULES,
  invalid = false,
  disabled = false,
  readOnly = false,
  required,
  autoFocus,
  id,
  name,
  ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-labelledby": ariaLabelledBy,
  pickerAriaLabel = "选择国家或地区区号",
  onFocus,
  onBlur,
  className,
}: PhoneInputProps) {
  const isControlled = value !== undefined;
  const [internalDigits, setInternalDigits] = React.useState(() =>
    formatPhoneMask(defaultValue, rules).digits,
  );
  const [menuOpen, setMenuOpen] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const selectingRuleRef = React.useRef(false);
  const focusedInsideRef = React.useRef(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const pendingCaretDigitRef = React.useRef<number | null>(null);

  const setInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && "current" in ref) {
        (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
      }
    },
    [ref],
  );

  const notifyFocusIn = () => {
    if (!focusedInsideRef.current) {
      focusedInsideRef.current = true;
      onFocus?.();
    }
  };

  const notifyFocusOut = () => {
    if (focusedInsideRef.current) {
      focusedInsideRef.current = false;
      onBlur?.();
    }
  };

  const activeDigits = isControlled
    ? formatPhoneMask(value, rules).digits
    : internalDigits;
  const mask = React.useMemo(
    () => formatPhoneMask(activeDigits, rules),
    [activeDigits, rules],
  );
  const pickerDisabled = disabled || readOnly;
  const effectiveOpen = !pickerDisabled && menuOpen;

  useIsomorphicLayoutEffect(() => {
    const targetDigit = pendingCaretDigitRef.current;
    if (targetDigit === null) return;
    pendingCaretDigitRef.current = null;

    const input = inputRef.current;
    if (!input || document.activeElement !== input) return;

    const offset = digitIndexToFormattedOffset(mask.formatted, targetDigit);
    input.setSelectionRange(offset, offset);
  }, [mask.formatted]);

  const commitDigits = (raw: string) => {
    const nextMask = formatPhoneMask(raw, rules);
    if (!isControlled) {
      setInternalDigits(nextMask.digits);
    }
    onChange?.(nextMask.digits, nextMask);
    return nextMask;
  };

  const handleSelectRule = (rule: PhoneCountryRule) => {
    if (pickerDisabled) return;
    const newDial = rule.dialCode.slice(1);
    const newMaxLocal = rule.maskGroups.reduce((sum, len) => sum + len, 0);

    const nextDigits =
      mask.rule !== null && mask.localDigits.length > 0
        ? `${newDial}${mask.localDigits.slice(0, newMaxLocal)}`
        : newDial;

    const nextMask = formatPhoneMask(nextDigits, rules);
    const caretDigit = nextMask.digits.length;
    pendingCaretDigitRef.current = caretDigit;
    selectingRuleRef.current = true;
    setMenuOpen(false);
    commitDigits(nextMask.digits);

    window.requestAnimationFrame(() => {
      selectingRuleRef.current = false;
      const input = inputRef.current;
      if (!input) return;
      input.focus();
      const offset = digitIndexToFormattedOffset(nextMask.formatted, caretDigit);
      input.setSelectionRange(offset, offset);
    });
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return;
    const rawVal = event.target.value;
    const selStart = event.target.selectionStart ?? rawVal.length;
    const digitsBefore = countDigitsBefore(rawVal, selStart);
    const nextMask = formatPhoneMask(rawVal, rules);

    pendingCaretDigitRef.current = Math.min(digitsBefore, nextMask.digits.length);
    commitDigits(nextMask.digits);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    const input = event.currentTarget;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    if (start !== end) return;

    if (
      event.key === "Backspace" &&
      start > 0 &&
      mask.formatted[start - 1] === " "
    ) {
      event.preventDefault();
      const digitIdx = countDigitsBefore(mask.formatted, start);
      if (digitIdx <= 0) return;
      const nextRaw = `${mask.digits.slice(0, digitIdx - 1)}${mask.digits.slice(digitIdx)}`;
      pendingCaretDigitRef.current = digitIdx - 1;
      commitDigits(nextRaw);
      return;
    }

    if (
      event.key === "Delete" &&
      start < mask.formatted.length &&
      mask.formatted[start] === " "
    ) {
      event.preventDefault();
      const digitIdx = countDigitsBefore(mask.formatted, start);
      if (digitIdx >= mask.digits.length) return;
      const nextRaw = `${mask.digits.slice(0, digitIdx)}${mask.digits.slice(digitIdx + 1)}`;
      pendingCaretDigitRef.current = digitIdx;
      commitDigits(nextRaw);
    }
  };

  const handleListboxKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (rules.length === 0) return;
    const activeIndex = optionRefs.current.findIndex(
      (node) => node === document.activeElement,
    );

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % rules.length;
      optionRefs.current[nextIndex]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex =
        activeIndex <= 0 ? rules.length - 1 : activeIndex - 1;
      optionRefs.current[prevIndex]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      optionRefs.current[rules.length - 1]?.focus();
    }
  };

  const resolvedAriaLabel =
    ariaLabel ?? (ariaLabelledBy ? undefined : "国际区号与手机号");

  return (
    <div
      ref={containerRef}
      data-slot="phone-input"
      className={cn("relative w-full", className)}
    >
      {name ? (
        <input
          type="hidden"
          name={name}
          value={mask.digits ? `+${mask.digits}` : ""}
        />
      ) : null}

      <div
        className={cn(
          "flex h-9 items-stretch rounded-md border border-line-strong bg-surface shadow-[var(--lm-shadow-sm)] transition-[border-color,box-shadow,background-color] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)]",
          "focus-within:border-accent focus-within:ring-3 focus-within:ring-ring",
          invalid && "border-danger ring-3 ring-danger/25",
          disabled && "cursor-not-allowed bg-bg-subtle opacity-50",
        )}
      >
        <PopoverPrimitive.Root
          open={effectiveOpen}
          onOpenChange={(nextOpen) => {
            if (pickerDisabled) return;
            setMenuOpen(nextOpen);
            if (!nextOpen && !selectingRuleRef.current) {
              window.requestAnimationFrame(() => {
                if (!containerRef.current?.contains(document.activeElement)) {
                  notifyFocusOut();
                }
              });
            }
          }}
        >
          <PopoverPrimitive.Trigger
            type="button"
            disabled={pickerDisabled}
            aria-label={pickerAriaLabel}
            onFocus={notifyFocusIn}
            onBlur={(event) => {
              if (menuOpen) return;
              const next = event.relatedTarget as Node | null;
              if (next && containerRef.current?.contains(next)) return;
              notifyFocusOut();
            }}
            title={
              mask.rule
                ? `${mask.rule.name} (${mask.rule.dialCode})`
                : pickerAriaLabel
            }
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-l-[calc(var(--lm-radius-md)-1px)] border-r border-line px-3 text-ink transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none hover:bg-surface-hover focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed"
          >
            {mask.rule ? (
              <CountryFlag iso={mask.rule.iso} />
            ) : (
              <Globe className="size-4 shrink-0 text-muted" aria-hidden="true" />
            )}
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-3.5 text-muted transition-transform duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)]",
                effectiveOpen && "rotate-180",
              )}
            />
          </PopoverPrimitive.Trigger>

          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner
              side="bottom"
              align="start"
              sideOffset={6}
              className="isolate z-[var(--lm-z-popover)] outline-none"
            >
              <PopoverPrimitive.Popup
                finalFocus={false}
                data-slot="phone-input-picker"
                className="max-h-72 w-64 origin-[var(--transform-origin)] overflow-x-hidden overflow-y-auto rounded-lg border border-line bg-popover p-1.5 text-ink shadow-[var(--lm-shadow-md)] outline-none transition-[opacity,scale,translate] duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=bottom]:data-[ending-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1 data-[side=top]:data-[ending-style]:translate-y-1"
              >
                <div
                  role="listbox"
                  aria-label={pickerAriaLabel}
                  onKeyDown={handleListboxKeyDown}
                  className="space-y-0.5"
                >
                  {rules.map((rule, index) => {
                    const active = mask.rule?.iso === rule.iso;
                    return (
                      <button
                        key={rule.iso}
                        ref={(el) => {
                          optionRefs.current[index] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => handleSelectRule(rule)}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-xs transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-snappy)] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-accent-soft font-medium text-ink"
                            : "text-ink-secondary hover:bg-surface-hover hover:text-ink",
                        )}
                      >
                        <CountryFlag iso={rule.iso} />
                        <span className="min-w-0 flex-1 truncate">
                          {rule.name}
                        </span>
                        <span className="lm-tabular shrink-0 font-mono text-[11px] text-muted">
                          {rule.dialCode}
                        </span>
                        {active ? (
                          <Check
                            className="size-3.5 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>

        <div
          onMouseDown={(event) => {
            if (disabled) return;
            if (event.target !== inputRef.current) {
              event.preventDefault();
              const input = inputRef.current;
              if (input) {
                input.focus();
                const end = mask.formatted.length;
                input.setSelectionRange(end, end);
              }
            }
          }}
          className="flex min-w-0 flex-1 cursor-text items-center"
        >
          <span
            aria-hidden="true"
            className="lm-tabular select-none pr-1 pl-3 font-mono text-sm leading-none font-semibold text-ink-secondary"
          >
            +
          </span>

          <div className="relative flex min-w-0 flex-1 items-center pr-3">
            <div
              aria-hidden="true"
              className="lm-tabular pointer-events-none absolute inset-y-0 right-3 left-0 flex items-center overflow-hidden font-mono text-sm leading-none tracking-[0.06em] whitespace-pre select-none"
            >
              <span className="text-transparent">{mask.formatted}</span>
              <span className="text-muted/65">{mask.remainingMask}</span>
            </div>

            <input
              ref={setInputRef}
              id={id}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              spellCheck={false}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              autoFocus={autoFocus}
              aria-invalid={invalid || undefined}
              aria-describedby={ariaDescribedBy}
              aria-labelledby={ariaLabelledBy}
              value={mask.formatted}
              onFocus={notifyFocusIn}
              onBlur={(event) => {
                if (menuOpen) return;
                const next = event.relatedTarget as Node | null;
                if (next && containerRef.current?.contains(next)) return;
                notifyFocusOut();
              }}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              aria-label={resolvedAriaLabel}
              className="lm-tabular relative z-[1] w-full bg-transparent py-1.5 font-mono text-sm leading-none tracking-[0.06em] text-ink caret-accent outline-none disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
