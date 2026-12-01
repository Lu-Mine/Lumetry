"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { cn } from "../lib/utils";
import { Badge } from "./badge";
import { Button } from "./button";
import { Input, type InputProps } from "./input";

export interface SearchBoxItem {
  id: string;
  label: string;
  description?: string;
  meta?: string;
  icon?: React.ReactNode;
}

export interface SearchBoxProps<T extends SearchBoxItem = SearchBoxItem> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  results: readonly T[];
  onSelect?: (item: T) => void;
  suggestions?: readonly string[];
  onSuggestionSelect?: (suggestion: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  emptyMessage?: string | ((query: string) => string);
  size?: InputProps["size"];
  spotlight?: boolean;
  maxResults?: number;
  shortcutLabel?: string | false;
  enableGlobalShortcut?: boolean;
  showCount?: boolean;
  className?: string;
  dropdownClassName?: string;
  id?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function SearchBox<T extends SearchBoxItem = SearchBoxItem>({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  results,
  onSelect,
  suggestions,
  onSuggestionSelect,
  placeholder = "搜索...",
  ariaLabel = "搜索",
  emptyMessage,
  size = "sm",
  spotlight = true,
  maxResults = 6,
  shortcutLabel = "⌘K",
  enableGlobalShortcut = false,
  showCount = true,
  className,
  dropdownClassName,
  id,
  inputRef: externalInputRef,
}: SearchBoxProps<T>) {
  const isControlled = controlledValue !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const query = isControlled ? controlledValue : uncontrolledValue;

  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [dropdownRect, setDropdownRect] = React.useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const internalInputRef = React.useRef<HTMLInputElement>(null);
  const inputRef = externalInputRef ?? internalInputRef;

  const listboxId = React.useId();
  const trimmedQuery = query.trim();
  const visibleResults = React.useMemo(
    () => results.slice(0, Math.max(1, maxResults)),
    [maxResults, results],
  );
  const showDropdown = open && trimmedQuery.length > 0;

  const clampedActiveIndex =
    visibleResults.length > 0
      ? Math.min(activeIndex, visibleResults.length - 1)
      : -1;

  // Measure and keep anchored dropdown synced to container bottom edge
  React.useLayoutEffect(() => {
    if (!showDropdown) {
      setDropdownRect(null);
      return;
    }

    const updateRect = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setDropdownRect({
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
      });
    };

    updateRect();
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [showDropdown, trimmedQuery, results.length]);

  const updateQuery = React.useCallback(
    (next: string) => {
      if (!isControlled) {
        setUncontrolledValue(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  // Optional Cmd/Ctrl+K or "/" global shortcut
  React.useEffect(() => {
    if (!enableGlobalShortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
        return;
      }
      if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        !(document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableGlobalShortcut, inputRef]);

  // Close dropdown on outside pointer down
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const inContainer = containerRef.current?.contains(target) ?? false;
      const inDropdown = dropdownRef.current?.contains(target) ?? false;
      if (!inContainer && !inDropdown) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const handleSelectItem = (item: T) => {
    onSelect?.(item);
    setOpen(false);
  };

  const handleClear = () => {
    updateQuery("");
    setActiveIndex(0);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      if (visibleResults.length > 0) {
        event.preventDefault();
        setOpen(true);
        setActiveIndex((prev) => (prev + 1) % visibleResults.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      if (visibleResults.length > 0) {
        event.preventDefault();
        setOpen(true);
        setActiveIndex((prev) =>
          prev <= 0 ? visibleResults.length - 1 : prev - 1,
        );
      }
      return;
    }

    if (event.key === "Enter") {
      if (trimmedQuery && visibleResults.length > 0) {
        event.preventDefault();
        const target =
          visibleResults[clampedActiveIndex >= 0 ? clampedActiveIndex : 0];
        if (target) handleSelectItem(target);
      }
      return;
    }

    if (event.key === "Escape") {
      if (showDropdown) {
        event.preventDefault();
        setOpen(false);
      } else if (query) {
        event.preventDefault();
        updateQuery("");
      }
    }
  };

  const resolvedEmptyText =
    typeof emptyMessage === "function"
      ? emptyMessage(trimmedQuery)
      : (emptyMessage ?? `没找到「${trimmedQuery}」对应的结果`);

  return (
    <div
      id={id}
      ref={containerRef}
      data-slot="search-box"
      className={cn("relative flex w-full items-center", className)}
    >
      <Search
        className="pointer-events-none absolute left-3 z-[2] size-4 text-muted"
        aria-hidden="true"
      />

      <Input
        ref={inputRef}
        size={size}
        spotlight={spotlight}
        type="search"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={
          showDropdown && clampedActiveIndex >= 0
            ? `${listboxId}-option-${visibleResults[clampedActiveIndex]!.id}`
            : undefined
        }
        value={query}
        onFocus={() => {
          if (trimmedQuery) setOpen(true);
        }}
        onChange={(event) => {
          const next = event.target.value;
          updateQuery(next);
          setActiveIndex(0);
          setOpen(next.trim().length > 0);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn("pl-9", query ? "pr-16" : shortcutLabel ? "pr-12" : "pr-3")}
      />

      {query ? (
        <div className="absolute right-1.5 z-[2] flex items-center gap-1">
          {showCount ? (
            <Badge
              variant="secondary"
              className="lm-tabular h-5 px-1.5 font-mono text-[11px]"
            >
              {results.length}
            </Badge>
          ) : null}
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="清空搜索"
            onClick={handleClear}
            className="size-6"
          >
            <X className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      ) : shortcutLabel ? (
        <kbd className="pointer-events-none absolute right-2.5 z-[2] hidden rounded-xs border border-line bg-bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-muted sm:inline-block">
          {shortcutLabel}
        </kbd>
      ) : null}

      {showDropdown && dropdownRect && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={dropdownRef}
              id={listboxId}
              role="listbox"
              aria-label="匹配结果"
              data-slot="search-box-dropdown"
              style={{
                top: `${dropdownRect.top}px`,
                left: `${dropdownRect.left}px`,
                width: `${dropdownRect.width}px`,
              }}
              className={cn(
                "fixed z-[var(--lm-z-popover)] overflow-hidden rounded-lg border border-line bg-popover shadow-[var(--lm-shadow-lg)]",
                dropdownClassName,
              )}
            >
              {visibleResults.length > 0 ? (
                <div className="p-1.5">
                  <div className="flex items-center justify-between px-2 py-1 text-[11px] text-muted">
                    <span>匹配结果</span>
                    <span className="lm-tabular font-mono">
                      {results.length}
                    </span>
                  </div>
                  <div className="max-h-80 space-y-0.5 overflow-y-auto">
                    {visibleResults.map((item, index) => {
                      const isActive = index === clampedActiveIndex;
                      return (
                        <button
                          key={item.id}
                          id={`${listboxId}-option-${item.id}`}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onMouseDown={(event) => {
                            // Prevent input blur before selection fires
                            event.preventDefault();
                          }}
                          onClick={() => handleSelectItem(item)}
                          className={cn(
                            "flex w-full flex-col items-start gap-0.5 rounded-md px-2.5 py-2 text-left transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] outline-none",
                            isActive
                              ? "bg-accent-soft/60 text-ink"
                              : "hover:bg-surface-hover",
                          )}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-ink">
                              {item.icon ? (
                                <span
                                  aria-hidden="true"
                                  className="shrink-0 text-ink-secondary [&_svg]:size-3.5"
                                >
                                  {item.icon}
                                </span>
                              ) : null}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.meta ? (
                              <span className="shrink-0 font-mono text-[11px] text-muted">
                                {item.meta}
                              </span>
                            ) : null}
                          </div>
                          {item.description ? (
                            <span className="line-clamp-1 text-xs text-ink-secondary">
                              {item.description}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 p-3.5 text-center">
                  <p className="text-xs text-ink-secondary">
                    {resolvedEmptyText}
                  </p>
                  {suggestions && suggestions.length > 0 ? (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {suggestions.map((suggestion) => (
                        <Button
                          key={suggestion}
                          type="button"
                          size="xs"
                          variant="secondary"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            updateQuery(suggestion);
                            setActiveIndex(0);
                            setOpen(true);
                            onSuggestionSelect?.(suggestion);
                          }}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
