import React from "react";
import { cn } from "@/lib/utils";

interface WeavePatternProps {
  className?: string;
  opacity?: number;
  variant?: "dense" | "subtle" | "dots";
}

export function WeavePattern({
  className,
  opacity = 0.05,
  variant = "subtle",
}: WeavePatternProps) {
  const patternId = React.useId();

  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      <svg className="h-full w-full" style={{ opacity }}>
        <defs>
          {variant === "subtle" && (
            <pattern
              id={patternId}
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              {/* Interlocking threads */}
              <path
                d="M0 20 H40 M20 0 V40"
                stroke="currentColor"
                strokeWidth="0.75"
                strokeDasharray="4 6"
              />
              <path
                d="M10 10 L30 30 M30 10 L10 30"
                stroke="currentColor"
                strokeWidth="0.5"
                strokeOpacity="0.4"
              />
              <circle cx="20" cy="20" r="1.5" fill="currentColor" />
            </pattern>
          )}

          {variant === "dense" && (
            <pattern
              id={patternId}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 12 Q6 0 12 12 T24 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
              />
              <path
                d="M12 0 Q0 6 12 12 T12 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
              />
            </pattern>
          )}

          {variant === "dots" && (
            <pattern
              id={patternId}
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="currentColor" />
              <circle cx="12" cy="12" r="1" fill="currentColor" opacity="0.6" />
            </pattern>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

