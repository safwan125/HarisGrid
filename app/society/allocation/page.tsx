"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AIMatchExplanation } from "@/components/trust/AIMatchExplanation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MOCK_UNASSIGNED_REQUESTS } from "@/data/requests";
import { UnassignedJobRequest, CandidateWorker } from "@/types";
import { formatINR } from "@/lib/formatters";
import {
  Compass,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  HeartHandshake,
  UserCheck,
  Send,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Users,
} from "lucide-react";

export const dynamic = "force-static";

export default function JobAllocationPage() {
  const [requests, setRequests] = useState<UnassignedJobRequest[]>(MOCK_UNASSIGNED_REQUESTS);
  const [selectedRequestId, setSelectedRequestId] = useState<string>(MOCK_UNASSIGNED_REQUESTS[0].id);
  const [allocationNotice, setAllocationNotice] = useState<string | null>(null);

  const selectedRequest =
    requests.find((r) => r.id === selectedRequestId) || requests[0];

  const handleAllocate = (candidate: CandidateWorker) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id === selectedRequest.id) {
          return {
            ...req,
            assignedWorkerId: candidate.workerId,
            candidates: req.candidates.map((c) =>
              c.workerId === candidate.workerId
                ? { ...c, workerConsentGiven: true }
                : c
            ),
          };
        }
        return req;
      })
    );
    setAllocationNotice(
      `Job allocated to ${candidate.workerName}. Worker consent confirmation token dispatched via SMS.`
    );
    setTimeout(() => setAllocationNotice(null), 4000);
  };

  const handleEscalateToFederation = () => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id === selectedRequest.id) {
          return {
            ...req,
            escalationStatus: "Escalated to Federation",
          };
        }
        return req;
      })
    );
    setAllocationNotice(
      `Ticket ${selectedRequest.bookingCode} successfully escalated to Central Federation Emergency Directorate.`
    );
    setTimeout(() => setAllocationNotice(null), 4000);
  };

  return (
    <DashboardShell activeSociety="Bengaluru Shramik Sahakari Sangha" portalRole="society">
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-5 sm:p-6 rounded-2xl border border-border shadow-card">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-accent">
                Local Dispatch Operations
              </span>
              <span className="w-2 h-2 rounded-full bg-verified" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Local Job Allocation Desk
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Explainable AI recommendations with democratic worker consent. Zero forced algorithmic dispatch.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-background border border-border text-center min-w-[100px]">
              <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                Unassigned
              </span>
              <span className="font-display text-2xl font-bold text-primary">
                {requests.filter((r) => !r.assignedWorkerId).length}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-300 text-center min-w-[100px]">
              <span className="text-[10px] text-amber-800 uppercase font-bold block">
                Emergencies
              </span>
              <span className="font-display text-2xl font-bold text-amber-900">
                {requests.filter((r) => r.urgency === "Emergency").length}
              </span>
            </div>
          </div>
        </div>

        {/* Notice Banner */}
        {allocationNotice && (
          <div className="p-4 rounded-xl bg-verified-bg border border-verified-border text-xs text-verified font-bold flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {allocationNotice}
            </span>
          </div>
        )}

        {/* Main Content Grid: Requests Queue on Left, Candidates & Explanation on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Unassigned Requests List */}
          <div className="lg:col-span-5 bg-card rounded-2xl border border-border p-4 shadow-card space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Unassigned Requests Queue ({requests.length})
              </h2>
              <span className="text-[10px] text-primary font-semibold">Priority First</span>
            </div>

            <div className="space-y-3">
              {requests.map((req) => {
                const isSelected = req.id === selectedRequest.id;
                const isAssigned = !!req.assignedWorkerId;

                return (
                  <button
                    key={req.id}
                    onClick={() => setSelectedRequestId(req.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary-light/60 border-primary shadow-subtle ring-2 ring-primary/20"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-card border border-border">
                            {req.bookingCode}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              req.urgency === "Emergency"
                                ? "bg-rose-100 text-rose-800 border border-rose-300"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {req.urgency}
                          </span>
                        </div>
                        <h3 className="font-sans text-sm font-bold text-foreground">
                          {req.serviceCategory}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-accent shrink-0" />
                          <span>{req.locality}</span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-display text-base font-bold text-foreground block">
                          {formatINR(req.suggestedFee)}
                        </span>
                        <span className="text-[10px] text-muted-foreground block">
                          {req.requestedTime}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 mt-2 border-t border-border/70 flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">
                        Radius: {req.distanceRadiusKm} km
                      </span>
                      {isAssigned ? (
                        <span className="text-verified font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Assigned
                        </span>
                      ) : req.escalationStatus === "Escalated to Federation" ? (
                        <span className="text-amber-800 font-bold flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-amber-600" /> Escalated
                        </span>
                      ) : (
                        <span className="text-primary font-semibold">
                          {req.candidates.length} Ranked Candidates
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Ranked Candidates & Explainable Match Breakdown */}
          <div className="lg:col-span-7 space-y-6">
            {/* Selected Request Detail Card */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-card space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-foreground">
                      {selectedRequest.serviceCategory}
                    </h2>
                    <span className="font-mono text-xs text-primary font-semibold">
                      {selectedRequest.bookingCode}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Customer: <strong>{selectedRequest.customerName}</strong> • {selectedRequest.locality}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selectedRequest.escalationStatus === "Escalated to Federation" ? (
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/10 text-amber-900 border border-amber-300">
                      Escalated to Federation
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleEscalateToFederation}
                      className="text-xs text-rejected border-rejected/40 hover:bg-rose-50 min-h-[38px]"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 mr-1 text-rejected" />
                      Emergency Escalation
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground block">Required Tier</span>
                  <span className="font-bold text-foreground block truncate">
                    {selectedRequest.requiredSkillLevel.split("(")[0]}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground block">Arrival Urgency</span>
                  <span className="font-bold text-primary block">
                    {selectedRequest.urgency}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground block">Suggested Wage</span>
                  <span className="font-bold text-foreground font-mono block">
                    {formatINR(selectedRequest.suggestedFee)}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-background border border-border">
                  <span className="text-[10px] text-muted-foreground block">Search Radius</span>
                  <span className="font-bold text-foreground font-mono block">
                    {selectedRequest.distanceRadiusKm} km
                  </span>
                </div>
              </div>
            </div>

            {/* CANDIDATES LIST WITH EXPLAINED MATCH */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Ranked Cooperative Candidates ({selectedRequest.candidates.length})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Ranked by multi-factor explainable logic: Skill certs, distance, availability & fatigue limits.
                  </p>
                </div>
              </div>

              {selectedRequest.candidates.length === 0 ? (
                <div className="p-8 text-center bg-card rounded-2xl border border-dashed border-border space-y-3">
                  <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
                  <h4 className="font-sans text-sm font-bold text-foreground">
                    No Local Cooperative Members Available in Radius
                  </h4>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    This request requires specialized high-tension skills. Escalate to the Central Federation
                    or expand search to neighboring society hubs (Pune / Mumbai).
                  </p>
                  <Button size="sm" variant="primary" onClick={handleEscalateToFederation}>
                    Escalate to Central Federation
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedRequest.candidates.map((cand, idx) => {
                    const isAllocated = selectedRequest.assignedWorkerId === cand.workerId;

                    return (
                      <div
                        key={cand.workerId}
                        className={`bg-card rounded-2xl p-5 border transition-all ${
                          isAllocated
                            ? "border-verified-border ring-2 ring-verified/20 shadow-elevated"
                            : "border-border shadow-card"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4 pb-3 border-b border-border">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0">
                              #{idx + 1}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-sans text-base font-bold text-foreground">
                                  {cand.workerName}
                                </h4>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
                                  ★ {cand.rating.toFixed(2)}
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {cand.trade} • {cand.totalJobsDone} Lifetime Jobs Completed
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            {isAllocated ? (
                              <div className="text-right">
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-verified">
                                  <CheckCircle2 className="w-4 h-4" /> Allocated
                                </span>
                                <span className="text-[10px] text-muted-foreground block">
                                  Consent Token Validated
                                </span>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleAllocate(cand)}
                                className="text-xs shadow-subtle min-h-[38px]"
                              >
                                Manual Allocate
                                <ArrowRight className="w-3.5 h-3.5 ml-1" />
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Explainable AI Match Component */}
                        <div className="pt-3">
                          <AIMatchExplanation candidate={cand} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

