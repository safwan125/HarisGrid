"use client";

import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/formatters";

interface WelfareDistributionChartProps {
  totalWelfareFund?: number;
  className?: string;
}

const WELFARE_SLICES = [
  { name: "Family Health & Hospital Cover", value: 45, color: "#0f3830" },
  { name: "Pension & Retirement Escrow", value: 30, color: "#d95d39" },
  { name: "Emergency Hardship & Disability Fund", value: 15, color: "#f59e0b" },
  { name: "Advanced Skill Certification Subsidies", value: 10, color: "#0b6848" },
];

export function WelfareDistributionChart({
  totalWelfareFund = 10045000, // Total across all cooperatives ₹1.00 Crore+
  className,
}: WelfareDistributionChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={cn("h-64 w-full rounded-xl bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground", className)}>
        Loading welfare allocations...
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="relative h-60 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={WELFARE_SLICES}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
            >
              {WELFARE_SLICES.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const estimatedAmt = (totalWelfareFund * data.value) / 100;
                  return (
                    <div className="rounded-xl border border-border bg-card p-3 shadow-elevated text-xs space-y-1">
                      <p className="font-bold text-foreground">{data.name}</p>
                      <p className="text-primary font-bold">
                        {data.value}% of Fund ({formatINR(estimatedAmt)})
                      </p>
                      <p className="text-muted-foreground text-[10px]">
                        Governed by Democratic Worker Welfare Committee
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Total Callout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Total Fund
          </span>
          <span className="font-display text-lg font-bold text-primary">
            {formatINR(totalWelfareFund)}
          </span>
          <span className="text-[9px] text-emerald-800 font-semibold">100% Solvent</span>
        </div>
      </div>

      {/* Legend Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {WELFARE_SLICES.map((slice) => (
          <div key={slice.name} className="flex items-center gap-2 p-1.5 rounded-lg bg-background border border-border/70">
            <span
              className="w-3 h-3 rounded shrink-0"
              style={{ backgroundColor: slice.color }}
            />
            <div className="flex-1 truncate">
              <span className="text-foreground font-medium block truncate">{slice.name}</span>
              <span className="text-[10px] text-muted-foreground font-semibold">{slice.value}% Share</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

