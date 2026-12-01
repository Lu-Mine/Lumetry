"use client";

import * as React from "react";
import { ChevronDown, List } from "lucide-react";
import { cn } from "../lib/utils";
import {
  DirectoryNav,
  type DirectoryNavItem,
} from "./directory-nav";

export interface TableOfContentsProps {
  /** Explicit directory items. When provided, skips DOM heading scanning. */
  items?: readonly DirectoryNavItem[];
  /** CSS selector of the article/content container to scan for headings. */
  containerSelector?: string;
  /** Ref to the article/content container to scan for headings. */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** CSS selector for headings inside the container (default `"h2[id], h3[id]"`). */
  headingSelector?: string;
  /** Optional scrollable container ref for scoped scroll-spy and smooth scrolling. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  /** Top offset in pixels used by scroll-spy (default 96). */
  scrollOffset?: number;
  /** Visual surface style: floating glass card or plain outline list (default `"floating"`). */
  variant?: "floating" | "plain";
  /** Stick to the viewport when scrolling (default true). */
  sticky?: boolean;
  /** Header title displayed in the floating card (default `"目录导航"`). */
  title?: string;
  /** Leading icon in the card header (defaults to Lucide `List`). */
  icon?: React.ReactNode;
  /** Allow collapsing the floating TOC body (default true). */
  collapsible?: boolean;
  /** Initial open state for uncontrolled mode (default true). */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Open state change callback. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled active heading id. */
  activeId?: string;
  /** Active heading change callback. */
  onActiveChange?: (id: string) => void;
  /** Item selection callback. */
  onSelect?: (item: DirectoryNavItem) => void;
  /** Additional class names on the outer wrapper. */
  className?: string;
}

interface RawHeading {
  id: string;
  text: string;
  level: number;
}

function getHeadingLevel(el: Element): number {
  const match = /^H([1-6])$/i.exec(el.tagName);
  return match ? Number(match[1]) : 2;
}

function buildHeadingTree(headings: readonly RawHeading[]): DirectoryNavItem[] {
  if (headings.length === 0) return [];

  const minLevel = Math.min(...headings.map((item) => item.level));
  const roots: DirectoryNavItem[] = [];
  const stack: Array<{ level: number; node: DirectoryNavItem & { children?: DirectoryNavItem[] } }> = [];

  for (const heading of headings) {
    const node: DirectoryNavItem & { children?: DirectoryNavItem[] } = {
      id: heading.id,
      label: heading.text,
    };

    if (heading.level <= minLevel || stack.length === 0) {
      roots.push(node);
      stack.length = 0;
      stack.push({ level: heading.level, node });
      continue;
    }

    while (stack.length > 0 && stack[stack.length - 1]!.level >= heading.level) {
      stack.pop();
    }

    const parent = stack[stack.length - 1];
    if (!parent) {
      roots.push(node);
    } else {
      if (!parent.node.children) {
        parent.node.children = [];
      }
      parent.node.children.push(node);
    }
    stack.push({ level: heading.level, node });
  }

  return roots;
}

export function TableOfContents({
  items: explicitItems,
  containerSelector,
  containerRef,
  headingSelector = "h2[id], h3[id]",
  scrollContainerRef,
  scrollOffset = 96,
  variant = "floating",
  sticky = true,
  title = "目录导航",
  icon,
  collapsible = true,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  activeId,
  onActiveChange,
  onSelect,
  className,
}: TableOfContentsProps) {
  const [scannedItems, setScannedItems] = React.useState<DirectoryNavItem[]>(
    [],
  );
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const toggleOpen = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  React.useEffect(() => {
    if (explicitItems !== undefined || typeof document === "undefined") {
      return;
    }

    const resolveContainer = (): Element | null => {
      if (containerRef?.current) return containerRef.current;
      if (containerSelector) return document.querySelector(containerSelector);
      return null;
    };

    const scanHeadings = () => {
      const container = resolveContainer();
      if (!container) {
        setScannedItems([]);
        return;
      }

      const nodes = container.querySelectorAll(headingSelector);
      const raw: RawHeading[] = [];
      nodes.forEach((node) => {
        const text = node.textContent?.trim() ?? "";
        if (!node.id || !text) return;
        raw.push({
          id: node.id,
          text,
          level: getHeadingLevel(node),
        });
      });

      setScannedItems(buildHeadingTree(raw));
    };

    scanHeadings();
    const timer = window.setTimeout(scanHeadings, 120);

    const container = resolveContainer();
    let observer: MutationObserver | null = null;
    if (container && typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(scanHeadings);
      observer.observe(container, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [containerRef, containerSelector, explicitItems, headingSelector]);

  const items = explicitItems ?? scannedItems;
  const resolvedScrollContainer = scrollContainerRef ?? undefined;

  if (items.length === 0) {
    return null;
  }

  const navTree = (
    <DirectoryNav
      items={items}
      activeId={activeId}
      onActiveChange={onActiveChange}
      onSelect={onSelect}
      scrollSpy
      scrollContainerRef={resolvedScrollContainer}
      scrollOffset={scrollOffset}
      collapsible={false}
      selectableGroups
      ariaLabel={title}
    />
  );

  if (variant === "plain") {
    return (
      <div
        data-slot="table-of-contents"
        data-variant="plain"
        className={cn(sticky && "sticky top-20", className)}
      >
        {navTree}
      </div>
    );
  }

  return (
    <aside
      data-slot="table-of-contents"
      data-variant="floating"
      data-open={isOpen ? "true" : "false"}
      className={cn(sticky && "sticky top-20", "select-none", className)}
    >
      <div className="rounded-lg border border-line bg-surface/90 p-4 shadow-[var(--lm-shadow-sm)] backdrop-blur-md">
        {collapsible ? (
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={toggleOpen}
            className="flex w-full cursor-pointer items-center gap-2 rounded-xs text-left text-sm font-semibold text-ink transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="inline-flex shrink-0 items-center text-ink-secondary [&_svg]:size-4"
            >
              {icon ?? <List />}
            </span>
            <span className="min-w-0 flex-1 truncate">{title}</span>
            <ChevronDown
              aria-hidden="true"
              data-slot="toc-chevron"
              className={cn(
                "size-4 shrink-0 text-muted transition-transform duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
                isOpen ? "rotate-0" : "-rotate-90",
              )}
            />
          </button>
        ) : (
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <span
              aria-hidden="true"
              className="inline-flex shrink-0 items-center text-ink-secondary [&_svg]:size-4"
            >
              {icon ?? <List />}
            </span>
            <span className="min-w-0 flex-1 truncate">{title}</span>
          </div>
        )}

        <div
          aria-hidden={!isOpen || undefined}
          data-reduced-motion="fade"
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
            isOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 pointer-events-none",
          )}
        >
          <div className="overflow-hidden">
            <div className="mt-3 border-t border-line pt-3">{navTree}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
