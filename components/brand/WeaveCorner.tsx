import React from "react";
import { cn } from "@/lib/utils";

interface WeaveCornerProps {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
  size?: number;
}

export function WeaveCorner({
  position = "top-right",
  className,
  size = 28,
}: WeaveCornerProps) {
  const positionClasses = {
    "top-left": "top-0 left-0",
    "top-right": "top-0 right-0",
    "bottom-left": "bottom-0 left-0",
    "bottom-right": "bottom-0 right-0",
  };

  const rotations = {
    "top-left": "rotate-0",
    "top-right": "rotate-90",
    "bottom-right": "rotate-180",
    "bottom-left": "-rotate-90",
  };

  return (
    <div
      className={cn(
        "pointer-events-none absolute overflow-hidden text-accent/25",
        positionClasses[position],
        rotations[position],
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 0 H24 C28.4183 0 32 3.58172 32 8 V32"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2 3"
        />
        <circle cx="8" cy="8" r="3" fill="currentColor" opacity="0.6" />
        <path d="M0 16 C8 16 16 8 16 0" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}

