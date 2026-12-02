"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MOCK_VERIFICATION_APPLICATIONS } from "@/data/requests";
import { VerificationApplication, VerificationStatus } from "@/types";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  User,
  Search,
  Check,
  Send,
  Eye,
  Building,
  Calendar,
  Sparkles,
  Lock,
} from "lucide-react";

export const dynamic = "force-static";

export default function WorkerVerificationPage() {
  const [applications, setApplications] = useState<VerificationApplication[]>(
    MOCK_VERIFICATION_APPLICATIONS
  );
  const [selectedAppId, setSelectedAppId] = useState<string>(
    MOCK_VERIFICATION_APPLICATIONS[0].id
  );
  const [activeDocType, setActiveDocType] = useState<"identity" | "qualification" | "background">(
    "qualification"
  );
  const [newAuditNote, setNewAuditNote] = useState("");
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const selectedApp =
    applications.find((a) => a.id === selectedAppId) || applications[0];

  const handleUpdateStatus = (
    pillar: "identity" | "qualification" | "background",
    newStatus: VerificationStatus
  ) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === selectedApp.id) {
          const updated = {
            ...app,
            [`${pillar}Status`]: newStatus,
            auditNotes: [
              ...app.auditNotes,
              `Just now: ${pillar.toUpperCase()} status updated to ${newStatus.toUpperCase()} by Secretariat Desk.`,
            ],
          };
          return updated;
        }
        return app;
      })
    );
    showNotice(`${pillar.charAt(0).toUpperCase() + pillar.slice(1)} marked as ${newStatus}.`);
  };

  const handleApproveAll = () => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === selectedApp.id) {
          return {
            ...app,
            identityStatus: "verified",
            qualificationStatus: "verified",
            backgroundStatus: "verified",
            auditNotes: [
              ...app.auditNotes,
              "Just now: All three verification pillars APPROVED by Secretariat Committee. Digital Skill Passport generated.",
            ],
          };
        }
        return app;
      })
    );
    showNotice(`Application for ${selectedApp.workerName} fully APPROVED.`);
  };

  const handleRequestMoreInfo = () => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === selectedApp.id) {
          return {
            ...app,
            auditNotes: [
              ...app.auditNotes,
              "Just now: Official Request for Additional Proofs dispatched via SMS & Portal.",
            ],
          };
        }
        return app;
      })
    );
    showNotice(`Requested additional proofs from ${selectedApp.workerName}.`);
  };

  const handleReject = () => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === selectedApp.id) {
          return {
            ...app,
            identityStatus: "rejected",
            qualificationStatus: "rejected",
            auditNotes: [
              ...app.auditNotes,
              "Just now: Application REJECTED due to audit discrepancy in trade records.",
            ],
          };
        }
        return app;
      })
    );
    showNotice(`Application rejected for ${selectedApp.workerName}.`);
  };

  const handleAddAuditNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuditNote.trim()) return;

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === selectedApp.id) {
          return {
            ...app,
            auditNotes: [...app.auditNotes, `Just now: ${newAuditNote.trim()} (Logged by Smt. Jayamma N.)`],
          };
        }
        return app;
      })
    );
    setNewAuditNote("");
    showNotice("Audit note appended to permanent cooperative ledger.");
  };

  const showNotice = (msg: string) => {
    setActionSuccessMessage(msg);
    setTimeout(() => setActionSuccessMessage(null), 3000);
  };

  const getPillarBadge = (status: VerificationStatus) => {
    switch (status) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
            <CheckCircle2 className="w-3 h-3" /> Verified
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-pending-bg text-pending border border-pending-border">
            <Clock className="w-3 h-3" /> In Review
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rejected-bg text-rejected border border-rejected-border">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
    }
  };

  return (
    <DashboardShell activeSociety="Bengaluru Shramik Sahakari Sangha" portalRole="society">
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Top Header with Overview Metrics */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-5 sm:p-6 rounded-2xl border border-border shadow-card">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-accent">
                Society Quality Gate
              </span>
              <span className="w-2 h-2 rounded-full bg-verified" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Worker Verification Desk
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Independent audit of Identity, Trade Qualifications, and Police Clearance before issuing the Digital Skill Passport.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-background border border-border text-center min-w-[90px]">
              <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                In Queue
              </span>
              <span className="font-display text-2xl font-bold text-foreground">
                {applications.length}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-verified-bg/60 border border-verified-border text-center min-w-[90px]">
              <span className="text-[10px] text-verified uppercase font-bold block">
                Approved (Mo)
              </span>
              <span className="font-display text-2xl font-bold text-verified">
                42
              </span>
            </div>
          </div>
        </div>

        {/* Action Confirmation Banner */}
        {actionSuccessMessage && (
          <div className="p-3.5 rounded-xl bg-verified-bg border border-verified-border text-xs text-verified font-bold flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {actionSuccessMessage}
            </span>
          </div>
        )}

        {/* Main 2-Column Desktop Grid: Queue on Left, Selected Applicant Detail on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Applications Queue List */}
          <div className="lg:col-span-4 bg-card rounded-2xl border border-border p-4 shadow-card space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Verification Queue ({applications.length})
              </h2>
              <span className="text-[10px] text-primary font-semibold">Priority First</span>
            </div>

            <div className="space-y-2">
              {applications.map((app) => {
                const isSelected = app.id === selectedApp.id;
                const isAllVerified =
                  app.identityStatus === "verified" &&
                  app.qualificationStatus === "verified" &&
                  app.backgroundStatus === "verified";

                return (
                  <button
                    key={app.id}
                    onClick={() => setSelectedAppId(app.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary-light/60 border-primary shadow-subtle ring-2 ring-primary/20"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="font-sans text-sm font-bold text-foreground block">
                          {app.workerName}
                        </span>
                        <span className="text-xs text-primary font-semibold block truncate">
                          {app.trade}
                        </span>
                        <span className="text-[10px] text-muted-foreground block">
                          {app.experienceYears} yrs exp • {app.phone}
                        </span>
                      </div>

                      <div className="shrink-0 text-right">
                        {isAllVerified ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
                            Verified
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pending-bg text-pending border border-pending-border">
                            Pending
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Tri-Pillar Mini Status */}
                    <div className="flex items-center gap-1.5 pt-2 mt-2 border-t border-border/70 text-[10px]">
                      <span className={app.identityStatus === "verified" ? "text-verified font-bold" : "text-amber-700"}>
                        ID: {app.identityStatus}
                      </span>
                      <span>•</span>
                      <span className={app.qualificationStatus === "verified" ? "text-verified font-bold" : "text-amber-700"}>
                        Skill: {app.qualificationStatus}
                      </span>
                      <span>•</span>
                      <span className={app.backgroundStatus === "verified" ? "text-verified font-bold" : "text-amber-700"}>
                        Police: {app.backgroundStatus}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Selected Applicant Detail, Three Separate Statuses & Document Preview */}
          <div className="lg:col-span-8 space-y-6">
            {/* Applicant Profile Bar */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-lg shrink-0">
                    {selectedApp.workerName.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-foreground">
                        {selectedApp.workerName}
                      </h2>
                      <span className="font-mono text-xs text-muted-foreground">({selectedApp.id})</span>
                    </div>
                    <span className="text-xs font-semibold text-primary block">
                      {selectedApp.trade} • {selectedApp.experienceYears} Years Trade Background
                    </span>
                    <span className="text-[11px] text-muted-foreground block">
                      Submitted on: {new Date(selectedApp.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="primary" onClick={handleApproveAll} className="text-xs shadow-subtle min-h-[38px]">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Approve All & Issue Passport
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleRequestMoreInfo} className="text-xs min-h-[38px]">
                    Request More Info
                  </Button>
                  <Button size="sm" variant="destructive" onClick={handleReject} className="text-xs min-h-[38px]">
                    Reject
                  </Button>
                </div>
              </div>

              {/* THREE SEPARATE STATUS PILLARS */}
              <div className="space-y-3">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Three Independent Verification Pillars
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Pillar 1: Identity */}
                  <div
                    onClick={() => setActiveDocType("identity")}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      activeDocType === "identity"
                        ? "bg-primary-light/50 border-primary ring-2 ring-primary/20 shadow-subtle"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-foreground">1. Identity (e-KYC)</span>
                      {getPillarBadge(selectedApp.identityStatus)}
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                      {selectedApp.documents.identity.title}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[10px]">
                      <span className="text-muted-foreground">{selectedApp.documents.identity.fileSize}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateStatus("identity", selectedApp.identityStatus === "verified" ? "pending" : "verified");
                        }}
                        className="font-bold text-primary hover:underline"
                      >
                        {selectedApp.identityStatus === "verified" ? "Revoke" : "Verify ID"}
                      </button>
                    </div>
                  </div>

                  {/* Pillar 2: Qualification */}
                  <div
                    onClick={() => setActiveDocType("qualification")}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      activeDocType === "qualification"
                        ? "bg-primary-light/50 border-primary ring-2 ring-primary/20 shadow-subtle"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-foreground">2. Trade Qualification</span>
                      {getPillarBadge(selectedApp.qualificationStatus)}
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                      {selectedApp.documents.qualification.title}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[10px]">
                      <span className="text-muted-foreground">{selectedApp.documents.qualification.fileSize}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateStatus("qualification", selectedApp.qualificationStatus === "verified" ? "pending" : "verified");
                        }}
                        className="font-bold text-primary hover:underline"
                      >
                        {selectedApp.qualificationStatus === "verified" ? "Revoke" : "Verify Skill"}
                      </button>
                    </div>
                  </div>

                  {/* Pillar 3: Background */}
                  <div
                    onClick={() => setActiveDocType("background")}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      activeDocType === "background"
                        ? "bg-primary-light/50 border-primary ring-2 ring-primary/20 shadow-subtle"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-foreground">3. Police Clearance</span>
                      {getPillarBadge(selectedApp.backgroundStatus)}
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                      {selectedApp.documents.background.title}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[10px]">
                      <span className="text-muted-foreground">{selectedApp.documents.background.fileSize}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateStatus("background", selectedApp.backgroundStatus === "verified" ? "pending" : "verified");
                        }}
                        className="font-bold text-primary hover:underline"
                      >
                        {selectedApp.backgroundStatus === "verified" ? "Revoke" : "Verify Police"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* DOCUMENT PREVIEW PANEL */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-card space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-accent" />
                  <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground">
                    Document Inspection: {selectedApp.documents[activeDocType].title}
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">
                  Uploaded: {selectedApp.documents[activeDocType].uploadedDate}
                </span>
              </div>

              {/* Realistic Document Canvas Preview */}
              <div className="relative p-6 rounded-xl bg-background border-2 border-dashed border-border/80 min-h-[220px] flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary-light text-primary flex items-center justify-center font-bold text-xs">
                        GOV
                      </div>
                      <div>
                        <span className="font-bold text-xs text-foreground block">
                          Official Verified Document Copy
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          Document Token ID: {selectedApp.documents[activeDocType].id}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-foreground border border-border">
                      {selectedApp.documents[activeDocType].type}
                    </span>
                  </div>

                  <div className="p-4 rounded-lg bg-card border border-border space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Applicant Name:</span>
                      <span className="font-bold text-foreground">{selectedApp.workerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Designated Trade:</span>
                      <span className="font-semibold text-primary">{selectedApp.trade}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Attestation Desk:</span>
                      <span className="text-foreground">
                        {selectedApp.documents[activeDocType].verifiedBy || "Bengaluru Shramik Audit Desk"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-verified" />
                    Biometrically encrypted against UIDAI/NCVT registry
                  </span>
                  <span className="font-semibold text-foreground">Status: Ready for Attestation</span>
                </div>
              </div>
            </div>

            {/* AUDIT LOG & NOTE LOGGER */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-card space-y-4">
              <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Official Audit Trail & Committee Notes
              </h3>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedApp.auditNotes.map((note, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-background border border-border text-xs space-y-0.5">
                    <span className="font-mono text-[10px] text-muted-foreground block">{note.split(":")[0]}</span>
                    <span className="text-foreground font-medium">{note.split(":").slice(1).join(":")}</span>
                  </div>
                ))}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddAuditNote} className="flex gap-2 pt-2 border-t border-border">
                <Input
                  value={newAuditNote}
                  onChange={(e) => setNewAuditNote(e.target.value)}
                  placeholder="Log an audit note (e.g. ITI certificate verified against NCVT database)..."
                  className="h-10 text-xs flex-1"
                />
                <Button size="sm" variant="primary" type="submit" className="h-10 px-4 text-xs whitespace-nowrap">
                  <Send className="w-3.5 h-3.5 mr-1" /> Log Audit Note
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

