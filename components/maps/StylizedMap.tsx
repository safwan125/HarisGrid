"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { WorkerProfile } from "@/types";
import { MapPin, Navigation, UserCheck, ShieldCheck, CheckCircle2 } from "lucide-react";

interface StylizedMapProps {
  workers?: WorkerProfile[];
  selectedWorkerId?: string;
  onSelectWorker?: (worker: WorkerProfile) => void;
  customerCoords?: { x: number; y: number; label?: string };
  workerTrackingCoords?: { x: number; y: number; label?: string; etaMinutes?: number };
  className?: string;
  height?: number | string;
}

export function StylizedMap({
  workers = [],
  selectedWorkerId,
  onSelectWorker,
  customerCoords = { x: 50, y: 50, label: "Your Location (Indiranagar)" },
  workerTrackingCoords,
  className,
  height = 360,
}: StylizedMapProps) {
  const [hoveredWorker, setHoveredWorker] = useState<WorkerProfile | null>(null);

  // Deterministic map coordinates for mock workers
  const workerCoords = [
    { x: 38, y: 42, seed: 1 },
    { x: 62, y: 35, seed: 2 },
    { x: 32, y: 68, seed: 3 },
    { x: 74, y: 65, seed: 4 },
    { x: 45, y: 78, seed: 5 },
  ];

  return (
    <div
      className={cn(
        "relative w-full rounded-2xl overflow-hidden border border-border bg-[#f4f2eb] shadow-card select-none",
        className
      )}
      style={{ height }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full"
        aria-label="Stylized city grid map showing nearby verified cooperative workers"
      >
        <defs>
          {/* Subtle street tile pattern */}
          <pattern id="street-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#e5dfd3"
              strokeWidth="0.8"
            />
          </pattern>

          {/* Radar Ping Gradient */}
          <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d95d39" stopOpacity="0.3" />
            <stop offset="70%" stopColor="#d95d39" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#d95d39" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Base Grid Background */}
        <rect width="100" height="100" fill="#f8f6f0" />
        <rect width="100" height="100" fill="url(#street-grid)" />

        {/* Arterial Indian Metro Avenues (SVG Roads) */}
        {/* Ring Road 1 */}
        <path
          d="M -10 30 Q 30 15 50 35 T 110 25"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.5"
        />
        <path
          d="M -10 30 Q 30 15 50 35 T 110 25"
          fill="none"
          stroke="#ded6c5"
          strokeWidth="0.8"
          strokeDasharray="1 2"
        />

        {/* Main 100ft Road */}
        <path
          d="M 25 -10 L 25 110"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
        />
        <path
          d="M 25 -10 L 25 110"
          fill="none"
          stroke="#ded6c5"
          strokeWidth="0.8"
          strokeDasharray="1 2"
        />

        {/* Metro line viaduct */}
        <path
          d="M -10 52 L 110 52"
          fill="none"
          stroke="#0f3830"
          strokeWidth="0.6"
          strokeDasharray="2 2"
          opacity="0.4"
        />

        {/* Secondary Diagonal Crossroad */}
        <path
          d="M -10 80 Q 40 70 65 50 T 110 20"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.8"
        />

        {/* Radial Radar Waves from Customer Location */}
        <circle
          cx={customerCoords.x}
          cy={customerCoords.y}
          r="14"
          fill="url(#radar-glow)"
          className="animate-pulse"
        />
        <circle
          cx={customerCoords.x}
          cy={customerCoords.y}
          r="24"
          fill="none"
          stroke="#d95d39"
          strokeWidth="0.4"
          strokeDasharray="1 2"
          opacity="0.4"
        />
        <circle
          cx={customerCoords.x}
          cy={customerCoords.y}
          r="38"
          fill="none"
          stroke="#0f3830"
          strokeWidth="0.3"
          strokeDasharray="1 3"
          opacity="0.25"
        />

        {/* Live Tracking Path (if travelling) */}
        {workerTrackingCoords && (
          <>
            <path
              d={`M ${workerTrackingCoords.x} ${workerTrackingCoords.y} Q 45 42 ${customerCoords.x} ${customerCoords.y}`}
              fill="none"
              stroke="#0f3830"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
            {/* Travelling Worker Pin */}
            <circle
              cx={workerTrackingCoords.x}
              cy={workerTrackingCoords.y}
              r="2.5"
              fill="#0f3830"
              className="animate-bounce"
            />
          </>
        )}
      </svg>

      {/* Customer Location Pin (HTML Overlay for crisp interaction) */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-10"
        style={{ left: `${customerCoords.x}%`, top: `${customerCoords.y}%` }}
      >
        <div className="w-7 h-7 rounded-full bg-accent text-white flex items-center justify-center shadow-elevated border-2 border-white animate-bounce">
          <MapPin className="w-4 h-4 fill-white" />
        </div>
        <span className="mt-1 px-2 py-0.5 rounded-full bg-foreground text-background text-[10px] font-bold shadow-sm whitespace-nowrap">
          {customerCoords.label || "Customer Site"}
        </span>
      </div>

      {/* Travelling Worker Marker (Live Tracking Mode) */}
      {workerTrackingCoords && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-20"
          style={{ left: `${workerTrackingCoords.x}%`, top: `${workerTrackingCoords.y}%` }}
        >
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-elevated border-2 border-white">
            <Navigation className="w-4 h-4 fill-current transform rotate-45" />
          </div>
          <span className="mt-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold shadow-sm whitespace-nowrap">
            {workerTrackingCoords.label || "Technician En-Route"} (ETA {workerTrackingCoords.etaMinutes ?? 12}m)
          </span>
        </div>
      )}

      {/* Nearby Worker Pins (Interactive Discovery Mode) */}
      {!workerTrackingCoords &&
        workers.map((worker, index) => {
          const coords = workerCoords[index % workerCoords.length];
          const isSelected = worker.id === selectedWorkerId;

          return (
            <button
              key={worker.id}
              onClick={() => onSelectWorker?.(worker)}
              onMouseEnter={() => setHoveredWorker(worker)}
              onMouseLeave={() => setHoveredWorker(null)}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform hover:scale-115 focus-visible:outline-none z-10 cursor-pointer p-1",
                isSelected && "scale-120 z-20"
              )}
              style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
              aria-label={`Select worker ${worker.name}`}
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shadow-card border-2 transition-colors",
                  isSelected
                    ? "bg-primary text-white border-white ring-4 ring-primary/20"
                    : "bg-white text-primary border-primary hover:bg-primary hover:text-white"
                )}
              >
                <UserCheck className="w-4 h-4" />
              </div>
              <span className="mt-1 px-2 py-0.5 rounded-md bg-white/95 border border-border text-[10px] font-bold text-foreground shadow-xs whitespace-nowrap">
                {worker.name.split(" ")[0]} • {worker.distanceKm}km
              </span>
            </button>
          );
        })}

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-border shadow-subtle text-[10px] text-muted-foreground flex items-center gap-3">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-accent" /> You
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-primary" /> Verified Cooperative Worker
        </span>
        <span className="font-semibold text-primary">GPS Radius: 5.0 km</span>
      </div>
    </div>
  );
}

