"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  type Transition,
} from "motion/react";
import { useEffectiveReducedMotion } from "../lib/motion-preference";
import { cn } from "../lib/utils";

type SlidingNumberProps = React.ComponentProps<"span"> & {
  number: number | string;
  /**
   * Minimum integer digit width padded with leading zeros.
   * Pass `true` for 2 digits or a positive integer (e.g. `3`, `4`) for custom width.
   */
  padStart?: boolean | number;
  decimalSeparator?: string;
  decimalPlaces?: number;
  transition?: Transition;
};

interface DigitSlotProps {
  digit: string;
  direction: 1 | -1;
  transition: Transition;
  reducedMotion: boolean;
  animateWidth?: boolean;
}

const digitVariants = {
  enter: (direction: 1 | -1) => ({
    y: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    y: "0%",
    opacity: 1,
  },
  exit: (direction: 1 | -1) => ({
    y: direction > 0 ? "-100%" : "100%",
    opacity: 0,
  }),
};

const SLOT_WIDTH_TRANSITION: Transition = {
  duration: 0.28,
  ease: [0.4, 0, 0.2, 1],
};

const REDUCED_FADE_TRANSITION: Transition = {
  duration: 0.14,
  ease: [0.4, 0, 0.2, 1],
};

function DigitSlot({
  digit,
  direction,
  transition,
  reducedMotion,
  animateWidth = false,
}: DigitSlotProps) {
  const [slotState, setSlotState] = React.useState({ digit, step: 0 });
  if (slotState.digit !== digit) {
    setSlotState({ digit, step: slotState.step + 1 });
  }

  if (reducedMotion) {
    return (
      <span
        data-slot="sliding-number-roller"
        className="relative inline-flex h-[1em] w-[1ch] items-center justify-center overflow-hidden leading-none lm-tabular"
      >
        <motion.span
          key={`${slotState.step}-${digit}`}
          data-slot="sliding-number-display"
          initial={slotState.step > 0 ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={REDUCED_FADE_TRANSITION}
          className="inline-flex items-center justify-center leading-none"
        >
          {digit}
        </motion.span>
      </span>
    );
  }

  const innerRoller = (
    <AnimatePresence mode="sync" initial={false} custom={direction}>
      <motion.span
        key={`${slotState.step}-${digit}`}
        data-slot="sliding-number-display"
        custom={direction}
        variants={digitVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={transition}
        className="absolute inset-0 flex items-center justify-center leading-none"
      >
        {digit}
      </motion.span>
    </AnimatePresence>
  );

  if (animateWidth) {
    return (
      <motion.span
        data-slot="sliding-number-roller"
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: "1ch", opacity: 1 }}
        exit={{ width: 0, opacity: 0 }}
        transition={SLOT_WIDTH_TRANSITION}
        className="relative inline-flex h-[1em] items-center justify-center overflow-hidden leading-none lm-tabular"
      >
        {innerRoller}
      </motion.span>
    );
  }

  return (
    <span
      data-slot="sliding-number-roller"
      className="relative inline-flex h-[1em] w-[1ch] items-center justify-center overflow-hidden leading-none lm-tabular"
    >
      {innerRoller}
    </span>
  );
}

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
  mass: 0.6,
};

function SlidingNumber({
  number,
  className,
  padStart = false,
  decimalSeparator = ".",
  decimalPlaces,
  transition = DEFAULT_TRANSITION,
  ...props
}: SlidingNumberProps) {
  const prefersReduced = useEffectiveReducedMotion();
  const numericValue = Number(number);
  const safeValue = Number.isFinite(numericValue) ? numericValue : 0;

  const [prevValue, setPrevValue] = React.useState(safeValue);
  const [direction, setDirection] = React.useState<1 | -1>(1);

  if (safeValue !== prevValue) {
    setDirection(safeValue > prevValue ? 1 : -1);
    setPrevValue(safeValue);
  }

  const absValue = Math.abs(safeValue);
  const formatted =
    decimalPlaces != null
      ? absValue.toFixed(decimalPlaces)
      : absValue.toString();

  const [intRaw = "0", decRaw = ""] = formatted.split(".");
  const minDigits =
    typeof padStart === "number"
      ? Math.max(1, Math.floor(padStart))
      : padStart
        ? 2
        : 1;
  const intStr = intRaw.padStart(minDigits, "0");
  const fullLabel = `${safeValue < 0 ? "-" : ""}${intStr}${decRaw ? `${decimalSeparator}${decRaw}` : ""}`;

  return (
    <span
      data-slot="sliding-number"
      aria-label={fullLabel}
      className={cn(
        "relative inline-flex items-center leading-none lm-tabular",
        className,
      )}
      {...props}
    >
      <span className="sr-only">{fullLabel}</span>
      <span aria-hidden="true" className="inline-flex items-center leading-none">
        {prefersReduced ? (
          <>
            {safeValue < 0 ? (
              <span
                data-slot="sliding-number-sign"
                className="inline-flex h-[1em] w-[0.58em] items-center justify-center leading-none select-none"
              >
                -
              </span>
            ) : null}
            {Array.from(intStr).map((digit, index) => {
              const placeIndex = intStr.length - index - 1;
              return (
                <DigitSlot
                  key={`int-${placeIndex}`}
                  digit={digit}
                  direction={direction}
                  transition={transition}
                  reducedMotion
                />
              );
            })}
          </>
        ) : (
          <AnimatePresence initial={false}>
            {safeValue < 0 ? (
              <motion.span
                key="sign"
                data-slot="sliding-number-sign"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "0.58em", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={SLOT_WIDTH_TRANSITION}
                className="inline-flex h-[1em] items-center justify-center overflow-hidden leading-none select-none"
              >
                -
              </motion.span>
            ) : null}

            {Array.from(intStr).map((digit, index) => {
              const placeIndex = intStr.length - index - 1;
              return (
                <DigitSlot
                  key={`int-${placeIndex}`}
                  digit={digit}
                  direction={direction}
                  transition={transition}
                  reducedMotion={false}
                  animateWidth
                />
              );
            })}
          </AnimatePresence>
        )}

        {decRaw ? (
          <>
            <span
              data-slot="sliding-number-decimal"
              className="inline-flex h-[1em] items-center justify-center px-[0.04em] leading-none select-none"
            >
              {decimalSeparator}
            </span>
            {Array.from(decRaw).map((digit, index) => (
              <DigitSlot
                key={`dec-${index}`}
                digit={digit}
                direction={direction}
                transition={transition}
                reducedMotion={prefersReduced}
              />
            ))}
          </>
        ) : null}
      </span>
    </span>
  );
}

export { SlidingNumber, type SlidingNumberProps };
