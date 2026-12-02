"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Flame, Users, AlertTriangle, TrendingUp, CheckCircle } from "lucide-react";

interface RegionalCluster {
  id: string;
  name: string;
  state: string;
  demandIntensity: "very-high" | "high" | "moderate" | "balanced";
  monthlyRequests: number;
  activeSocieties: number;
  fulfillmentRate: number; // percentage
  topShortage?: string;
  x: number;
  y: number;
  radius: number;
}

const REGIONAL_CLUSTERS: RegionalCluster[] = [
  {
    id: "reg-bengaluru",
    name: "Bengaluru Metropolitan Cluster",
    state: "Karnataka",
    demandIntensity: "very-high",
    monthlyRequests: 4820,
    activeSocieties: 4,
    fulfillmentRate: 91,
    topShortage: "Solar PV Technicians (-42%)",
    x: 48,
    y: 72,
    radius: 14,
  },
  {
    id: "reg-mumbai-pune",
    name: "Mumbai - Pune Industrial Corridor",
    state: "Maharashtra",
    demandIntensity: "very-high",
    monthlyRequests: 5940,
    activeSocieties: 6,
    fulfillmentRate: 88,
    topShortage: "Chiller / VRF HVAC Specialists (-29%)",
    x: 35,
    y: 56,
    radius: 16,
  },
  {
    id: "reg-delhi-ncr",
    name: "Delhi-NCR Shramik Federation",
    state: "Delhi & Haryana",
    demandIntensity: "high",
    monthlyRequests: 4120,
    activeSocieties: 5,
    fulfillmentRate: 86,
    topShortage: "EV Charger Earthing Experts (-54%)",
    x: 42,
    y: 28,
    radius: 15,
  },
  {
    id: "reg-kochi",
    name: "Kochi - Malabar Coast Guild",
    state: "Kerala",
    demandIntensity: "moderate",
    monthlyRequests: 1890,
    activeSocieties: 3,
    fulfillmentRate: 96,
    topShortage: "Advanced Waterproofing (-18%)",
    x: 44,
    y: 86,
    radius: 11,
  },
  {
    id: "reg-hyderabad",
    name: "Hyderabad Cyber-Hub Cooperative",
    state: "Telangana",
    demandIntensity: "high",
    monthlyRequests: 3200,
    activeSocieties: 3,
    fulfillmentRate: 92,
    topShortage: "High-Load Switchgear Triage",
    x: 52,
    y: 60,
    radius: 12,
  },
];

interface DemandHeatMapProps {
  className?: string;
  onSelectCluster?: (cluster: RegionalCluster) => void;
}

export function DemandHeatMap({ className, onSelectCluster }: DemandHeatMapProps) {
  const [selectedCluster, setSelectedCluster] = useState<RegionalCluster>(REGIONAL_CLUSTERS[0]);

  const handleSelect = (cluster: RegionalCluster) => {
    setSelectedCluster(cluster);
    onSelectCluster?.(cluster);
  };

  const getIntensityFill = (intensity: RegionalCluster["demandIntensity"]) => {
    switch (intensity) {
      case "very-high":
        return "#d95d39"; // Terracotta intense
      case "high":
        return "#f59e0b"; // Saffron
      case "moderate":
        return "#0f3830"; // Forest teal
      case "balanced":
        return "#10b981"; // Emerald
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-6",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
            <Flame className="w-4 h-4 text-accent" />
            National Federation Demand Heat Map
          </h3>
          <p className="text-xs text-muted-foreground">
            Geographic workforce density, service request surge volumes, and regional supply bottlenecks.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">Legend:</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent">
            <span className="w-2 h-2 rounded-full bg-accent" /> Severe Surge
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> High Demand
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" /> Steady Supply
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* SVG Regional Canvas */}
        <div className="lg:col-span-7 relative h-72 sm:h-80 w-full rounded-xl bg-[#f7f5ed] border border-border overflow-hidden p-2">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full"
            aria-label="SVG regional heatmap of India showing cooperative density"
          >
            <defs>
              <filter id="blur-heat" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
            </defs>

            {/* Stylized Contour Outlines of Indian Subcontinent Regions */}
            <path
              d="M 38 12 L 48 10 L 52 18 L 48 24 L 62 30 L 68 36 L 56 42 L 54 52 L 58 66 L 50 88 L 42 86 L 36 68 L 30 52 L 32 38 L 26 28 Z"
              fill="#ece7dc"
              stroke="#ded6c5"
              strokeWidth="0.8"
            />

            {/* Heat Clusters (Blurred Glow underlay) */}
            {REGIONAL_CLUSTERS.map((cl) => (
              <circle
                key={`glow-${cl.id}`}
                cx={cl.x}
                cy={cl.y}
                r={cl.radius + 4}
                fill={getIntensityFill(cl.demandIntensity)}
                opacity="0.3"
                filter="url(#blur-heat)"
              />
            ))}

            {/* Interactive Cluster Nodes */}
            {REGIONAL_CLUSTERS.map((cl) => {
              const isSelected = cl.id === selectedCluster.id;
              const fill = getIntensityFill(cl.demandIntensity);

              return (
                <g
                  key={cl.id}
                  onClick={() => handleSelect(cl)}
                  className="cursor-pointer transition-transform hover:scale-110"
                  tabIndex={0}
                  role="button"
                  aria-label={`Region ${cl.name}`}
                >
                  <circle
                    cx={cl.x}
                    cy={cl.y}
                    r={cl.radius}
                    fill={fill}
                    opacity="0.25"
                    stroke={fill}
                    strokeWidth={isSelected ? 1.5 : 0.75}
                    strokeDasharray={isSelected ? "none" : "1.5 1.5"}
                  />
                  <circle
                    cx={cl.x}
                    cy={cl.y}
                    r={isSelected ? 4 : 3}
                    fill={fill}
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                  <text
                    x={cl.x}
                    y={cl.y + cl.radius + 4}
                    textAnchor="middle"
                    fontSize="3.2"
                    fontWeight="bold"
                    fill="#1c2430"
                  >
                    {cl.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Cluster Details Panel */}
        <div className="lg:col-span-5 bg-background p-4 sm:p-5 rounded-xl border border-border space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
              Active Regional Cluster Detail
            </span>
            <h4 className="font-display text-lg font-bold text-foreground">
              {selectedCluster.name}
            </h4>
            <span className="text-xs text-muted-foreground">{selectedCluster.state} Federation Zone</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-card border border-border">
              <span className="text-muted-foreground text-[10px] block">Monthly Demand</span>
              <span className="font-display text-lg font-bold text-foreground">
                {selectedCluster.monthlyRequests.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-emerald-800 font-semibold block flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> +18.4% YoY
              </span>
            </div>

            <div className="p-3 rounded-lg bg-card border border-border">
              <span className="text-muted-foreground text-[10px] block">Fulfillment Rate</span>
              <span className="font-display text-lg font-bold text-primary">
                {selectedCluster.fulfillmentRate}%
              </span>
              <span className="text-[10px] text-muted-foreground block">
                {selectedCluster.activeSocieties} Member Societies
              </span>
            </div>
          </div>

          {selectedCluster.topShortage && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-300 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Critical Skill Shortage:</span>
                <p className="text-[11px] opacity-90">{selectedCluster.topShortage}</p>
              </div>
            </div>
          )}

          <div className="text-[11px] text-muted-foreground flex items-center justify-between pt-1 border-t border-border/60">
            <span>Data synced from 5 Cooperative Hubs</span>
            <span className="font-semibold text-primary">Live SLA: Normal</span>
          </div>
        </div>
      </div>
    </div>
  );
}

