import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      rounded: [{ rounded: ["xs", "sm", "md", "lg", "xl", "pill"] }],
      shadow: [
        {
          shadow: [
            "lm-sm",
            "lm-md",
            "lm-lg",
            (value: string) => value.startsWith("[var(--lm-shadow-"),
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
