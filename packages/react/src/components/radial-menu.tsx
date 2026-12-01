/*
 * Derived from xLumi (Copyright (c) 2026 Naresh Khatri, MIT License).
 * Refactored for Lumetry: pure polar-coordinate math, controlled RadialMenu +
 * scoped RadialMenuArea without SocketContext/audio/confetti side effects.
 */
"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";

export interface RadialPoint {
  x: number;
  y: number;
}

export interface RadialMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface RadialSelectionResult {
  activeIndex: number | null;
  distance: number;
  intensity: number;
  angleDeg: number | null;
}

export interface ResolveRadialSelectionOptions {
  deadZone?: number;
  maxDistance?: number;
  startAngleDeg?: number;
}

export function computeRadialItemPosition(
  index: number,
  count: number,
  radius = 92,
  startAngleDeg = -90,
): RadialPoint {
  if (count <= 0) return { x: 0, y: 0 };
  const slice = 360 / count;
  const angleDeg = startAngleDeg + index * slice;
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: Math.cos(angleRad) * radius,
    y: Math.sin(angleRad) * radius,
  };
}

export function resolveRadialSelection(
  origin: RadialPoint,
  pointer: RadialPoint,
  count: number,
  options: ResolveRadialSelectionOptions = {},
): RadialSelectionResult {
  const deadZone = options.deadZone ?? 20;
  const maxDistance = options.maxDistance ?? 220;
  const startAngleDeg = options.startAngleDeg ?? -90;

  const dx = pointer.x - origin.x;
  const dy = pointer.y - origin.y;
  const distance = Math.hypot(dx, dy);

  if (count <= 0 || distance < deadZone) {
    return {
      activeIndex: null,
      distance,
      intensity: 0,
      angleDeg: null,
    };
  }

  const span = Math.max(1, maxDistance - deadZone);
  const intensity = Math.min(1, Math.max(0, (distance - deadZone) / span));
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  const slice = 360 / count;
  const shifted = (((angleDeg - startAngleDeg + slice / 2) % 360) + 360) % 360;
  const activeIndex = Math.floor(shifted / slice) % count;

  return {
    activeIndex,
    distance,
    intensity,
    angleDeg,
  };
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function clampRadialPosition(
  pos: RadialPoint,
  radius: number,
  itemSize: number,
): RadialPoint {
  if (typeof window === "undefined") return pos;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (vw <= 0 || vh <= 0) return pos;
  const pad = radius + itemSize / 2 + 12;
  const x = vw > pad * 2 ? Math.min(vw - pad, Math.max(pad, pos.x)) : vw / 2;
  const y = vh > pad * 2 ? Math.min(vh - pad, Math.max(pad, pos.y)) : vh / 2;
  return { x, y };
}

export interface RadialMenuProps {
  open: boolean;
  position: RadialPoint;
  items: readonly RadialMenuItem[];
  activeIndex?: number | null;
  intensity?: number;
  radius?: number;
  itemSize?: number;
  startAngleDeg?: number;
  disabled?: boolean;
  onSelect?: (item: RadialMenuItem, index: number, intensity: number) => void;
  onActiveIndexChange?: (index: number | null) => void;
  onClose?: () => void;
  renderCenter?: (intensity: number) => React.ReactNode;
  className?: string;
}

interface RadialMenuLayerProps {
  position: RadialPoint;
  items: readonly RadialMenuItem[];
  activeIndex: number | null;
  clampedIntensity: number;
  radius: number;
  itemSize: number;
  startAngleDeg: number;
  disabled: boolean;
  reducedMotion: boolean;
  onSelect?: (item: RadialMenuItem, index: number, intensity: number) => void;
  onActiveIndexChange?: (index: number | null) => void;
  renderCenter?: (intensity: number) => React.ReactNode;
  className?: string;
}

function RadialMenuLayer({
  position,
  items,
  activeIndex,
  clampedIntensity,
  radius,
  itemSize,
  startAngleDeg,
  disabled,
  reducedMotion,
  onSelect,
  onActiveIndexChange,
  renderCenter,
  className,
}: RadialMenuLayerProps) {
  const isPresent = useIsPresent();
  const activeItem =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length
      ? items[activeIndex]
      : null;
  const ringSize = 44 + clampedIntensity * 64;

  return (
    <div
      role="menu"
      aria-label="径向操作菜单"
      data-slot="radial-menu"
      style={{ left: position.x, top: position.y }}
      className={cn(
        "fixed z-[var(--lm-z-popover)] select-none",
        !isPresent && "pointer-events-none",
        className,
      )}
    >
      {/* Intensity ring & center anchor */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
        transition={
          reducedMotion
            ? { duration: 0.14, ease: [0.4, 0, 0.2, 1] }
            : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
        }
        style={{
          width: ringSize,
          height: ringSize,
          x: "-50%",
          y: "-50%",
        }}
        className="pointer-events-none absolute top-0 left-0 rounded-full border border-accent/40 bg-accent-soft/50 transition-[width,height] duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)]"
      />

      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
        transition={
          reducedMotion
            ? { duration: 0.14, ease: [0.4, 0, 0.2, 1] }
            : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
        }
        style={{ width: 44, height: 44, marginLeft: -22, marginTop: -22 }}
        className="pointer-events-none absolute top-0 left-0 flex items-center justify-center rounded-full border border-line-strong bg-popover text-xs font-medium text-ink shadow-[var(--lm-shadow-md)]"
      >
        {renderCenter ? (
          renderCenter(clampedIntensity)
        ) : (
          <span className="lm-tabular font-mono text-[11px] text-ink-secondary">
            {activeItem ? `${Math.round(clampedIntensity * 100)}%` : "•••"}
          </span>
        )}
      </motion.div>

      {items.map((item, index) => {
        const offset = computeRadialItemPosition(
          index,
          items.length,
          radius,
          startAngleDeg,
        );
        const isItemDisabled = disabled || Boolean(item.disabled);
        const isActive = isPresent && !isItemDisabled && activeIndex === index;
        const half = itemSize / 2;

        return (
          <motion.button
            key={item.id}
            type="button"
            role="menuitem"
            aria-label={item.label}
            disabled={isItemDisabled}
            initial={
              reducedMotion
                ? { opacity: 0, x: offset.x - half, y: offset.y - half }
                : { opacity: 0, scale: 0.4, x: -half, y: -half }
            }
            animate={{
              opacity: isItemDisabled ? 0.45 : 1,
              scale: reducedMotion ? 1 : isActive ? 1.14 : 1,
              x: offset.x - half,
              y: offset.y - half,
            }}
            exit={
              reducedMotion
                ? {
                    opacity: 0,
                    pointerEvents: "none",
                    transition: { duration: 0.14, ease: [0.4, 0, 0.2, 1] },
                  }
                : {
                    opacity: 0,
                    scale: 0.4,
                    x: -half,
                    y: -half,
                    pointerEvents: "none",
                    transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0.14, ease: [0.4, 0, 0.2, 1] }
                : { type: "spring", stiffness: 340, damping: 24 }
            }
            style={{ width: itemSize, height: itemSize }}
            onPointerEnter={() => {
              if (!isPresent) return;
              onActiveIndexChange?.(index);
            }}
            onPointerLeave={() => {
              if (!isPresent) return;
              onActiveIndexChange?.(null);
            }}
            onClick={() => {
              if (!isPresent || isItemDisabled) return;
              onSelect?.(item, index, clampedIntensity);
            }}
            className={cn(
              "absolute top-0 left-0 flex cursor-pointer items-center justify-center rounded-full border shadow-[var(--lm-shadow-md)] transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed",
              !isPresent && "pointer-events-none",
              isActive
                ? "border-accent bg-accent text-accent-ink"
                : "border-line-strong bg-popover text-ink hover:bg-surface-hover",
            )}
          >
            <span className="flex items-center justify-center text-base">
              {item.icon ?? item.label.slice(0, 1)}
            </span>
            <AnimatePresence>
              {isActive ? (
                <motion.span
                  key="radial-item-label"
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.12, ease: [0.16, 1, 0.3, 1] }
                  }
                  style={{ x: "-50%" }}
                  className="pointer-events-none absolute -bottom-7 left-1/2 rounded-xs border border-line-strong bg-popover px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-ink shadow-[var(--lm-shadow-sm)]"
                >
                  {item.label}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}

export function RadialMenu({
  open,
  position,
  items,
  activeIndex = null,
  intensity = 0,
  radius = 92,
  itemSize = 48,
  startAngleDeg = -90,
  disabled = false,
  onSelect,
  onActiveIndexChange,
  onClose,
  renderCenter,
  className,
}: RadialMenuProps) {
  const reducedMotion = useEffectiveReducedMotion();
  const isClient = useIsClient();
  const clampedIntensity = Math.min(1, Math.max(0, intensity));

  const [sessionState, setSessionState] = React.useState({
    open,
    session: open ? 1 : 0,
  });
  if (open !== sessionState.open) {
    setSessionState({
      open,
      session: open ? sessionState.session + 1 : sessionState.session,
    });
  }

  React.useEffect(() => {
    if (!open || !onClose) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const portalTarget =
    isClient && typeof document !== "undefined" ? document.body : null;
  if (!portalTarget) return null;

  const clampedPosition = clampRadialPosition(position, radius, itemSize);

  return createPortal(
    <AnimatePresence>
      {open ? (
        <RadialMenuLayer
          key={`radial-session-${sessionState.session}`}
          position={clampedPosition}
          items={items}
          activeIndex={activeIndex}
          clampedIntensity={clampedIntensity}
          radius={radius}
          itemSize={itemSize}
          startAngleDeg={startAngleDeg}
          disabled={disabled}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
          onActiveIndexChange={onActiveIndexChange}
          renderCenter={renderCenter}
          className={className}
        />
      ) : null}
    </AnimatePresence>,
    portalTarget,
  );
}

export interface RadialMenuAreaProps {
  items: readonly RadialMenuItem[];
  children: React.ReactNode;
  radius?: number;
  deadZone?: number;
  maxDistance?: number;
  startAngleDeg?: number;
  disabled?: boolean;
  interactiveSelector?: string;
  onSelect?: (item: RadialMenuItem, index: number, intensity: number) => void;
  onOpenChange?: (open: boolean) => void;
  onActiveIndexChange?: (index: number | null) => void;
  onIntensityChange?: (intensity: number) => void;
  className?: string;
}

const DEFAULT_INTERACTIVE_SELECTOR =
  "a, button, input, textarea, select, [contenteditable]";

export function RadialMenuArea({
  items,
  children,
  radius = 92,
  deadZone = 20,
  maxDistance = 220,
  startAngleDeg = -90,
  disabled = false,
  interactiveSelector = DEFAULT_INTERACTIVE_SELECTOR,
  onSelect,
  onOpenChange,
  onActiveIndexChange,
  onIntensityChange,
  className,
}: RadialMenuAreaProps) {
  const [open, setOpen] = React.useState(false);
  const [position, setPosition] = React.useState<RadialPoint>({ x: 0, y: 0 });
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [intensity, setIntensity] = React.useState(0);

  const stateRef = React.useRef({
    open: false,
    position: { x: 0, y: 0 },
    activeIndex: null as number | null,
    intensity: 0,
  });

  const closeMenu = React.useCallback(() => {
    stateRef.current.open = false;
    stateRef.current.activeIndex = null;
    stateRef.current.intensity = 0;
    setOpen(false);
    setActiveIndex(null);
    setIntensity(0);
    onOpenChange?.(false);
    onActiveIndexChange?.(null);
    onIntensityChange?.(0);
  }, [onActiveIndexChange, onIntensityChange, onOpenChange]);

  const handleActiveIndexChange = React.useCallback(
    (nextIndex: number | null) => {
      if (stateRef.current.activeIndex === nextIndex) return;
      stateRef.current.activeIndex = nextIndex;
      setActiveIndex(nextIndex);
      onActiveIndexChange?.(nextIndex);
    },
    [onActiveIndexChange],
  );

  React.useEffect(() => {
    if (!open) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (!stateRef.current.open) return;
      const result = resolveRadialSelection(
        stateRef.current.position,
        { x: event.clientX, y: event.clientY },
        items.length,
        { deadZone, maxDistance, startAngleDeg },
      );

      if (result.activeIndex !== stateRef.current.activeIndex) {
        stateRef.current.activeIndex = result.activeIndex;
        setActiveIndex(result.activeIndex);
        onActiveIndexChange?.(result.activeIndex);
      }
      stateRef.current.intensity = result.intensity;
      setIntensity(result.intensity);
      onIntensityChange?.(result.intensity);
    };

    const handlePointerUp = () => {
      if (!stateRef.current.open) return;
      const idx = stateRef.current.activeIndex;
      const currentIntensity = stateRef.current.intensity;
      if (idx !== null) {
        const chosen = items[idx];
        if (chosen && !chosen.disabled && !disabled) {
          onSelect?.(chosen, idx, currentIntensity);
        }
      }
      closeMenu();
    };

    const handleCancel = () => {
      if (!stateRef.current.open) return;
      closeMenu();
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handleCancel);
    window.addEventListener("blur", handleCancel);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handleCancel);
      window.removeEventListener("blur", handleCancel);
    };
  }, [
    closeMenu,
    deadZone,
    disabled,
    items,
    maxDistance,
    onActiveIndexChange,
    onIntensityChange,
    onSelect,
    open,
    startAngleDeg,
  ]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 2) return;
    const target = event.target as HTMLElement | null;
    if (target && interactiveSelector && target.closest(interactiveSelector)) {
      return;
    }
    const pos = clampRadialPosition(
      { x: event.clientX, y: event.clientY },
      radius,
      48,
    );
    stateRef.current.open = true;
    stateRef.current.position = pos;
    stateRef.current.activeIndex = null;
    stateRef.current.intensity = 0;
    setPosition(pos);
    setOpen(true);
    setActiveIndex(null);
    setIntensity(0);
    onOpenChange?.(true);
  };

  return (
    <div
      data-slot="radial-menu-area"
      onPointerDown={handlePointerDown}
      onContextMenu={(event) => {
        const target = event.target as HTMLElement | null;
        if (
          !disabled &&
          !(target && interactiveSelector && target.closest(interactiveSelector))
        ) {
          event.preventDefault();
        }
      }}
      className={cn("relative", className)}
    >
      {children}
      <RadialMenu
        open={open}
        position={position}
        items={items}
        activeIndex={activeIndex}
        intensity={intensity}
        radius={radius}
        startAngleDeg={startAngleDeg}
        disabled={disabled}
        onActiveIndexChange={handleActiveIndexChange}
        onSelect={(item, idx, currentIntensity) => {
          onSelect?.(item, idx, currentIntensity);
          closeMenu();
        }}
        onClose={closeMenu}
      />
    </div>
  );
}
