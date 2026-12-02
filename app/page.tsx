"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { WeavePattern } from "@/components/brand/WeavePattern";
import { WeaveDivider } from "@/components/brand/WeaveDivider";
import { WeaveCorner } from "@/components/brand/WeaveCorner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { MOCK_SERVICES } from "@/data/services";
import { MOCK_WORKERS } from "@/data/workers";
import { formatINR } from "@/lib/formatters";
import {
  ShieldCheck,
  Award,
  HeartHandshake,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Users,
  Compass,
  FileCheck,
  Zap,
  Droplets,
  SunMedium,
  Wind,
  Hammer,
  Wrench,
  Paintbrush,
  Clock,
  Building2,
  Lock,
} from "lucide-react";

export default function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case "Zap":
        return <Zap className="w-5 h-5 text-amber-600" />;
      case "Droplets":
        return <Droplets className="w-5 h-5 text-blue-600" />;
      case "SunMedium":
        return <SunMedium className="w-5 h-5 text-amber-500" />;
      case "Wind":
        return <Wind className="w-5 h-5 text-teal-600" />;
      case "Sparkles":
        return <Sparkles className="w-5 h-5 text-emerald-600" />;
      case "Hammer":
        return <Hammer className="w-5 h-5 text-amber-800" />;
      case "Wrench":
        return <Wrench className="w-5 h-5 text-slate-700" />;
      case "Paintbrush":
        return <Paintbrush className="w-5 h-5 text-rose-600" />;
      default:
        return <Sparkles className="w-5 h-5 text-primary" />;
    }
  };

  const filteredServices =
    selectedCategory === "all"
      ? MOCK_SERVICES
      : MOCK_SERVICES.filter((s) => s.id === selectedCategory);

  return (
    <CustomerShell>
      <div className="relative overflow-hidden">
        <WeavePattern opacity={0.04} variant="subtle" />

        {/* 1. HERO SECTION */}
        <section className="relative px-4 sm:px-6 lg:px-8 pt-12 pb-20 max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-light border border-accent/20 text-accent text-xs font-bold tracking-wide">
              <HeartHandshake className="w-4 h-4" />
              <span>India&apos;s Cooperative-Owned Service Marketplace</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.12]">
              Dignified Labour. <br className="hidden sm:inline" />
              <span className="text-primary italic">Woven Together.</span>
            </h1>

            <p className="font-sans text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Book certified local technicians owned by democratic worker cooperatives.
              Every booking guarantees living wages, transparent cost splits, and social security through our Welfare Wallet.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <Link href="/customer/home">
                <Button size="lg" variant="primary" className="shadow-card">
                  Book Verified Worker
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/customer/tracking">
                <Button size="lg" variant="outline">
                  Track Live Booking
                </Button>
              </Link>
              <Link href="/worker/home">
                <Button size="lg" variant="secondary">
                  Worker Portal
                </Button>
              </Link>
            </div>

            {/* Cooperative Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10 border-t border-border/80 mt-10">
              <div className="p-4 rounded-2xl bg-card border border-border shadow-subtle">
                <span className="font-display text-2xl sm:text-3xl font-bold text-primary block">
                  1,850+
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Verified Cooperative Members
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-card border border-border shadow-subtle">
                <span className="font-display text-2xl sm:text-3xl font-bold text-accent block">
                  80%
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Direct Wage Split to Worker
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-card border border-border shadow-subtle">
                <span className="font-display text-2xl sm:text-3xl font-bold text-foreground block">
                  ₹1.84 Cr+
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Worker Welfare Reserve
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-card border border-border shadow-subtle">
                <span className="font-display text-2xl sm:text-3xl font-bold text-verified block">
                  100%
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Tri-Pillar Police & Skill Vetted
                </span>
              </div>
            </div>
          </div>
        </section>

        <WeaveDivider variant="knot" className="my-4 max-w-7xl mx-auto px-4" />

        {/* 2. THE COOPERATIVE STORY (4 TIERS) */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-accent block">
              Democracy in Motion
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Built on Solidarity, Not Gig Exploitation
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Conventional gig platforms extract up to 35% commission and treat skilled tradespeople as disposable accounts.
              SAMARTH is federated and owned by the workers themselves through registered cooperative societies.
            </p>
          </div>

          {/* 4 Tiers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Tier 1: Workers */}
            <div className="relative bg-card rounded-2xl p-6 border border-border shadow-card space-y-3 overflow-hidden">
              <WeaveCorner position="top-right" size={26} />
              <div className="w-10 h-10 rounded-xl bg-verified-bg text-verified flex items-center justify-center font-bold">
                01
              </div>
              <h3 className="font-sans text-base font-bold text-foreground">
                1. Skilled Cooperative Workers
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Co-owners of their society. They receive 80% direct earnings, retain full autonomy over job acceptance,
                and build permanent equity in their Welfare Wallet.
              </p>
            </div>

            {/* Tier 2: Cooperative Societies */}
            <div className="relative bg-card rounded-2xl p-6 border border-border shadow-card space-y-3 overflow-hidden">
              <WeaveCorner position="top-right" size={26} />
              <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center font-bold">
                02
              </div>
              <h3 className="font-sans text-base font-bold text-foreground">
                2. Cooperative Societies
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Local district societies run onboarding, biometric Aadhaar e-KYC, tool libraries, and peer audits
                to guarantee neighbourhood quality.
              </p>
            </div>

            {/* Tier 3: Federation */}
            <div className="relative bg-card rounded-2xl p-6 border border-border shadow-card space-y-3 overflow-hidden">
              <WeaveCorner position="top-right" size={26} />
              <div className="w-10 h-10 rounded-xl bg-accent-light text-accent flex items-center justify-center font-bold">
                03
              </div>
              <h3 className="font-sans text-base font-bold text-foreground">
                3. Central Federation
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Governs network policy, ratifies living wage floors, manages national welfare solvency,
                and forecasts skill-gap training pipelines.
              </p>
            </div>

            {/* Tier 4: Customers & Enterprise */}
            <div className="relative bg-card rounded-2xl p-6 border border-border shadow-card space-y-3 overflow-hidden">
              <WeaveCorner position="top-right" size={26} />
              <div className="w-10 h-10 rounded-xl bg-muted text-foreground flex items-center justify-center font-bold">
                04
              </div>
              <h3 className="font-sans text-base font-bold text-foreground">
                4. Citizens & Institutions
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Households and multi-facility enterprises book reliable, verified technicians with
                transparent billing, insured workmanship, and zero hidden markups.
              </p>
            </div>
          </div>
        </section>

        {/* 3. SERVICE CATEGORIES */}
        <section id="services" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-accent block">
                Certified Service Offerings
              </span>
              <h2 className="font-display text-3xl font-bold text-foreground">
                Standardized Services Backed by Cooperative Warranty
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-xl">
                Every service features upfront fixed rates, calibrated tools, and 30-day society-escrow warranty.
              </p>
            </div>

            <Link href="/customer/home">
              <Button variant="outline" size="sm">
                View All on Live Map <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MOCK_SERVICES.map((srv) => (
              <div
                key={srv.id}
                className="group relative bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated hover:border-primary/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-background border border-border flex items-center justify-center group-hover:scale-105 transition-transform">
                      {getServiceIcon(srv.iconName)}
                    </div>
                    {srv.popular && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-light text-accent border border-accent/20">
                        Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-sans text-base font-bold text-foreground group-hover:text-primary transition-colors">
                      {srv.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                      {srv.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {srv.tags.slice(0, 3).map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60 text-[11px] text-muted-foreground space-y-1">
                    <div className="flex items-center gap-1.5 font-medium text-foreground">
                      <Clock className="w-3 h-3 text-primary" />
                      <span>{srv.estimatedDuration}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground line-clamp-1">
                      {srv.cooperativeSLA}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Base Fee</span>
                    <span className="font-display text-lg font-bold text-foreground">
                      {formatINR(srv.basePrice)}
                    </span>
                  </div>

                  <Link href={`/customer/home?service=${srv.id}`}>
                    <Button size="sm" variant="primary" className="text-xs">
                      Book Now
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. HOW IT WORKS */}
        <section id="how-it-works" className="py-16 px-4 sm:px-6 lg:px-8 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-accent block">
                Transparent Execution
              </span>
              <h2 className="font-display text-3xl font-bold text-foreground">
                How SAMARTH Works
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                A simple 4-step journey empowering both citizen consumers and cooperative technicians.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  step: "01",
                  title: "1. Select Trade & Need",
                  desc: "Choose from certified electrical, plumbing, solar, or HVAC services with transparent diagnostic fee schedules.",
                  icon: Compass,
                },
                {
                  step: "02",
                  title: "2. Consensual AI Matching",
                  desc: "Nearby candidates are evaluated on skill, proximity, and workload. The worker reviews compensation and freely consents.",
                  icon: HeartHandshake,
                },
                {
                  step: "03",
                  title: "3. 9-Stage Live Tracking",
                  desc: "Track the master craftsman from en-route GPS to arrival, diagnosis, and service completion with real-time ETA.",
                  icon: Clock,
                },
                {
                  step: "04",
                  title: "4. Equitable Settlement",
                  desc: "Pay via UPI or card. 80% goes direct to the worker, 6% to their Welfare Wallet, and 10% to their local cooperative.",
                  icon: ShieldCheck,
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="relative p-6 rounded-2xl bg-background border border-border shadow-subtle space-y-3">
                    <span className="font-mono text-xs font-bold text-primary block">
                      STEP {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-sans text-sm font-bold text-foreground">{item.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. VERIFIED WORKER TRUST & PASSPORT HIGHLIGHT */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-verified-bg text-verified text-xs font-bold border border-verified-border">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero Anonymity • Full Accountability</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground leading-tight">
                Tri-Pillar Verification & The Digital Skill Passport
              </h2>

              <p className="text-sm text-muted-foreground leading-relaxed">
                In contrast to black-box platforms where gig workers are unverified profiles with arbitrary ratings,
                every SAMARTH technician undergoes rigorous three-tier vetting verified by their cooperative committee.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-verified-bg text-verified flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-sans text-xs sm:text-sm font-bold text-foreground">
                      Pillar 1: Biometric Identity (UIDAI Aadhaar e-KYC)
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Tamper-evident identity authentication against government records with face/OTP verification.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-verified-bg text-verified flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-sans text-xs sm:text-sm font-bold text-foreground">
                      Pillar 2: Trade Qualifications (NCVT / ITI / NSDC)
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Accredited technical certifications and apprentice assessments inspected by society master tradesmen.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-verified-bg text-verified flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-sans text-xs sm:text-sm font-bold text-foreground">
                      Pillar 3: Background Clearance (State Police Verification)
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Official police character clearance certificates renewed periodically under cooperative oversight.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Link href="/worker/passport">
                  <Button variant="primary">
                    View Verified Skill Passport
                  </Button>
                </Link>
                <Link href="/society/verification">
                  <Button variant="outline">
                    Inspect Society Audit Queue
                  </Button>
                </Link>
              </div>
            </div>

            {/* Passport Preview Card */}
            <div className="lg:col-span-6">
              <div className="bg-card rounded-2xl border-2 border-primary/20 p-6 shadow-elevated relative overflow-hidden">
                <WeaveCorner position="top-right" size={36} />
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-xs">
                      DSP
                    </div>
                    <div>
                      <h4 className="font-sans text-sm font-bold text-foreground">Digital Skill Passport</h4>
                      <span className="text-[10px] text-muted-foreground font-mono">Token: KSP-BSS-2024-0982</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
                    Cooperative Attested
                  </span>
                </div>

                <div className="py-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Bearer:</span>
                    <span className="font-bold text-foreground">Ramesh Kumar Sharma (Master Electrician)</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Issuing Society:</span>
                    <span className="font-bold text-primary">Bengaluru Shramik Sahakari Sangha</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Accreditation:</span>
                    <span className="font-semibold text-foreground">NSDC Three-Phase Certified (Level 4)</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Welfare Solvency:</span>
                    <span className="font-bold text-accent">Active Covered (₹3,00,000 Health Cover)</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-muted/40 border border-border/80 flex items-center gap-2 text-xs text-muted-foreground">
                  <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>
                    Privacy protected: The credential verification QR token validates skills on the cooperative ledger without sharing personal Aadhaar numbers.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FINAL CALL TO ACTION BANNER */}
        <section className="px-4 sm:px-6 lg:px-8 pb-20 max-w-7xl mx-auto">
          <div className="relative rounded-3xl bg-primary text-primary-foreground p-8 sm:p-12 shadow-elevated overflow-hidden text-center space-y-6">
            <WeavePattern opacity={0.12} variant="dense" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-300">
                Join the Cooperative Movement
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                Experience Fair, Dignified Labour Today
              </h2>
              <p className="text-sm sm:text-base text-primary-foreground/80 leading-relaxed">
                Whether you need a master electrician for your residence or manage institutional facility maintenance,
                support a cooperative future where workers thrive.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href="/customer/home">
                  <Button size="lg" variant="accent" className="font-bold shadow-card">
                    Find Technicians Near You
                  </Button>
                </Link>
                <Link href="/enterprise">
                  <Button size="lg" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
                    Enterprise Institutional Inquiry
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}
