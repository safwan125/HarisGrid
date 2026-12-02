import React from "react";
import { cn } from "@/lib/utils";

interface PassportBorderProps {
  children: React.ReactNode;
  className?: string;
  securityWatermark?: string;
}

export function PassportBorder({
  children,
  className,
  securityWatermark = "COOPERATIVE SKILL PASSPORT • FEDERATION OF LABOUR COOPERATIVES • OFFICIAL CREDENTIAL",
}: PassportBorderProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-card p-4 sm:p-6 shadow-card border-2 border-primary/20 overflow-hidden",
        className
      )}
    >
      {/* Decorative Guilloche Micro-print Pattern Border */}
      <div
        className="pointer-events-none absolute inset-1.5 rounded-xl border border-dashed border-primary/30"
        aria-hidden="true"
      />

      {/* Repeating security edge microtext */}
      <div
        className="pointer-events-none absolute top-1 left-4 right-4 overflow-hidden whitespace-nowrap text-[8px] font-mono tracking-widest text-primary/30 uppercase select-none"
        aria-hidden="true"
      >
        {securityWatermark}
      </div>
      <div
        className="pointer-events-none absolute bottom-1 left-4 right-4 overflow-hidden whitespace-nowrap text-[8px] font-mono tracking-widest text-primary/30 uppercase select-none"
        aria-hidden="true"
      >
        {securityWatermark}
      </div>

      {/* Four Security Corners */}
      <svg
        className="pointer-events-none absolute top-2 left-2 w-6 h-6 text-primary/40"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path d="M2 22 V6 A4 4 0 0 1 6 2 H22" stroke="currentColor" strokeWidth="2" />
        <circle cx="8" cy="8" r="2" fill="currentColor" />
      </svg>
      <svg
        className="pointer-events-none absolute top-2 right-2 w-6 h-6 text-primary/40"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path d="M22 22 V6 A4 4 0 0 0 18 2 H2" stroke="currentColor" strokeWidth="2" />
        <circle cx="16" cy="8" r="2" fill="currentColor" />
      </svg>
      <svg
        className="pointer-events-none absolute bottom-2 left-2 w-6 h-6 text-primary/40"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path d="M2 2 V18 A4 4 0 0 0 6 22 H22" stroke="currentColor" strokeWidth="2" />
        <circle cx="8" cy="16" r="2" fill="currentColor" />
      </svg>
      <svg
        className="pointer-events-none absolute bottom-2 right-2 w-6 h-6 text-primary/40"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path d="M22 2 V18 A4 4 0 0 1 18 22 H2" stroke="currentColor" strokeWidth="2" />
        <circle cx="16" cy="16" r="2" fill="currentColor" />
      </svg>

      {/* Card Content with safety padding */}
      <div className="relative z-10 pt-2 pb-2">{children}</div>
    </div>
  );
}

