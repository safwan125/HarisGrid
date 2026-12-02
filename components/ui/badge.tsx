import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "outline"
    | "verified"
    | "pending"
    | "rejected"
    | "warning"
    | "emergency"
    | "accent";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-muted text-foreground border-border",
    outline: "border border-border text-foreground bg-card",
    verified: "bg-verified-bg text-verified border-verified-border",
    pending: "bg-pending-bg text-pending border-pending-border",
    rejected: "bg-rejected-bg text-rejected border-rejected-border",
    warning: "bg-warning-bg text-warning border-amber-300",
    emergency: "bg-emergency-bg text-emergency border-rose-300 font-bold",
    accent: "bg-accent-light text-accent border-accent/20",
  };

  const sizes = {
    sm: "text-[11px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 font-sans font-semibold rounded-full border transition-colors select-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

