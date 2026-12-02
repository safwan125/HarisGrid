"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { StylizedMap } from "@/components/maps/StylizedMap";
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MOCK_SERVICES } from "@/data/services";
import { MOCK_WORKERS } from "@/data/workers";
import { WorkerProfile } from "@/types";
import { formatINR } from "@/lib/formatters";
import {
  Search,
  Filter,
  MapPin,
  Star,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
} from "lucide-react";

export default function CustomerDiscoveryPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(MOCK_WORKERS[0].id);

  // Filter workers based on selected trade category & search query
  const filteredWorkers = MOCK_WORKERS.filter((worker) => {
    const matchesCategory =
      selectedCategory === "all" ||
      worker.primarySkill.toLowerCase().includes(
        selectedCategory.replace("srv-", "").toLowerCase()
      );
    const matchesSearch =
      worker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      worker.primarySkill.toLowerCase().includes(searchQuery.toLowerCase()) ||
      worker.locality.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const selectedWorker =
    MOCK_WORKERS.find((w) => w.id === selectedWorkerId) || MOCK_WORKERS[0];

  return (
    <CustomerShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Control Bar: Search & Location */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-4 rounded-2xl border border-border shadow-subtle">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                Verified Worker Discovery
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-accent" />
                <span>Indiranagar 100ft Road Hub, Bengaluru (5.0 km GPS Radius)</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Input
                placeholder="Search electrician, plumber, solar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                startIcon={<Search className="w-4 h-4" />}
                className="h-10 text-xs"
              />
            </div>
            <Link href="/customer/tracking">
              <Button size="sm" variant="outline" className="h-10 whitespace-nowrap text-xs">
                Active Booking <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Service Category Pills Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none select-none">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer min-h-[38px] ${
              selectedCategory === "all"
                ? "bg-primary text-primary-foreground shadow-subtle"
                : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            All Verified Trades ({MOCK_WORKERS.length})
          </button>
          {MOCK_SERVICES.map((srv) => {
            const isSelected = selectedCategory === srv.id;
            return (
              <button
                key={srv.id}
                onClick={() => setSelectedCategory(srv.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer min-h-[38px] flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-subtle"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <span>{srv.name}</span>
                <span className="text-[10px] opacity-75 font-mono">{formatINR(srv.basePrice)}</span>
              </button>
            );
          })}
        </div>

        {/* Responsive Grid: Stylized Map on Left/Top, Worker Cards on Right/Bottom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* STYLIZED MAP (Left on desktop, sticky) */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Interactive Cooperative Map
                </h3>
                <span className="text-[11px] text-primary font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-verified animate-ping" />
                  {filteredWorkers.length} Active in Radius
                </span>
              </div>
            </div>

            <StylizedMap
              workers={filteredWorkers}
              selectedWorkerId={selectedWorkerId}
              onSelectWorker={(w) => setSelectedWorkerId(w.id)}
              customerCoords={{ x: 50, y: 50, label: "Your Location (Indiranagar)" }}
              height={380}
            />

            {/* Quick Selected Worker Spotlight Callout */}
            {selectedWorker && (
              <div className="p-4 rounded-2xl bg-card border border-primary/20 shadow-card flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{selectedWorker.name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
                      Selected
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedWorker.primarySkill} • {selectedWorker.locality} ({selectedWorker.distanceKm} km away)
                  </p>
                </div>

                <Link href={`/customer/tracking?worker=${selectedWorker.id}`}>
                  <Button size="sm" variant="primary" className="text-xs whitespace-nowrap shadow-subtle">
                    Book This Worker
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* WORKER CARDS LIST (Right on desktop) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">
                Nearby Verified Technicians ({filteredWorkers.length})
              </h2>
              <span className="text-xs text-muted-foreground">Sorted by Proximity & Verification</span>
            </div>

            {filteredWorkers.length === 0 ? (
              <div className="p-12 text-center bg-card rounded-2xl border border-dashed border-border space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  No verified workers match the selected trade criteria.
                </p>
                <Button size="sm" variant="outline" onClick={() => setSelectedCategory("all")}>
                  Reset Filter
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredWorkers.map((worker) => {
                  const isSelected = worker.id === selectedWorkerId;

                  return (
                    <div
                      key={worker.id}
                      onClick={() => setSelectedWorkerId(worker.id)}
                      className={`relative bg-card rounded-2xl p-5 border transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? "border-primary ring-2 ring-primary/20 shadow-elevated"
                          : "border-border shadow-card hover:border-primary/40 hover:shadow-elevated"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        {/* Worker Identity & Skill */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-sans text-base font-bold text-foreground">
                              {worker.name}
                            </h3>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-light text-primary">
                              {worker.experienceYears} yrs exp
                            </span>
                          </div>

                          <span className="text-xs font-semibold text-primary block">
                            {worker.primarySkill}
                          </span>

                          <span className="text-xs text-muted-foreground block">
                            {worker.cooperativeSocietyName} • {worker.locality}
                          </span>
                        </div>

                        {/* Price & Rating */}
                        <div className="text-right shrink-0">
                          <span className="font-display text-xl font-bold text-foreground block">
                            {formatINR(worker.hourlyRate)}
                          </span>
                          <span className="text-[10px] text-muted-foreground block">Base Diagnostic</span>

                          <div className="flex items-center justify-end gap-1 text-xs font-bold text-amber-800 mt-1">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>{worker.rating.toFixed(2)}</span>
                            <span className="text-[10px] text-muted-foreground font-normal">
                              ({worker.totalReviews})
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Tri-Pillar Verification Badge Component */}
                      <div className="mt-3 pt-3 border-t border-border/70">
                        <VerificationBadge verification={worker.verification} variant="compact" />
                      </div>

                      {/* Skills Tags & Distance Footnote */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap gap-1">
                          {worker.secondarySkills.map((sk, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>

                        <span className="text-[11px] font-semibold text-accent flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {worker.distanceKm} km away
                        </span>
                      </div>

                      {/* Action Row */}
                      <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between">
                        <Link
                          href="/worker/passport"
                          className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Award className="w-3.5 h-3.5" />
                          View Skill Passport
                        </Link>

                        <div className="flex items-center gap-2">
                          <Link href={`/customer/tracking?worker=${worker.id}`}>
                            <Button size="sm" variant="primary" className="text-xs shadow-subtle min-h-[38px]">
                              Book Now
                              <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}

