import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "full" | "icon" | "stacked";
  href?: string;
}

export function Logo({
  className,
  size = "md",
  variant = "full",
  href = "/",
}: LogoProps) {
  const iconSizes = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-12 h-12",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const subtitleSizes = {
    sm: "text-[10px]",
    md: "text-xs",
    lg: "text-sm",
  };

  const content = (
    <div className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      {/* Weave Emblem Icon */}
      <div
        className={cn(
          iconSizes[size],
          "relative flex items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105"
        )}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-3/4 h-3/4"
          aria-hidden="true"
        >
          {/* Interlocking Weave / Knot Motif */}
          <path
            d="M8 12C8 9.79086 9.79086 8 12 8H24C26.2091 8 28 9.79086 28 12V24C28 26.2091 26.2091 28 24 28H12C9.79086 28 8 26.2091 8 24V12Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeDasharray="2 3"
            opacity="0.4"
          />
          {/* Thread 1: Horizontal warp curve */}
          <path
            d="M6 18C12 18 12 11 18 11C24 11 24 18 30 18"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Thread 2: Inverted wave */}
          <path
            d="M6 18C12 18 12 25 18 25C24 25 24 18 30 18"
            stroke="#e25822"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Central Union Knot */}
          <circle cx="18" cy="18" r="3.5" fill="#fbf9f5" stroke="#0f3830" strokeWidth="2" />
        </svg>
      </div>

      {variant !== "icon" && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "font-display font-bold tracking-tight text-foreground",
                textSizes[size]
              )}
            >
              SAMARTH
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-accent/10 text-accent font-sans">
              Sahakari
            </span>
          </div>
          <span
            className={cn(
              "font-sans text-muted-foreground font-medium tracking-normal",
              subtitleSizes[size]
            )}
          >
            Cooperative Worker Network
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
}

