import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  max?: number;
  indicatorColor?: string;
  size?: "sm" | "md" | "lg";
}

export function Progress({
  value,
  max = 100,
  indicatorColor = "bg-primary",
  size = "md",
  className,
  ...props
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const heights = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  };

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn(
        "relative w-full overflow-hidden rounded-full bg-muted border border-border/50",
        heights[size],
        className
      )}
      {...props}
    >
      <div
        className={cn("h-full transition-all duration-300 ease-out rounded-full", indicatorColor)}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

