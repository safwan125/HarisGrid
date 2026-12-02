"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Award, Wallet, ArrowLeft, ShieldCheck, HeartHandshake } from "lucide-react";

interface WorkerShellProps {
  children: React.ReactNode;
  workerName?: string;
  isAvailable?: boolean;
  onAvailabilityToggle?: (available: boolean) => void;
  welfareBalance?: number;
}

export function WorkerShell({
  children,
  workerName = "Ramesh Kumar Sharma",
  isAvailable = true,
  onAvailabilityToggle,
  welfareBalance = 34850,
}: WorkerShellProps) {
  const pathname = usePathname();
  const [availableState, setAvailableState] = useState(isAvailable);

  const handleToggle = (checked: boolean) => {
    setAvailableState(checked);
    onAvailabilityToggle?.(checked);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col antialiased">
      {/* Top Bar for Worker */}
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-border shadow-subtle px-4 py-3">
        <div className="max-w-md md:max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo size="sm" variant="icon" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-sm text-foreground truncate max-w-[140px] sm:max-w-xs">
                  {workerName}
                </span>
                <span className="w-2 h-2 rounded-full bg-verified" title="Active member" />
              </div>
              <span className="text-[10px] text-muted-foreground block">
                Bengaluru Shramik Sahakari
              </span>
            </div>
          </div>

          {/* Quick Availability Switch in Header */}
          <div className="flex items-center gap-2 bg-muted/60 p-1.5 px-2.5 rounded-full border border-border">
            <span
              className={cn(
                "text-[11px] font-bold uppercase tracking-wider",
                availableState ? "text-verified" : "text-muted-foreground"
              )}
            >
              {availableState ? "Online" : "Resting"}
            </span>
            <Switch
              checked={availableState}
              onCheckedChange={handleToggle}
              aria-label="Worker Duty Availability Toggle"
            />
          </div>
        </div>
      </header>

      {/* Secondary Fast-Stats Subheader on Desktop */}
      <div className="bg-card border-b border-border/80 px-4 py-2 hidden sm:block">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <Link
              href="/worker/home"
              className={cn(
                "font-semibold py-1 px-2.5 rounded-lg transition-colors",
                pathname === "/worker/home"
                  ? "bg-primary-light text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Earnings & Jobs
            </Link>
            <Link
              href="/worker/passport"
              className={cn(
                "font-semibold py-1 px-2.5 rounded-lg transition-colors flex items-center gap-1",
                pathname === "/worker/passport"
                  ? "bg-primary-light text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Award className="w-3.5 h-3.5" />
              Skill Passport
            </Link>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground">
            <span className="flex items-center gap-1 text-accent font-semibold">
              <Wallet className="w-3.5 h-3.5" /> Welfare Wallet: ₹{welfareBalance.toLocaleString("en-IN")}
            </span>
            <span>•</span>
            <Link href="/" className="hover:underline text-[11px]">
              Customer App
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-md md:max-w-4xl w-full mx-auto px-4 py-5 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Tab Bar */}
      <MobileTabBar role="worker" />
    </div>
  );
}

