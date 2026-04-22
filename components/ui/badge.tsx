import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-[#32547f] bg-[#1f2f44] text-[#dbeafe]",
        critical: "border-[#7f1d1d] bg-[#431515] text-[#fecaca]",
        serious: "border-[#92400e] bg-[#4b2a0f] text-[#fcd34d]",
        moderate: "border-[#57534e] bg-[#292524] text-[#fde68a]",
        success: "border-[#14532d] bg-[#17321f] text-[#bbf7d0]"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps): React.ReactElement {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
