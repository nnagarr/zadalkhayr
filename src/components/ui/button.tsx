import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-body font-semibold transition-colors duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/25",
  {
    variants: {
      variant: {
        default:
          "bg-brand text-brand-ink hover:bg-brand-strong",
        teal:
          "bg-teal text-brand-ink hover:bg-teal/90",
        success:
          "bg-success text-brand-ink hover:bg-success/90",
        destructive:
          "bg-danger/10 text-danger border border-danger/25 hover:bg-danger/15",
        outline:
          "border border-line bg-transparent text-ink hover:bg-surface-2",
        secondary:
          "bg-surface text-ink border border-line hover:bg-surface-2",
        ghost:
          "text-ink-2 hover:bg-surface-2 hover:text-ink",
        link:
          "text-brand underline-offset-4 hover:underline hover:text-brand-strong",
      },
      size: {
        default: "h-11 px-4 py-2 has-[>svg]:px-3.5",
        sm: "h-10 gap-1.5 px-3.5 text-small has-[>svg]:px-3",
        lg: "h-12 px-5 text-body has-[>svg]:px-4",
        xl: "h-14 px-6 text-body has-[>svg]:px-5",
        icon: "size-11",
        "icon-sm": "size-9",
        "icon-lg": "size-[52px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
