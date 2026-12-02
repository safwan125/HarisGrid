"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { BookingStatus, StatusStepInfo } from "@/types";
import { Check, ChevronRight, ChevronLeft, RotateCcw, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const ALL_STATUSES: { status: BookingStatus; label: string; desc: string }[] = [
  {
    status: "request_submitted",
    label: "Request Submitted",
    desc: "Service details submitted & initial pre-authorization verified.",
  },
  {
    status: "finding_workers",
    label: "Finding Workers",
    desc: "Matching against certified local cooperative society members.",
  },
  {
    status: "worker_notified",
    label: "Worker Notified",
    desc: "Dispatched to candidate with transparent wage compensation preview.",
  },
  {
    status: "worker_accepted",
    label: "Worker Accepted",
    desc: "Worker consented and confirmed arrival itinerary.",
  },
  {
    status: "worker_travelling",
    label: "Worker Travelling",
    desc: "Technician en-route to site with calibrated tools.",
  },
  {
    status: "worker_arrived",
    label: "Worker Arrived",
    desc: "Technician checked in at site entrance; safety verification complete.",
  },
  {
    status: "service_started",
    label: "Service Started",
    desc: "Diagnosis & repair execution actively underway under cooperative SLA.",
  },
  {
    status: "service_completed",
    label: "Service Completed",
    desc: "Work finished; customer inspection & work order sign-off done.",
  },
  {
    status: "payment_settled",
    label: "Payment Settled",
    desc: "Payment distributed: 80% worker, 10% society, 6% welfare wallet, 4% platform.",
  },
];

interface BookingStatusStepperProps {
  currentStatus: BookingStatus;
  onStatusChange?: (newStatus: BookingStatus) => void;
  className?: string;
  showDemoControl?: boolean;
}

export function BookingStatusStepper({
  currentStatus,
  onStatusChange,
  className,
  showDemoControl = true,
}: BookingStatusStepperProps) {
  const currentIndex = ALL_STATUSES.findIndex((s) => s.status === currentStatus);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  const handleNext = () => {
    if (safeIndex < ALL_STATUSES.length - 1 && onStatusChange) {
      onStatusChange(ALL_STATUSES[safeIndex + 1].status);
    }
  };

  const handlePrev = () => {
    if (safeIndex > 0 && onStatusChange) {
      onStatusChange(ALL_STATUSES[safeIndex - 1].status);
    }
  };

  const handleReset = () => {
    if (onStatusChange) {
      onStatusChange(ALL_STATUSES[0].status);
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Interactive Demo Advancer Bar */}
      {showDemoControl && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-300 text-xs text-foreground">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
            <span className="font-bold text-foreground">Interactive Demo Stepper:</span>
            <span className="text-muted-foreground hidden sm:inline">
              Step {safeIndex + 1} of 9 ({ALL_STATUSES[safeIndex].label})
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="h-8 px-2.5 text-xs"
              aria-label="Previous status step"
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" />
              Prev
            </Button>

            <Button
              size="sm"
              variant="primary"
              onClick={handleNext}
              disabled={safeIndex === ALL_STATUSES.length - 1}
              className="h-8 px-3 text-xs"
              aria-label="Advance next status step"
            >
              Advance Step
              <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
              aria-label="Reset stepper to step 1"
            >
              <RotateCcw className="w-3 h-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Nine Status Timeline */}
      <div className="space-y-4">
        {ALL_STATUSES.map((step, idx) => {
          const isCompleted = idx < safeIndex;
          const isCurrent = idx === safeIndex;
          const isUpcoming = idx > safeIndex;

          return (
            <div key={step.status} className="relative flex items-start gap-4 group">
              {/* Vertical connector line */}
              {idx < ALL_STATUSES.length - 1 && (
                <div
                  className={cn(
                    "absolute left-4 top-8 -bottom-4 w-0.5 -ml-[1px] transition-colors duration-300",
                    isCompleted ? "bg-verified" : "bg-border"
                  )}
                  aria-hidden="true"
                />
              )}

              {/* Status Circle Icon */}
              <div
                className={cn(
                  "relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 text-xs font-bold transition-all shrink-0",
                  isCompleted && "bg-verified border-verified text-white",
                  isCurrent &&
                    "bg-card border-primary text-primary shadow-subtle ring-4 ring-primary-light animate-pulse",
                  isUpcoming && "bg-card border-border text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : isCurrent ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Status Text & Card */}
              <div
                className={cn(
                  "flex-1 pb-4 transition-all",
                  isCurrent && "scale-[1.01]"
                )}
              >
                <div
                  className={cn(
                    "p-3 rounded-xl border transition-all",
                    isCurrent
                      ? "bg-primary-light/50 border-primary/30 shadow-subtle"
                      : isCompleted
                      ? "bg-card border-border/80"
                      : "bg-muted/30 border-transparent opacity-60"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <h4
                      className={cn(
                        "font-sans text-xs sm:text-sm font-bold",
                        isCurrent ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {idx + 1}. {step.label}
                    </h4>

                    {isCurrent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary text-primary-foreground uppercase tracking-wider">
                        Active State
                      </span>
                    )}
                    {isCompleted && (
                      <span className="text-[10px] font-semibold text-verified flex items-center gap-1">
                        Completed
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

