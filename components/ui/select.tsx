import * as React from "react";
import { cn } from "@/lib/utils";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className={cn("relative w-full")}> 
    <select
      ref={ref}
      className={cn(
        "h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-400",
        className,
      )}
      {...props}
    >
      {children}
    </select>
    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400">▾</span>
  </div>
));
Select.displayName = "Select";
