"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MOCK_SKILL_GAPS } from "@/data/societies";
import { cn } from "@/lib/utils";

interface SkillGapChartProps {
  className?: string;
}

export function SkillGapChart({ className }: SkillGapChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = MOCK_SKILL_GAPS.map((gap) => ({
    name: gap.trade.split("&")[0].trim().replace("Technicians", "Tech"),
    fullTrade: gap.trade,
    demandGrowth: gap.demandGrowth,
    shortage: gap.shortagePercentage,
    recommendedTraining: gap.recommendedTraining,
    urgency: gap.urgency,
  }));

  if (!mounted) {
    return (
      <div className={cn("h-72 w-full rounded-xl bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground", className)}>
        Loading skill gap telemetry...
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-3", className)}>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={chartData}
            margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e4dfd5" horizontal={false} />
            <XAxis
              type="number"
              unit="%"
              tick={{ fill: "#5a6575", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#e4dfd5" }}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: "#1c2430", fontSize: 11, fontWeight: 600 }}
              tickLine={false}
              axisLine={{ stroke: "#e4dfd5" }}
              width={140}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-xl border border-border bg-card p-3 shadow-elevated text-xs space-y-1.5 max-w-xs">
                      <p className="font-bold text-foreground">{data.fullTrade}</p>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Demand Growth:</span>
                        <span className="font-bold text-primary">+{data.demandGrowth}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Current Shortage:</span>
                        <span className="font-bold text-accent">-{data.shortage}%</span>
                      </div>
                      <div className="pt-1 border-t border-border/80">
                        <span className="text-[10px] uppercase font-bold text-accent block">
                          Recommended Training:
                        </span>
                        <p className="text-[11px] text-foreground">{data.recommendedTraining}</p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="demandGrowth"
              name="Demand Surge %"
              fill="#0f3830"
              radius={[0, 4, 4, 0]}
            />
            <Bar
              dataKey="shortage"
              name="Supply Shortage %"
              fill="#d95d39"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary" /> Demand Surge (%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-accent" /> Supply Shortage (%)
        </span>
      </div>
    </div>
  );
}

