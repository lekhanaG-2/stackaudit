import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warning" | "muted";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const styles = {
    default: "bg-white/10 text-white",
    success: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20",
    warning: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/20",
    muted: "bg-white/5 text-zinc-300",
  };
  return (
    <div className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", styles[variant], className)} {...props} />
  );
}
