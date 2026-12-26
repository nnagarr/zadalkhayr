import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "h1",
            "h2",
            "h3",
            "body-lg",
            "body",
            "small",
            "caption",
          ],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"

/** Convert Arabic-Indic digits (٠-٩) to Western digits (0-9) for UI display. */
export function toWesternDigits(value: string | number): string {
  return String(value).replace(/[٠-٩]/g, (digit) =>
    String(ARABIC_INDIC_DIGITS.indexOf(digit))
  )
}
