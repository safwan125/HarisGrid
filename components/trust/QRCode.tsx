import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { ShieldCheck, Lock } from "lucide-react";

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
  showPrivacyNote?: boolean;
}

export function QRCode({
  value,
  size = 180,
  className,
  showPrivacyNote = true,
}: QRCodeProps) {
  // Generate a deterministic 25x25 QR matrix pattern based on input string value
  // Includes true standard QR finder patterns at (0,0), (18,0), (0,18)
  const matrix = useMemo(() => {
    const N = 25;
    const grid: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));

    // Helper to draw standard 7x7 Finder Pattern with 1px separator
    const drawFinder = (startX: number, startY: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (isBorder || isCenter) {
            grid[startY + r][startX + c] = true;
          }
        }
      }
    };

    // Draw Top-Left, Top-Right, Bottom-Left Finder Patterns
    drawFinder(0, 0);
    drawFinder(18, 0);
    drawFinder(0, 18);

    // Draw Timing Patterns
    for (let i = 8; i < 17; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Draw Alignment Pattern at (16, 16) - 5x5
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4;
        const isCenter = r === 2 && c === 2;
        if (isBorder || isCenter) {
          grid[16 + r][16 + c] = true;
        }
      }
    }

    // Fill data cells deterministically using simple hash algorithm
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        // Skip finder areas
        const inTL = r < 8 && c < 8;
        const inTR = r < 8 && c >= 17;
        const inBL = r >= 17 && c < 8;
        const inTiming = r === 6 || c === 6;
        const inAlignment = r >= 16 && r <= 20 && c >= 16 && c <= 20;

        if (!inTL && !inTR && !inBL && !inTiming && !inAlignment) {
          // Pseudo-random bit from hash and coordinates
          const pseudoBit = Math.abs((hash ^ (r * 31 + c * 17) ^ (r * c)) % 7) > 2;
          grid[r][c] = pseudoBit;
        }
      }
    }

    return grid;
  }, [value]);

  return (
    <div className={cn("flex flex-col items-center space-y-3", className)}>
      {/* QR Code Container */}
      <div
        className="relative p-3 rounded-xl bg-white border border-border shadow-subtle inline-block"
        style={{ width: size + 24, height: size + 24 }}
      >
        <svg
          viewBox="0 0 25 25"
          className="w-full h-full"
          shapeRendering="crispEdges"
          aria-label={`QR Code for ${value}`}
          role="img"
        >
          {/* Background */}
          <rect width="25" height="25" fill="#ffffff" />

          {/* Matrix Cells */}
          {matrix.map((row, r) =>
            row.map((cell, c) =>
              cell ? (
                <rect
                  key={`${r}-${c}`}
                  x={c}
                  y={r}
                  width="1"
                  height="1"
                  fill="#0f3830"
                />
              ) : null
            )
          )}
        </svg>

        {/* Center Cooperative Shield Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-8 h-8 rounded-full bg-white p-1 shadow-sm border border-primary/20 flex items-center justify-center text-primary">
            <ShieldCheck className="w-5 h-5 text-accent" />
          </div>
        </div>
      </div>

      {/* MANDATORY PRIVACY DISCLAIMER */}
      {showPrivacyNote && (
        <div className="flex items-start gap-2 max-w-xs text-center text-[11px] text-muted-foreground leading-snug">
          <Lock className="w-3.5 h-3.5 shrink-0 text-primary mt-0.5" />
          <span>
            <strong>Privacy Note:</strong> This QR opens an attestable verification status page on the cooperative ledger,
            <strong> not private identity documents</strong>.
          </span>
        </div>
      )}
    </div>
  );
}

