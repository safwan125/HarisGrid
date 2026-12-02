import React from "react";
import { cn } from "@/lib/utils";

interface WeaveDividerProps {
  className?: string;
  label?: string;
  variant?: "knot" | "braid" | "simple";
}

export function WeaveDivider({
  className,
  label,
  variant = "knot",
}: WeaveDividerProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center py-4 my-2 select-none",
        className
      )}
      role="separator"
      aria-label={label || "Section divider"}
    >
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-border" />
      </div>

      <div className="relative flex items-center gap-3 bg-background px-4">
        {variant === "knot" && (
          <div className="flex items-center gap-1.5 text-accent">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-primary"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="2 3"
              />
              <path
                d="M4 12C8 6 16 18 20 12"
                stroke="#d95d39"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M4 12C8 18 16 6 20 12"
                stroke="#0f3830"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="2" fill="#d95d39" />
            </svg>
          </div>
        )}

        {label && (
          <span className="font-sans text-xs font-semibold tracking-wider uppercase text-muted-foreground">
            {label}
          </span>
        )}

        {variant === "braid" && (
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
          </div>
        )}
      </div>
    </div>
  );
}

