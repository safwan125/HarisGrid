"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { MOCK_SOCIETIES } from "@/data/societies";
import { cn } from "@/lib/utils";

interface SocietyComparisonChartProps {
  className?: string;
  metric?: "workers" | "dispatches" | "satisfaction";
}

export function SocietyComparisonChart({
  className,
  metric = "dispatches",
}: SocietyComparisonChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = MOCK_SOCIETIES.map((soc) => ({
    name: soc.name.split(" ")[0],
    fullName: soc.name,
    activeWorkers: soc.activeWorkers,
    dispatches: soc.dispatchesThisMonth,
    rating: soc.averageSatisfaction,
    welfareFundLakhs: Number((soc.totalWelfareFund / 100000).toFixed(1)),
  }));

  if (!mounted) {
    return (
      <div className={cn("h-72 w-full rounded-xl bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground", className)}>
        Loading society metrics...
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-3", className)}>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e4dfd5" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#5a6575", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#e4dfd5" }}
            />
            <YAxis
              tick={{ fill: "#5a6575", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#e4dfd5" }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-xl border border-border bg-card p-3 shadow-elevated text-xs space-y-1">
                      <p className="font-bold text-foreground">{data.fullName}</p>
                      <p className="text-primary font-semibold">
                        Monthly Dispatches: {data.dispatches.toLocaleString("en-IN")}
                      </p>
                      <p className="text-muted-foreground">Active Technicians: {data.activeWorkers}</p>
                      <p className="text-accent font-medium">Coop Rating: ★ {data.rating}</p>
                      <p className="text-emerald-800">Welfare Fund: ₹{data.welfareFundLakhs} Lakhs</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="dispatches"
              name="Monthly Dispatches"
              fill="#0f3830"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="activeWorkers"
              name="Active Members"
              fill="#d95d39"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary" /> Monthly Dispatches
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-accent" /> Active Members
        </span>
      </div>
    </div>
  );
}

