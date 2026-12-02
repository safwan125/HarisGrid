"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DemandHeatMap } from "@/components/maps/DemandHeatMap";
import { SocietyComparisonChart } from "@/components/charts/SocietyComparisonChart";
import { WelfareDistributionChart } from "@/components/charts/WelfareDistributionChart";
import { SkillGapChart } from "@/components/charts/SkillGapChart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MOCK_POLICY_PROPOSALS, MOCK_SKILL_GAPS } from "@/data/societies";
import { FederationPolicyProposal } from "@/types";
import { formatINR } from "@/lib/formatters";
import {
  BarChart3,
  Flame,
  ShieldCheck,
  TrendingUp,
  Award,
  Users,
  CheckCircle2,
  Calendar,
  Building2,
  AlertTriangle,
  FileCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-static";

export default function FederationOverviewPage() {
  const [policies, setPolicies] = useState<FederationPolicyProposal[]>(MOCK_POLICY_PROPOSALS);
  const [ratifiedNotice, setRatifiedNotice] = useState<string | null>(null);

  const handleRatifyPolicy = (policyId: string) => {
    setPolicies((prev) =>
      prev.map((p) =>
        p.id === policyId
          ? { ...p, status: "Ratified" as const }
          : p
      )
    );
    const policy = policies.find((p) => p.id === policyId);
    setRatifiedNotice(`Policy "${policy?.title}" officially RATIFIED by Federation Directorate.`);
    setTimeout(() => setRatifiedNotice(null), 4000);
  };

  return (
    <DashboardShell activeSociety="Central Federation Directorate (New Delhi)" portalRole="federation">
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Top Header & Strategic Ethos */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border shadow-card">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-accent">
                Democratic Governance & Labour Intelligence
              </span>
              <span className="w-2 h-2 rounded-full bg-verified" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              National Federation Overview
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Workforce intelligence, regional demand forecasting, democratic policy ratification, and welfare solvency.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-3 rounded-xl bg-primary-light border border-primary/20 text-center">
              <span className="text-[10px] text-primary uppercase font-bold block">
                Total Solvency
              </span>
              <span className="font-display text-xl font-bold text-primary">
                ₹1.00 Cr+
              </span>
            </div>
          </div>
        </div>

        {/* Ratification Notification Banner */}
        {ratifiedNotice && (
          <div className="p-4 rounded-xl bg-verified-bg border border-verified-border text-xs text-verified font-bold flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {ratifiedNotice}
            </span>
          </div>
        )}

        {/* 1. NETWORK KEY PERFORMANCE INDICATORS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-primary" /> Active Federation Technicians
            </span>
            <div className="font-display text-3xl font-bold text-foreground">
              1,850+
            </div>
            <span className="text-[11px] text-emerald-800 font-semibold block flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +14.2% YoY Membership
            </span>
          </div>

          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <BarChart3 className="w-3.5 h-3.5 text-accent" /> Monthly Dispatches
            </span>
            <div className="font-display text-3xl font-bold text-primary">
              20,400+
            </div>
            <span className="text-[11px] text-muted-foreground">
              Across 5 Metro State Hubs
            </span>
          </div>

          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-verified" /> Welfare Reserve Fund
            </span>
            <div className="font-display text-3xl font-bold text-accent">
              ₹1,00,45,000
            </div>
            <span className="text-[11px] text-verified font-semibold">
              100% Fully Solvent Escrow
            </span>
          </div>

          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Federation SLA Score
            </span>
            <div className="font-display text-3xl font-bold text-foreground">
              ★ 4.86
            </div>
            <span className="text-[11px] text-muted-foreground">
              98.9% Disbursed in &lt;24 hrs
            </span>
          </div>
        </section>

        {/* 2. REGIONAL DEMAND HEAT MAP (SVG) */}
        <section>
          <DemandHeatMap />
        </section>

        {/* 3. SKILL-GAP ANALYSIS & SOCIETY COMPARISON */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Skill-Gap Analysis Panel (Solar technician shortage highlighted) */}
          <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                  <Award className="w-4 h-4 text-accent" />
                  Workforce Skill-Gap & Shortages
                </h2>
                <p className="text-xs text-muted-foreground">
                  Identifies critical trade deficits and recommends accredited training interventions.
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
                Action Required
              </span>
            </div>

            {/* Visual Skill Gap Recharts Horizontal Bar */}
            <SkillGapChart />

            {/* Recommended Training Deep-Dive Box */}
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-300 space-y-2 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>Critical Focus: Solar PV Technician Shortage (-42%)</span>
              </div>
              <p className="text-[11px] opacity-90 leading-relaxed">
                Rooftop solar demand has surged by <strong>+68%</strong> across Karnataka and Maharashtra, creating a
                severe deficit. Recommended intervention: Deploy the 40-hour <em>NSDC Level-4 Photovoltaic Maintenance & Grid-Tie Safety Course</em>
                funded through the 10% upskilling welfare slice.
              </p>
            </div>
          </div>

          {/* Society Dispatches & Workers Comparison */}
          <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  Affiliated Society Comparisons
                </h2>
                <p className="text-xs text-muted-foreground">
                  Benchmarking monthly dispatch volume and registered membership.
                </p>
              </div>
            </div>

            <SocietyComparisonChart />
          </div>
        </div>

        {/* 4. WELFARE FUND ALLOCATION SUMMARY */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-verified" />
                National Welfare Fund Solvency & Allocation
              </h2>
              <p className="text-xs text-muted-foreground">
                Distribution of the 6% social security levy governed by the Federation Welfare Board.
              </p>
            </div>
            <span className="text-[11px] font-bold text-primary px-3 py-1 rounded-full bg-primary-light">
              Annual Audit: Passed
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <WelfareDistributionChart totalWelfareFund={10045000} />
            </div>

            <div className="lg:col-span-5 space-y-3 bg-background p-5 rounded-xl border border-border text-xs">
              <h4 className="font-sans font-bold text-sm text-foreground">
                Democratic Solvency Rules
              </h4>
              <p className="text-muted-foreground leading-relaxed">
                Every rupee pooled into the Welfare Fund is legally ring-fenced from operational overheads.
                Technicians hold direct voting rights over hospital network partnerships and maternity benefits.
              </p>
              <div className="pt-2 border-t border-border/70 space-y-2">
                <div className="flex justify-between font-semibold">
                  <span>Current Hospital Network:</span>
                  <span className="text-foreground">340+ Empanelled Hospitals</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Average Claim Turnaround:</span>
                  <span className="text-verified">Under 4 hours</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. POLICY CHANGES AWAITING APPROVAL */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-accent" />
                Cooperative Policy Proposals Awaiting Ratification
              </h2>
              <p className="text-xs text-muted-foreground">
                Resolutions proposed by member societies awaiting ratification by the Federation Assembly.
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-light text-primary">
              Democratic Assembly
            </span>
          </div>

          <div className="space-y-3">
            {policies.map((policy) => {
              const isRatified = policy.status === "Ratified";

              return (
                <div
                  key={policy.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isRatified
                      ? "bg-verified-bg/40 border-verified-border"
                      : "bg-background border-border hover:border-primary/40"
                  }`}
                >
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-card border border-border text-foreground">
                        {policy.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isRatified
                            ? "bg-verified-bg text-verified border border-verified-border"
                            : "bg-amber-100 text-amber-800 border border-amber-300"
                        }`}
                      >
                        {policy.status}
                      </span>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        Proposed {policy.proposedDate} by {policy.proposedBy}
                      </span>
                    </div>

                    <h3 className="font-sans text-sm font-bold text-foreground">
                      {policy.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {policy.description}
                    </p>
                    <p className="text-[11px] text-primary font-medium pt-0.5">
                      Impact: {policy.impactSummary}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {isRatified ? (
                      <span className="text-xs font-bold text-verified flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-verified-bg border border-verified-border">
                        <CheckCircle2 className="w-4 h-4" /> Ratified Law
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleRatifyPolicy(policy.id)}
                        className="text-xs whitespace-nowrap min-h-[38px] shadow-subtle"
                      >
                        Ratify Policy
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

