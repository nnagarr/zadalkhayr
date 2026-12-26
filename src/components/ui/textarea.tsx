import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-line placeholder:text-ink-3 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/25 flex field-sizing-content min-h-24 w-full rounded-[10px] border bg-surface px-4 py-3 text-body text-ink transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-45",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
