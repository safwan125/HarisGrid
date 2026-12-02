"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { WeavePattern } from "@/components/brand/WeavePattern";
import { WeaveDivider } from "@/components/brand/WeaveDivider";
import { PassportBorder } from "@/components/brand/PassportBorder";
import { WeaveCorner } from "@/components/brand/WeaveCorner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog } from "@/components/ui/dialog";

// Trust Components
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { WageBreakdown } from "@/components/trust/WageBreakdown";
import { SkillPassportCard } from "@/components/trust/SkillPassportCard";
import { QRCode } from "@/components/trust/QRCode";
import { BookingStatusStepper } from "@/components/trust/BookingStatusStepper";
import { AIMatchExplanation } from "@/components/trust/AIMatchExplanation";

// Maps & Charts
import { StylizedMap } from "@/components/maps/StylizedMap";
import { DemandHeatMap } from "@/components/maps/DemandHeatMap";
import { SocietyComparisonChart } from "@/components/charts/SocietyComparisonChart";
import { WelfareDistributionChart } from "@/components/charts/WelfareDistributionChart";
import { SkillGapChart } from "@/components/charts/SkillGapChart";

// Mock Data
import { MOCK_WORKERS } from "@/data/workers";
import { SAMPLE_WAGE_BREAKDOWN } from "@/data/bookings";
import { MOCK_UNASSIGNED_REQUESTS } from "@/data/requests";
import { BookingStatus, WorkerProfile } from "@/types";

import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Shield,
  ArrowRight,
  Sparkles,
  Layers,
  Search,
  Eye,
  Send,
  Zap,
} from "lucide-react";

export default function StyleguidePage() {
  const [activeMotif, setActiveMotif] = useState<"subtle" | "dense" | "dots">("subtle");
  const [demoSwitch, setDemoSwitch] = useState(true);
  const [demoDialogOpen, setDemoDialogOpen] = useState(false);
  const [demoStepperStatus, setDemoStepperStatus] = useState<BookingStatus>("worker_travelling");
  const [selectedMapWorker, setSelectedMapWorker] = useState<WorkerProfile>(MOCK_WORKERS[0]);

  return (
    <div className="relative min-h-screen bg-background pb-28">
      <WeavePattern opacity={0.06} variant={activeMotif} />

      {/* Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md px-6 py-4 shadow-subtle">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <Logo size="md" />
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-verified-bg text-verified border border-verified-border">
              Stage 2: Shared Components Active
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              Back to Home <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 space-y-20">
        {/* Title Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-light text-accent text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Complete Component Showcase</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
            Shared Component Library & Trust Patterns
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-3xl leading-relaxed">
            Every UI primitive, mandatory trust component, SVG map, and analytical chart wrapper designed
            for the 10 application routes. Strictly light theme, WCAG AA contrast, and zero external runtime dependencies.
          </p>
        </section>

        {/* 1. MANDATORY TRUST COMPONENTS */}
        <section className="space-y-8">
          <div className="border-b border-border pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                1. Mandatory Trust Components
              </h2>
              <p className="text-xs text-muted-foreground">
                Built once and reused across Customer, Worker, Society, Federation, and Enterprise
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-primary-light text-primary border border-primary/20">
              Cooperative Trust Core
            </span>
          </div>

          {/* Stepper with demo advance */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-foreground">
                A. BookingStatusStepper (9-Stage Lifecycle with Interactive Demo Control)
              </h3>
              <p className="text-xs text-muted-foreground">
                Advances through the 9 states: Request submitted → Finding workers → Worker notified → Worker accepted → Worker travelling → Worker arrived → Service started → Service completed → Payment settled.
              </p>
            </div>

            <BookingStatusStepper
              currentStatus={demoStepperStatus}
              onStatusChange={(newStatus) => setDemoStepperStatus(newStatus)}
              showDemoControl={true}
            />
          </div>

          {/* Wage Breakdown with mandatory label */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-3">
              <h3 className="font-sans font-bold text-sm text-foreground">
                B. WageBreakdown (With Mandatory &ldquo;illustrative, configurable&rdquo; Label)
              </h3>
              <p className="text-xs text-muted-foreground">
                Full transparency breakdown: Base labour (80%), travel allowance, cooperative operations (10%), worker welfare (6%), platform upkeep (4%), and GST (18%).
              </p>
              <WageBreakdown breakdown={SAMPLE_WAGE_BREAKDOWN} />
            </div>

            <div className="space-y-6">
              {/* Verification Badges */}
              <div className="space-y-3">
                <h3 className="font-sans font-bold text-sm text-foreground">
                  C. VerificationBadge (Tri-Pillar Breakdown: ID, Skill, Police)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Three distinct statuses audited independently by the cooperative society.
                </p>
                <VerificationBadge verification={MOCK_WORKERS[0].verification} variant="full" />
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <span className="text-xs text-muted-foreground">Compact:</span>
                  <VerificationBadge verification={MOCK_WORKERS[0].verification} variant="compact" />
                  <span className="text-xs text-muted-foreground">Inline:</span>
                  <VerificationBadge verification={MOCK_WORKERS[0].verification} variant="inline" />
                </div>
              </div>

              {/* Explainable AI Match */}
              <div className="space-y-3">
                <h3 className="font-sans font-bold text-sm text-foreground">
                  D. AIMatchExplanation (Explainable Reasons & Mandatory Worker Consent)
                </h3>
                <AIMatchExplanation
                  candidate={MOCK_UNASSIGNED_REQUESTS[0].candidates[0]}
                />
              </div>
            </div>
          </div>

          {/* Skill Passport & Zero-Dep SVG QR */}
          <div className="space-y-6 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-sm text-foreground">
                  E. Digital Skill Passport & SVG QR Token (Zero-Dependency)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Tamper-evident credential, accredited skills, issuing society, and mathematical inline SVG QR with privacy disclaimer.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <SkillPassportCard
                  passport={MOCK_WORKERS[0].passport}
                  verification={MOCK_WORKERS[0].verification}
                />
              </div>
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4 text-center">
                  <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    Stand-alone SVG QR Component
                  </h4>
                  <QRCode
                    value="https://samarth.coop/verify/KSP-BSS-2024-0982"
                    size={160}
                    showPrivacyNote={true}
                  />
                </div>

                <div className="space-y-2">
                  <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    Passport Glimpse Widget
                  </h4>
                  <SkillPassportCard
                    passport={MOCK_WORKERS[1].passport}
                    variant="glimpse"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. MAPS & GEOGRAPHIC VISUALIZATIONS */}
        <section className="space-y-8">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-2xl font-bold text-foreground">
              2. Vector Maps & Regional Demand Heat Maps
            </h2>
            <p className="text-xs text-muted-foreground">
              Completely zero-dependency SVG maps without external tiles, API keys, or map libraries.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Stylized Urban Grid Map */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-sans font-bold text-sm text-foreground">
                    Stylized City Grid Map (Customer Worker Discovery)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Interactive pins with radar ping; click any technician pin to inspect details.
                  </p>
                </div>
              </div>

              <StylizedMap
                workers={MOCK_WORKERS}
                selectedWorkerId={selectedMapWorker?.id}
                onSelectWorker={(w) => setSelectedMapWorker(w)}
                height={380}
              />

              {selectedMapWorker && (
                <div className="p-4 rounded-xl bg-card border border-border shadow-subtle flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Selected Worker</span>
                    <h4 className="font-sans text-sm font-bold text-foreground">{selectedMapWorker.name}</h4>
                    <span className="text-xs text-muted-foreground">
                      {selectedMapWorker.primarySkill} • ★ {selectedMapWorker.rating} ({selectedMapWorker.totalReviews} reviews) • {selectedMapWorker.distanceKm} km away
                    </span>
                  </div>
                  <span className="font-display text-base font-bold text-primary">
                    ₹{selectedMapWorker.hourlyRate}/hr
                  </span>
                </div>
              )}
            </div>

            {/* Live Tracking Map Variant */}
            <div className="lg:col-span-5 space-y-3">
              <div>
                <h3 className="font-sans font-bold text-sm text-foreground">
                  Live En-Route Tracking Map
                </h3>
                <p className="text-xs text-muted-foreground">
                  Demonstrates technician GPS progress, dashed trajectory, and ETA callout.
                </p>
              </div>

              <StylizedMap
                customerCoords={{ x: 50, y: 50, label: "Indiranagar Flat 402" }}
                workerTrackingCoords={{ x: 34, y: 36, label: "Ramesh Sharma En-Route", etaMinutes: 12 }}
                height={380}
              />
            </div>
          </div>

          {/* Regional Demand Heat Map */}
          <div className="pt-4">
            <DemandHeatMap />
          </div>
        </section>

        {/* 3. RECHARTS DATA WRAPPERS */}
        <section className="space-y-8">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-2xl font-bold text-foreground">
              3. Analytical Chart Wrappers
            </h2>
            <p className="text-xs text-muted-foreground">
              Recharts components for Society comparison, Welfare fund distribution, and Skill-gap shortages.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Society comparison */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-card space-y-4">
              <div>
                <h3 className="font-sans font-bold text-sm text-foreground">
                  Society Dispatch & Worker Comparison
                </h3>
                <p className="text-xs text-muted-foreground">
                  Compares active societies by volume and membership.
                </p>
              </div>
              <SocietyComparisonChart />
            </div>

            {/* Welfare fund distribution */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-card space-y-4">
              <div>
                <h3 className="font-sans font-bold text-sm text-foreground">
                  Welfare Fund Transparent Distribution
                </h3>
                <p className="text-xs text-muted-foreground">
                  Donut split of the 6% social security accrual.
                </p>
              </div>
              <WelfareDistributionChart />
            </div>

            {/* Skill Gap Analysis */}
            <div className="bg-card rounded-2xl border border-border p-5 shadow-card space-y-4">
              <div>
                <h3 className="font-sans font-bold text-sm text-foreground">
                  Workforce Skill Gap Shortages
                </h3>
                <p className="text-xs text-muted-foreground">
                  Demand surge vs shortage in green & industrial trades.
                </p>
              </div>
              <SkillGapChart />
            </div>
          </div>
        </section>

        {/* 4. UI PRIMITIVES */}
        <section className="space-y-8">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-2xl font-bold text-foreground">
              4. UI Primitives & Interactive Controls
            </h2>
            <p className="text-xs text-muted-foreground">
              Accessible buttons, inputs, switches, dialogs, progress bars, and tables.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Buttons */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
              <h3 className="font-sans font-bold text-sm text-foreground">
                Button Variants & Sizes
              </h3>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="accent">Accent Terracotta</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Button size="sm">Small (36px)</Button>
                <Button size="md">Medium (44px min)</Button>
                <Button size="lg">Large (48px)</Button>
                <Button isLoading={true}>Processing</Button>
              </div>
            </div>

            {/* Inputs & Switch */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
              <h3 className="font-sans font-bold text-sm text-foreground">
                Inputs & Availability Switch
              </h3>
              <Input
                label="Worker Full Name"
                placeholder="e.g. Ramesh Kumar Sharma"
                startIcon={<Search className="w-4 h-4" />}
              />
              <Input
                label="Mobile Verification Phone"
                placeholder="+91 98452 11984"
                helperText="Indian mobile number for OTP authentication"
              />
              <div className="pt-2 p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                <div>
                  <span className="font-sans text-xs font-bold text-foreground block">
                    Worker Availability Toggle
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    State: {demoSwitch ? "Online for Dispatches" : "Offline / Off-Duty"}
                  </span>
                </div>
                <Switch checked={demoSwitch} onCheckedChange={setDemoSwitch} />
              </div>
            </div>

            {/* Badges & Progress */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
              <h3 className="font-sans font-bold text-sm text-foreground">
                Badges & Progress Indicators
              </h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="verified">Verified Member</Badge>
                <Badge variant="pending">Pending Audit</Badge>
                <Badge variant="rejected">Discrepancy Found</Badge>
                <Badge variant="warning">Renewal 15d</Badge>
                <Badge variant="emergency">Emergency SLA</Badge>
                <Badge variant="accent">Master Craftsman</Badge>
              </div>
              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Dispatch SLA On-Time:</span>
                  <span className="font-bold text-primary">88%</span>
                </div>
                <Progress value={88} indicatorColor="bg-primary" />

                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Welfare Solvency Ratio:</span>
                  <span className="font-bold text-accent">96%</span>
                </div>
                <Progress value={96} indicatorColor="bg-accent" />
              </div>
            </div>

            {/* Tabs & Dialog Trigger */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
              <h3 className="font-sans font-bold text-sm text-foreground">
                Accessible Tabs & Dialog
              </h3>

              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="history">Audit Log</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="p-3 bg-background rounded-lg border border-border text-xs text-muted-foreground">
                  Overview tab showing cooperative registration number, active trade, and status.
                </TabsContent>
                <TabsContent value="documents" className="p-3 bg-background rounded-lg border border-border text-xs text-muted-foreground">
                  Aadhaar e-KYC, NCVT Trade Certificate, and Police Clearance Documents.
                </TabsContent>
                <TabsContent value="history" className="p-3 bg-background rounded-lg border border-border text-xs text-muted-foreground">
                  Audit notes logged by the society review desk committee.
                </TabsContent>
              </Tabs>

              <div className="pt-2">
                <Button variant="outline" onClick={() => setDemoDialogOpen(true)}>
                  Trigger Dialog Modal Demo
                </Button>
              </div>
            </div>
          </div>

          {/* Sample Table */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
            <h3 className="font-sans font-bold text-sm text-foreground">
              Responsive Table Component
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker</TableHead>
                  <TableHead>Trade</TableHead>
                  <TableHead>Tri-Pillar Status</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Welfare Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_WORKERS.slice(0, 3).map((w) => (
                  <TableRow key={w.id}>
                    <TableCell className="font-bold text-foreground">{w.name}</TableCell>
                    <TableCell className="text-muted-foreground">{w.primarySkill}</TableCell>
                    <TableCell>
                      <VerificationBadge verification={w.verification} variant="compact" />
                    </TableCell>
                    <TableCell className="font-mono">★ {w.rating.toFixed(2)}</TableCell>
                    <TableCell className="font-mono font-semibold text-accent">
                      ₹{w.welfare.currentBalance.toLocaleString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </main>

      {/* Demo Modal Dialog */}
      <Dialog
        open={demoDialogOpen}
        onOpenChange={setDemoDialogOpen}
        title="Cooperative Verification Audit Protocol"
        description="Review of applicant credentials before admission into Bengaluru Shramik Sahakari Sangha."
      >
        <div className="space-y-4 text-xs text-muted-foreground">
          <p>
            Every technician admitted to the cooperative must have their identity verified via UIDAI biometric e-KYC,
            their trade certificate attested by NCVT / NSDC, and a clean police clearance certificate issued by the state bureau.
          </p>
          <div className="p-3 rounded-xl bg-verified-bg text-verified border border-verified-border flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-bold">Compliant with National Labour Cooperative Model Bylaws</span>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDemoDialogOpen(false)}>
              Close
            </Button>
            <Button variant="primary" size="sm" onClick={() => setDemoDialogOpen(false)}>
              Acknowledge & Confirm
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
