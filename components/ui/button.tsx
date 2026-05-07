import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg";
}

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default:
    "bg-white/10 text-white shadow-sm ring-1 ring-white/10 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand-500",
  secondary:
    "bg-white/5 text-zinc-100 ring-1 ring-white/10 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand-500",
  ghost:
    "bg-transparent text-zinc-100 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-brand-500",
  destructive:
    "bg-red-600/95 text-white hover:bg-red-500 focus-visible:ring-2 focus-visible:ring-red-400",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => {
    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      default: "px-5 py-3 text-sm",
      sm: "px-4 py-2 text-sm",
      lg: "px-6 py-4 text-base",
    };
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold transition duration-200 disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
