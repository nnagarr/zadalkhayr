import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-caption font-medium transition-colors [&_svg]:pointer-events-none [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "bg-surface-2 text-ink-2 border-line",
        amber: "bg-brand-soft text-brand-strong border-brand/25",
        teal: "bg-teal-soft text-teal border-teal/25",
        green: "bg-success/10 text-success border-success/25",
        red: "bg-danger/10 text-danger border-danger/25",
        muted: "bg-surface-2 text-ink-2 border-line",
      },
      size: {
        sm: "px-2 py-0.5 text-caption",
        default: "px-2.5 py-1 text-caption",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
