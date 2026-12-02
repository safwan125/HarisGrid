import React from "react";
import { cn } from "@/lib/utils";
import { CandidateWorker } from "@/types";
import { CheckCircle2, ShieldCheck, HeartHandshake, AlertCircle, Compass, Sparkles } from "lucide-react";

interface AIMatchExplanationProps {
  candidate: CandidateWorker;
  className?: string;
}

export function AIMatchExplanation({
  candidate,
  className,
}: AIMatchExplanationProps) {
  const { matchReasons, workerConsentGiven, distanceKm, activeWorkload, rating } = candidate;

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-subtle space-y-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-border/80">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary-light text-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground">
              Explainable AI Match Rationale
            </h4>
            <span className="text-[10px] text-muted-foreground block">
              Transparent Multi-Factor Allocation (No Opaque Algorithm)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
          <span>Match Fit: {candidate.matchScore}%</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2 rounded-lg bg-background border border-border">
          <span className="text-[10px] text-muted-foreground block">Travel Distance</span>
          <span className="font-bold text-foreground font-mono">{distanceKm} km</span>
        </div>
        <div className="p-2 rounded-lg bg-background border border-border">
          <span className="text-[10px] text-muted-foreground block">Coop Rating</span>
          <span className="font-bold text-foreground font-mono">★ {rating.toFixed(2)}</span>
        </div>
        <div className="p-2 rounded-lg bg-background border border-border">
          <span className="text-[10px] text-muted-foreground block">Workload Today</span>
          <span className="font-bold text-foreground font-mono">{activeWorkload} active</span>
        </div>
      </div>

      {/* Reasons List */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
          Why this worker was recommended:
        </span>
        <ul className="space-y-1.5 text-xs text-foreground/90">
          {matchReasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-verified shrink-0 mt-0.5" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* MANDATORY WORKER CONSENT NOTICE */}
      <div
        className={cn(
          "p-3 rounded-xl border flex items-start gap-2.5 text-xs",
          workerConsentGiven
            ? "bg-verified-bg border-verified-border text-verified"
            : "bg-amber-500/10 border-amber-300 text-amber-900"
        )}
      >
        <HeartHandshake className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold block">
            {workerConsentGiven
              ? "Worker Consent Confirmed"
              : "Mandatory Worker Consent Required"}
          </span>
          <p className="text-[11px] opacity-90 leading-relaxed">
            {workerConsentGiven
              ? "The technician has reviewed the job scope and compensation breakdown and consented to dispatch."
              : "Cooperative bylaws strictly prohibit forced algorithmic dispatch. The worker retains full autonomy to accept or decline without punitive penalty."}
          </p>
        </div>
      </div>
    </div>
  );
}

