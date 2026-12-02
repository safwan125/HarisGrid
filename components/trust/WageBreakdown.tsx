import React from "react";
import { cn } from "@/lib/utils";
import { WageBreakdown as WageBreakdownType } from "@/types";
import { formatINR } from "@/lib/formatters";
import { Info, UserCheck, Building2, HeartHandshake, Laptop, Receipt } from "lucide-react";

interface WageBreakdownProps {
  breakdown: WageBreakdownType;
  className?: string;
  variant?: "full" | "compact";
  showPercentagesBar?: boolean;
}

export function WageBreakdown({
  breakdown,
  className,
  variant = "full",
  showPercentagesBar = true,
}: WageBreakdownProps) {
  const {
    baseLabour,
    travelAllowance,
    cooperativeContribution,
    workerWelfare,
    platformMaintenance,
    taxGst,
    totalPayable,
    percentages,
  } = breakdown;

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-4",
        className
      )}
    >
      {/* Header & Mandatory Label */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <h3 className="font-display text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary" />
            Transparent Cooperative Wage Split
          </h3>
          <p className="text-xs text-muted-foreground">
            Zero hidden commission. Every rupee is accounted for and distributed directly.
          </p>
        </div>
        {/* MANDATORY EXPLICIT LABEL */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-900 border border-amber-300 text-[11px] font-semibold self-start sm:self-auto">
          <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>illustrative, configurable</span>
        </div>
      </div>

      {/* Visual Proportional Split Bar */}
      {showPercentagesBar && (
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
            <span>Direct Worker ({percentages.workerShare}%)</span>
            <span>Coop Operations ({percentages.coopShare}%)</span>
            <span>Welfare Wallet ({percentages.welfareShare}%)</span>
            <span>Platform ({percentages.platformShare}%)</span>
          </div>
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-muted p-0.5 border border-border">
            <div
              style={{ width: `${percentages.workerShare}%` }}
              className="bg-verified rounded-l-full transition-all duration-300"
              title={`Direct to Worker: ${percentages.workerShare}%`}
            />
            <div
              style={{ width: `${percentages.coopShare}%` }}
              className="bg-primary transition-all duration-300"
              title={`Cooperative Society Fund: ${percentages.coopShare}%`}
            />
            <div
              style={{ width: `${percentages.welfareShare}%` }}
              className="bg-accent transition-all duration-300"
              title={`Worker Welfare Wallet: ${percentages.welfareShare}%`}
            />
            <div
              style={{ width: `${percentages.platformShare}%` }}
              className="bg-slate-400 rounded-r-full transition-all duration-300"
              title={`Software Maintenance: ${percentages.platformShare}%`}
            />
          </div>
        </div>
      )}

      {/* Itemized Rows */}
      <div className="space-y-2.5 text-xs sm:text-sm divide-y divide-border/60">
        {/* 1. Base Labour */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-verified-bg text-verified flex items-center justify-center">
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-foreground">Direct Worker Labour</span>
              <span className="text-[11px] text-muted-foreground block">
                Paid directly into worker verified account
              </span>
            </div>
          </div>
          <span className="font-mono font-bold text-foreground">{formatINR(baseLabour)}</span>
        </div>

        {/* 2. Travel Allowance */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-muted text-muted-foreground flex items-center justify-center">
              <span>🚗</span>
            </div>
            <div>
              <span className="font-medium text-foreground">Travel & Tool Allowance</span>
              <span className="text-[11px] text-muted-foreground block">
                Compensates distance & fuel based on GPS radius
              </span>
            </div>
          </div>
          <span className="font-mono font-semibold text-foreground">{formatINR(travelAllowance)}</span>
        </div>

        {/* 3. Cooperative Contribution */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-primary-light text-primary flex items-center justify-center">
              <Building2 className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-medium text-foreground">Cooperative Society Operations</span>
              <span className="text-[11px] text-muted-foreground block">
                Local verification desk, tool bank, and dispute mediation
              </span>
            </div>
          </div>
          <span className="font-mono font-semibold text-foreground">{formatINR(cooperativeContribution)}</span>
        </div>

        {/* 4. Worker Welfare Wallet */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-accent-light text-accent flex items-center justify-center">
              <HeartHandshake className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-accent">Worker Welfare Wallet</span>
              <span className="text-[11px] text-muted-foreground block">
                Health cover, family maternity benefits & pension escrow
              </span>
            </div>
          </div>
          <span className="font-mono font-bold text-accent">{formatINR(workerWelfare)}</span>
        </div>

        {/* 5. Platform Maintenance */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-muted text-muted-foreground flex items-center justify-center">
              <Laptop className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-medium text-foreground">Platform Infrastructure</span>
              <span className="text-[11px] text-muted-foreground block">
                Federation server hosting, SMS dispatch gateway & open-source upkeep
              </span>
            </div>
          </div>
          <span className="font-mono font-semibold text-foreground">{formatINR(platformMaintenance)}</span>
        </div>

        {/* 6. Taxes (GST) */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-muted text-muted-foreground flex items-center justify-center">
              <span>🧾</span>
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Statutory GST (18%)</span>
              <span className="text-[11px] text-muted-foreground block">
                Government tax with input tax credit invoice
              </span>
            </div>
          </div>
          <span className="font-mono text-muted-foreground">{formatINR(taxGst)}</span>
        </div>
      </div>

      {/* Total Settled */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-primary-light border border-primary/20 mt-4">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-primary">
            Total Customer Payable
          </span>
          <span className="text-[11px] text-muted-foreground block">
            Inclusive of all cooperative protections & taxes
          </span>
        </div>
        <div className="text-right">
          <span className="font-display text-2xl font-bold text-primary">
            {formatINR(totalPayable)}
          </span>
        </div>
      </div>
    </div>
  );
}

