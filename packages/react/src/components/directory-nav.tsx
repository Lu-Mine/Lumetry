"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { isReducedMotionActive } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface DirectoryNavItem {
  /** Target element id (without `#`) or unique item identifier. */
  id: string;
  /** Display label shown in the directory tree. */
  label: string;
  /** Optional leading icon for the category or item. */
  icon?: React.ReactNode;
  /** Optional anchor href (defaults to `#${targetId}` when navigating). */
  href?: string;
  /** Optional trailing count or badge node. */
  badge?: React.ReactNode;
  /** Nested child items indented beneath this node. */
  children?: readonly DirectoryNavItem[];
  /** Initial expanded state for parent groups (defaults to true). */
  defaultOpen?: boolean;
}

export interface UseScrollSpyOptions {
  /** Ordered target element IDs (full DOM ids) to observe. */
  targetIds: readonly string[];
  /** Enable or disable scroll-spy tracking (default true). */
  enabled?: boolean;
  /** Optional scrollable container ref; defaults to window viewport. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  /** Activation offset in CSS pixels from the top of the viewport or container (default 96). */
  offset?: number;
}

function collectIds(
  items: readonly DirectoryNavItem[],
  prefix: string,
  includeGroups: boolean,
  out: Array<{ itemId: string; domId: string }> = [],
): Array<{ itemId: string; domId: string }> {
  for (const item of items) {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    if (!hasChildren || includeGroups) {
      out.push({ itemId: item.id, domId: `${prefix}${item.id}` });
    }
    if (item.children && item.children.length > 0) {
      collectIds(item.children, prefix, includeGroups, out);
    }
  }
  return out;
}

function hasActiveDescendant(
  item: DirectoryNavItem,
  activeId: string | undefined,
): boolean {
  if (!activeId || !item.children) return false;
  for (const child of item.children) {
    if (child.id === activeId || hasActiveDescendant(child, activeId)) {
      return true;
    }
  }
  return false;
}

export function useScrollSpy({
  targetIds,
  enabled = true,
  scrollContainerRef,
  offset = 96,
}: UseScrollSpyOptions): string {
  const [activeDomId, setActiveDomId] = React.useState<string>("");
  const targetKey = targetIds.join("\u0000");

  React.useEffect(() => {
    if (!enabled || targetIds.length === 0 || typeof document === "undefined") {
      return;
    }

    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      const container = scrollContainerRef?.current ?? null;
      const rootTop = container ? container.getBoundingClientRect().top : 0;
      const threshold = rootTop + offset;

      const elements: Array<{ id: string; top: number }> = [];
      for (const id of targetIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        elements.push({ id, top: el.getBoundingClientRect().top });
      }

      if (elements.length === 0) return;

      // Check if scrolled to the bottom of the scroll root
      const atBottom = container
        ? container.scrollTop + container.clientHeight >=
          container.scrollHeight - 4
        : window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;

      if (atBottom && (container ? container.scrollTop > 0 : window.scrollY > 0)) {
        const last = elements[elements.length - 1]!;
        setActiveDomId((prev) => (prev === last.id ? prev : last.id));
        return;
      }

      let current = elements[0]!.id;
      for (const entry of elements) {
        if (entry.top <= threshold + 8) {
          current = entry.id;
        } else {
          break;
        }
      }

      setActiveDomId((prev) => (prev === current ? prev : current));
    };

    const scheduleCompute = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(computeActive);
      }
    };

    computeActive();

    const container = scrollContainerRef?.current ?? null;
    const scrollTarget: EventTarget = container ?? window;
    scrollTarget.addEventListener("scroll", scheduleCompute, { passive: true });
    window.addEventListener("resize", scheduleCompute, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      scrollTarget.removeEventListener("scroll", scheduleCompute);
      window.removeEventListener("resize", scheduleCompute);
    };
    // targetKey captures targetIds values cleanly without identity churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, offset, scrollContainerRef, targetKey]);

  return enabled ? activeDomId : "";
}

export interface DirectoryNavProps {
  /** Hierarchical directory items (categories and nested items). */
  items: readonly DirectoryNavItem[];
  /** Controlled active item id (overrides internal scroll-spy when provided). */
  activeId?: string;
  /** Called whenever the active item changes via click or scroll-spy. */
  onActiveChange?: (id: string) => void;
  /** Called when a user selects an item. */
  onSelect?: (item: DirectoryNavItem) => void;
  /** Optional prefix prepended to `item.id` when locating DOM elements (e.g. `"item-"`). */
  targetIdPrefix?: string;
  /** Enable automatic scroll-spy highlighting (default true). */
  scrollSpy?: boolean;
  /** Scroll to the target element when an item is clicked (default true). */
  scrollOnSelect?: boolean;
  /** Optional scrollable container for scoped scroll-spy and smooth scrolling. */
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  /** Top offset in pixels used by scroll-spy and container scrolling (default 96). */
  scrollOffset?: number;
  /** Allow parent groups with children to collapse/expand (default true). */
  collapsible?: boolean;
  /** Whether parent groups with children are also selectable links (default false). */
  selectableGroups?: boolean;
  /** Accessible navigation landmark label. */
  ariaLabel?: string;
  /** Additional class names on the root `<nav>` element. */
  className?: string;
}

interface DirectoryBranchProps {
  items: readonly DirectoryNavItem[];
  depth: number;
  activeId: string | undefined;
  collapsedMap: Record<string, boolean>;
  collapsible: boolean;
  selectableGroups: boolean;
  targetIdPrefix: string;
  onToggleGroup: (id: string) => void;
  onItemClick: (item: DirectoryNavItem, event: React.MouseEvent) => void;
}

function DirectoryBranch({
  items,
  depth,
  activeId,
  collapsedMap,
  collapsible,
  selectableGroups,
  targetIdPrefix,
  onToggleGroup,
  onItemClick,
}: DirectoryBranchProps) {
  const useRail = depth > 0 || selectableGroups;

  return (
    <ul
      role="list"
      data-slot="directory-nav-list"
      data-depth={depth}
      className={cn(
        depth === 0
          ? selectableGroups
            ? "ml-1 space-y-0.5 border-l border-line pl-2.5"
            : "space-y-4"
          : "mt-1 ml-2.5 space-y-0.5 border-l border-line pl-2.5",
      )}
    >
      {items.map((item) => {
        const hasChildren = Boolean(item.children && item.children.length > 0);
        const isCollapsed = collapsedMap[item.id] ?? item.defaultOpen === false;
        const isActive = activeId === item.id;
        const containsActive = hasActiveDescendant(item, activeId);
        const domHref = item.href ?? `#${targetIdPrefix}${item.id}`;

        // Top-level group header (icon + larger title)
        if (hasChildren && depth === 0 && !selectableGroups) {
          return (
            <li key={item.id} data-slot="directory-nav-group">
              {collapsible ? (
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() => onToggleGroup(item.id)}
                  className={cn(
                    "group flex w-full cursor-pointer items-center gap-2 rounded-sm px-1.5 py-1 text-left transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] hover:bg-surface-hover/65 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  )}
                >
                  {item.icon ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] [&_svg]:size-[17px]",
                        containsActive
                          ? "text-accent"
                          : "text-ink-secondary group-hover:text-ink",
                      )}
                    >
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 truncate font-display text-[15px] leading-snug font-semibold tracking-[var(--lm-track-tight)] text-ink">
                    {item.label}
                  </span>
                  {item.badge !== undefined ? (
                    <span className="lm-tabular shrink-0 text-[11px] font-medium text-muted">
                      {item.badge}
                    </span>
                  ) : null}
                  <ChevronDown
                    aria-hidden="true"
                    data-slot="directory-nav-chevron"
                    className={cn(
                      "size-3.5 shrink-0 text-muted transition-transform duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
                      isCollapsed ? "-rotate-90" : "rotate-0",
                    )}
                  />
                </button>
              ) : (
                <div className="flex items-center gap-2 px-1.5 py-1">
                  {item.icon ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center [&_svg]:size-[17px]",
                        containsActive ? "text-accent" : "text-ink-secondary",
                      )}
                    >
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 truncate font-display text-[15px] leading-snug font-semibold tracking-[var(--lm-track-tight)] text-ink">
                    {item.label}
                  </span>
                  {item.badge !== undefined ? (
                    <span className="lm-tabular shrink-0 text-[11px] font-medium text-muted">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
              )}

              <div
                aria-hidden={isCollapsed || undefined}
                data-reduced-motion="fade"
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
                  isCollapsed
                    ? "grid-rows-[0fr] opacity-0 pointer-events-none"
                    : "grid-rows-[1fr] opacity-100",
                )}
              >
                <div className="overflow-hidden">
                  <DirectoryBranch
                    items={item.children!}
                    depth={depth + 1}
                    activeId={activeId}
                    collapsedMap={collapsedMap}
                    collapsible={collapsible}
                    selectableGroups={selectableGroups}
                    targetIdPrefix={targetIdPrefix}
                    onToggleGroup={onToggleGroup}
                    onItemClick={onItemClick}
                  />
                </div>
              </div>
            </li>
          );
        }

        // Selectable node (either leaf item or selectable parent heading in TOC)
        return (
          <li key={item.id} data-slot="directory-nav-item">
            <div className="flex items-center gap-1">
              <a
                href={domHref}
                aria-current={isActive ? "location" : undefined}
                data-active={isActive ? "true" : "false"}
                onClick={(event) => onItemClick(item, event)}
                className={cn(
                  "group flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-r-sm py-1.5 pr-2 text-left transition-[color,background-color,border-color] duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  useRail
                    ? "-ml-[11px] border-l-2 pl-2.5 text-[13px]"
                    : "rounded-sm px-2 text-sm",
                  isActive
                    ? useRail
                      ? "border-accent bg-accent-soft/65 font-medium text-accent"
                      : "bg-accent-soft/75 font-medium text-accent"
                    : useRail
                      ? "border-transparent text-ink-secondary hover:border-line-strong hover:bg-surface-hover/70 hover:text-ink"
                      : "text-ink-secondary hover:bg-surface-hover/70 hover:text-ink",
                )}
              >
                {item.icon ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex shrink-0 items-center justify-center transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] [&_svg]:size-3.5",
                      isActive
                        ? "text-accent"
                        : "text-muted group-hover:text-ink-secondary",
                    )}
                  >
                    {item.icon}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1 truncate leading-snug">
                  {item.label}
                </span>
                {item.badge !== undefined ? (
                  <span className="lm-tabular shrink-0 text-[11px] text-muted">
                    {item.badge}
                  </span>
                ) : null}
              </a>

              {hasChildren && collapsible ? (
                <button
                  type="button"
                  aria-label={isCollapsed ? `展开 ${item.label}` : `收起 ${item.label}`}
                  aria-expanded={!isCollapsed}
                  onClick={() => onToggleGroup(item.id)}
                  className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] hover:bg-surface-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 transition-transform duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
                      isCollapsed ? "-rotate-90" : "rotate-0",
                    )}
                  />
                </button>
              ) : null}
            </div>

            {hasChildren ? (
              <div
                aria-hidden={isCollapsed || undefined}
                data-reduced-motion="fade"
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
                  isCollapsed
                    ? "grid-rows-[0fr] opacity-0 pointer-events-none"
                    : "grid-rows-[1fr] opacity-100",
                )}
              >
                <div className="overflow-hidden">
                  <DirectoryBranch
                    items={item.children!}
                    depth={depth + 1}
                    activeId={activeId}
                    collapsedMap={collapsedMap}
                    collapsible={collapsible}
                    selectableGroups={selectableGroups}
                    targetIdPrefix={targetIdPrefix}
                    onToggleGroup={onToggleGroup}
                    onItemClick={onItemClick}
                  />
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function DirectoryNav({
  items,
  activeId: controlledActiveId,
  onActiveChange,
  onSelect,
  targetIdPrefix = "",
  scrollSpy = true,
  scrollOnSelect = true,
  scrollContainerRef,
  scrollOffset = 96,
  collapsible = true,
  selectableGroups = false,
  ariaLabel = "目录导航",
  className,
}: DirectoryNavProps) {
  const [collapsedMap, setCollapsedMap] = React.useState<
    Record<string, boolean>
  >({});
  const [clickedId, setClickedId] = React.useState<string | undefined>(
    undefined,
  );

  const flatEntries = React.useMemo(
    () => collectIds(items, targetIdPrefix, selectableGroups),
    [items, targetIdPrefix, selectableGroups],
  );

  const domIds = React.useMemo(
    () => flatEntries.map((entry) => entry.domId),
    [flatEntries],
  );

  const domIdToItemId = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of flatEntries) {
      map.set(entry.domId, entry.itemId);
    }
    return map;
  }, [flatEntries]);

  const spiedDomId = useScrollSpy({
    targetIds: domIds,
    enabled: scrollSpy && controlledActiveId === undefined,
    scrollContainerRef,
    offset: scrollOffset,
  });

  const spiedItemId = spiedDomId ? domIdToItemId.get(spiedDomId) : undefined;
  const resolvedActiveId = controlledActiveId ?? spiedItemId ?? clickedId;

  const prevActiveRef = React.useRef<string | undefined>(resolvedActiveId);
  React.useEffect(() => {
    if (
      resolvedActiveId !== undefined &&
      resolvedActiveId !== prevActiveRef.current
    ) {
      prevActiveRef.current = resolvedActiveId;
      onActiveChange?.(resolvedActiveId);
    }
  }, [onActiveChange, resolvedActiveId]);

  const handleToggleGroup = React.useCallback((id: string) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? false),
    }));
  }, []);

  const handleItemClick = React.useCallback(
    (item: DirectoryNavItem, event: React.MouseEvent) => {
      event.preventDefault();
      if (controlledActiveId === undefined) {
        setClickedId(item.id);
      }
      onActiveChange?.(item.id);
      onSelect?.(item);

      if (!scrollOnSelect || typeof document === "undefined") return;
      const domId = `${targetIdPrefix}${item.id}`;
      const targetEl = document.getElementById(domId);
      if (!targetEl) return;

      const behavior: ScrollBehavior = isReducedMotionActive()
        ? "instant"
        : "smooth";
      const container = scrollContainerRef?.current ?? null;

      if (container) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();
        const nextTop =
          container.scrollTop + (targetRect.top - containerRect.top) - 12;
        container.scrollTo({
          top: Math.max(0, nextTop),
          behavior,
        });
      } else {
        targetEl.scrollIntoView({ behavior, block: "start" });
      }
    },
    [
      controlledActiveId,
      onActiveChange,
      onSelect,
      scrollContainerRef,
      scrollOnSelect,
      targetIdPrefix,
    ],
  );

  if (items.length === 0) return null;

  return (
    <nav
      aria-label={ariaLabel}
      data-slot="directory-nav"
      className={cn("select-none", className)}
    >
      <DirectoryBranch
        items={items}
        depth={0}
        activeId={resolvedActiveId}
        collapsedMap={collapsedMap}
        collapsible={collapsible}
        selectableGroups={selectableGroups}
        targetIdPrefix={targetIdPrefix}
        onToggleGroup={handleToggleGroup}
        onItemClick={handleItemClick}
      />
    </nav>
  );
}
