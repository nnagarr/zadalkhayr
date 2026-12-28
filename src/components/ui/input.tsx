import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-ink placeholder:text-ink-3 selection:bg-brand selection:text-brand-ink border-line h-12 w-full min-w-0 rounded-[10px] border bg-surface px-4 py-2 text-body text-ink transition-colors outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-small file:font-semibold disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
        "focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25",
        "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/25",
        className
      )}
      {...props}
    />
  )
}

export { Input }
