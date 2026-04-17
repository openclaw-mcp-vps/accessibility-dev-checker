import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-[#2b3542] bg-[#161b22] px-2.5 py-0.5 text-xs font-medium text-[#9da7b3]",
        className
      )}
      {...props}
    />
  );
}
