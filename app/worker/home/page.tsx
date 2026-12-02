"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WorkerShell } from "@/components/layout/WorkerShell";
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MOCK_WORKERS } from "@/data/workers";
import { formatINR, formatDistance } from "@/lib/formatters";
import {
  Wallet,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Award,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Phone,
  Navigation,
  XCircle,
  RotateCcw,
  Sparkles,
  HeartHandshake,
  Check,
  Calendar,
} from "lucide-react";

type JobDispatchState = "incoming" | "accepted" | "declined" | "completed";

export const dynamic = "force-static";

export default function WorkerHomePage() {
  const worker = MOCK_WORKERS[0]; // Ramesh Kumar Sharma

  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [dispatchState, setDispatchState] = useState<JobDispatchState>("incoming");
  const [earningsToday, setEarningsToday] = useState<number>(worker.earningsToday);
  const [welfareBalance, setWelfareBalance] = useState<number>(worker.welfare.currentBalance);

  // Incoming job ticket data
  const incomingJob = {
    id: "disp-blr-8819",
    code: "DISP-8819-BLR",
    customerName: "Priya Nair",
    address: "Flat 402, Shanti Vihar, 12th Main, Indiranagar, Bengaluru",
    distanceKm: 1.4,
    serviceTitle: "Emergency MCB Main Line Tripping Resolution",
    serviceCategory: "Certified Electrician",
    scheduledFor: "Immediate (Within 45 mins)",
    urgency: "High Priority Emergency",
    compensation: {
      baseLabour: 640,
      travelAllowance: 80,
      welfareCredit: 48,
      workerTakeHome: 720,
    },
  };

  const handleAcceptJob = () => {
    setDispatchState("accepted");
  };

  const handleDeclineJob = () => {
    setDispatchState("declined");
  };

  const handleCompleteJob = () => {
    setDispatchState("completed");
    setEarningsToday((prev) => prev + incomingJob.compensation.workerTakeHome);
    setWelfareBalance((prev) => prev + incomingJob.compensation.welfareCredit);
  };

  const handleResetDemo = () => {
    setDispatchState("incoming");
  };

  return (
    <WorkerShell
      workerName={worker.name}
      isAvailable={isAvailable}
      onAvailabilityToggle={setIsAvailable}
      welfareBalance={welfareBalance}
    >
      <div className="space-y-6">
        {/* Availability Status Banner */}
        <div
          className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
            isAvailable
              ? "bg-verified-bg border-verified-border text-verified"
              : "bg-muted border-border text-muted-foreground"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`w-3 h-3 rounded-full ${
                isAvailable ? "bg-verified animate-pulse" : "bg-muted-foreground/50"
              }`}
            />
            <div>
              <span className="font-sans text-xs sm:text-sm font-bold block">
                {isAvailable
                  ? "You are Online & Eligible for Dispatches"
                  : "You are On Break (Offline)"}
              </span>
              <span className="text-[11px] opacity-85 block">
                {isAvailable
                  ? "Local Bengaluru Shramik cooperative hub is routing nearby requests."
                  : "Toggle on when you are ready to receive new client requests."}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <Switch
              checked={isAvailable}
              onCheckedChange={setIsAvailable}
              aria-label="Toggle Online Availability"
            />
          </div>
        </div>

        {/* 1. EARNINGS SUMMARY CARDS */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
              Earnings Summary (Direct Living Wage)
            </h2>
            <span className="text-[10px] text-primary font-semibold">
              80% Direct Split • Zero Commission
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Today */}
            <div className="bg-card rounded-2xl p-4 border border-border shadow-card space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Today&apos;s Earnings
              </span>
              <div className="font-display text-2xl font-bold text-foreground">
                {formatINR(earningsToday)}
              </div>
              <span className="text-[11px] text-verified font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 3 Jobs Settled
              </span>
            </div>

            {/* This Month */}
            <div className="bg-card rounded-2xl p-4 border border-border shadow-card space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                This Month (Nov 2026)
              </span>
              <div className="font-display text-2xl font-bold text-primary">
                {formatINR(worker.earningsThisMonth)}
              </div>
              <span className="text-[11px] text-muted-foreground">
                {worker.completedJobsCount} all-time jobs
              </span>
            </div>
          </div>
        </section>

        {/* 2. INCOMING JOB DISPATCH (WITH PRE-ACCEPTANCE COMPENSATION) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent" />
              Dispatch Queue
            </h2>
            {dispatchState !== "incoming" && (
              <button
                onClick={handleResetDemo}
                className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset Job Demo
              </button>
            )}
          </div>

          {dispatchState === "incoming" && (
            <div className="relative bg-card rounded-2xl p-5 border-2 border-primary/30 shadow-elevated space-y-4 animate-in fade-in">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
                      {incomingJob.urgency}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">{incomingJob.code}</span>
                  </div>
                  <h3 className="font-sans text-base font-bold text-foreground">
                    {incomingJob.serviceTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span>{incomingJob.address}</span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-xs font-semibold text-accent block">
                    {incomingJob.distanceKm} km away
                  </span>
                  <span className="text-[10px] text-muted-foreground block">
                    {incomingJob.scheduledFor}
                  </span>
                </div>
              </div>

              {/* MANDATORY PRE-ACCEPTANCE COMPENSATION BREAKDOWN */}
              <div className="p-4 rounded-xl bg-primary-light/60 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Guaranteed Worker Take-Home
                  </span>
                  <span className="font-display text-xl font-bold text-primary">
                    {formatINR(incomingJob.compensation.workerTakeHome)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-primary/20 text-muted-foreground">
                  <div>
                    <span>Base Labour:</span>
                    <span className="font-bold text-foreground block font-mono">
                      {formatINR(incomingJob.compensation.baseLabour)}
                    </span>
                  </div>
                  <div>
                    <span>Travel Fuel:</span>
                    <span className="font-bold text-foreground block font-mono">
                      {formatINR(incomingJob.compensation.travelAllowance)}
                    </span>
                  </div>
                  <div>
                    <span>Welfare Credit:</span>
                    <span className="font-bold text-accent block font-mono">
                      +{formatINR(incomingJob.compensation.welfareCredit)}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-muted-foreground italic pt-1">
                  Full pay guaranteed by Cooperative Escrow upon customer sign-off.
                </p>
              </div>

              {/* Action Buttons: Accept / Decline with 44px+ touch targets */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleDeclineJob}
                  className="min-h-[48px] text-muted-foreground hover:text-rejected hover:bg-rose-50 hover:border-rose-300"
                >
                  <XCircle className="w-4 h-4 mr-1.5" />
                  Decline (No Penalty)
                </Button>

                <Button
                  size="lg"
                  variant="primary"
                  onClick={handleAcceptJob}
                  className="min-h-[48px] font-bold shadow-card"
                >
                  <Check className="w-4 h-4 mr-1.5" />
                  Accept & En-Route
                </Button>
              </div>

              {/* Cooperative Bylaw Notice */}
              <p className="text-[10px] text-center text-muted-foreground">
                In accordance with Cooperative Bylaws, declining this job carries zero penalty or account rating demotion.
              </p>
            </div>
          )}

          {/* ACCEPTED STATE */}
          {dispatchState === "accepted" && (
            <div className="bg-card rounded-2xl p-5 border-2 border-verified-border shadow-elevated space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2 text-verified font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Job Accepted • You are En-Route</span>
                </div>
                <span className="text-xs font-mono font-bold text-primary">
                  Earn: {formatINR(incomingJob.compensation.workerTakeHome)}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="font-bold text-foreground">{incomingJob.customerName}</div>
                <div className="text-muted-foreground">{incomingJob.address}</div>
                <div className="text-[11px] text-accent font-semibold">{incomingJob.distanceKm} km • ETA 12 mins</div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <a
                  href={`tel:${worker.phone}`}
                  className="flex items-center justify-center gap-1.5 p-3 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold min-h-[44px]"
                >
                  <Phone className="w-4 h-4 text-primary" />
                  <span>Call Customer</span>
                </a>

                <Link
                  href="/customer/tracking"
                  className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-primary-light text-primary hover:bg-primary-light/80 text-xs font-semibold min-h-[44px]"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Open GPS Map</span>
                </Link>
              </div>

              <div className="pt-2">
                <Button
                  size="md"
                  variant="primary"
                  onClick={handleCompleteJob}
                  className="w-full min-h-[44px] bg-verified hover:bg-emerald-800 text-white font-bold"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Mark Work Completed & Settle
                </Button>
              </div>
            </div>
          )}

          {/* DECLINED STATE */}
          {dispatchState === "declined" && (
            <div className="bg-card rounded-2xl p-5 border border-border text-center space-y-3 animate-in fade-in">
              <div className="w-10 h-10 rounded-full bg-muted text-muted-foreground mx-auto flex items-center justify-center">
                <XCircle className="w-5 h-5" />
              </div>
              <h3 className="font-sans text-sm font-bold text-foreground">
                Dispatch Declined Without Penalty
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                The job ticket has been returned to the Indiranagar Cooperative Society queue for re-allocation to another available electrician.
              </p>
              <Button size="sm" variant="outline" onClick={handleResetDemo}>
                Restore Incoming Job Demo
              </Button>
            </div>
          )}

          {/* COMPLETED STATE */}
          {dispatchState === "completed" && (
            <div className="bg-card rounded-2xl p-5 border-2 border-verified-border text-center space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-full bg-verified-bg text-verified mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-sans text-base font-bold text-foreground">
                  Job Completed & Funds Credited!
                </h3>
                <p className="text-xs text-muted-foreground">
                  ₹720 credited to your bank account • ₹48 added to your Welfare Wallet.
                </p>
              </div>
              <Button size="sm" variant="primary" onClick={handleResetDemo}>
                Ready for Next Dispatch
              </Button>
            </div>
          )}
        </section>

        {/* 3. WELFARE WALLET GLIMPSE */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-accent" />
              Welfare Wallet Glimpse
            </h2>
            <Link
              href="/worker/passport"
              className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Full Passport <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="bg-gradient-to-br from-card to-accent-light/30 rounded-2xl p-5 border border-accent/20 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Accumulated Welfare Balance
                </span>
                <div className="font-display text-2xl font-bold text-foreground">
                  {formatINR(welfareBalance)}
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-verified-bg text-verified border border-verified-border">
                100% Protected
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-1 border-t border-border/80">
              <div className="p-2.5 rounded-xl bg-card border border-border/80">
                <span className="text-[10px] text-muted-foreground block">Health Insurance Cover</span>
                <span className="font-bold text-foreground font-mono">
                  {formatINR(worker.welfare.healthInsuranceCover)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-card border border-border/80">
                <span className="text-[10px] text-muted-foreground block">Pension Escrow Accrual</span>
                <span className="font-bold text-accent font-mono">
                  {formatINR(worker.welfare.pensionFundContribution)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
              <span className="flex items-center gap-1">
                <HeartHandshake className="w-3.5 h-3.5 text-accent" />
                Emergency Hardship Eligible
              </span>
              <span>Last Slice: {worker.welfare.lastContributionDate}</span>
            </div>
          </div>
        </section>

        {/* 4. DIGITAL SKILL PASSPORT SHORTCUT */}
        <section className="bg-card rounded-2xl p-5 border border-border shadow-card flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-xs shrink-0">
              DSP
            </div>
            <div>
              <h3 className="font-sans text-sm font-bold text-foreground">
                Digital Skill Passport
              </h3>
              <p className="text-xs text-muted-foreground">
                Attested by Bengaluru Shramik Sahakari Sangha • Valid till 2027
              </p>
            </div>
          </div>

          <Link href="/worker/passport">
            <Button size="sm" variant="outline" className="text-xs whitespace-nowrap min-h-[40px]">
              Open Passport <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </section>
      </div>
    </WorkerShell>
  );
}

