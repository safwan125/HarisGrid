"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WorkerShell } from "@/components/layout/WorkerShell";
import { PassportBorder } from "@/components/brand/PassportBorder";
import { WeaveCorner } from "@/components/brand/WeaveCorner";
import { QRCode } from "@/components/trust/QRCode";
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MOCK_WORKERS } from "@/data/workers";
import {
  Award,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Building,
  Sparkles,
  Share2,
  Download,
  Lock,
  ArrowLeft,
  FileCheck,
  Star,
  ExternalLink,
} from "lucide-react";

export const dynamic = "force-static";

export default function WorkerPassportPage() {
  const worker = MOCK_WORKERS[0];
  const { passport, verification } = worker;
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(passport.qrVerificationUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    }
  };

  return (
    <WorkerShell
      workerName={worker.name}
      isAvailable={worker.isAvailable}
      welfareBalance={worker.welfare.currentBalance}
    >
      <div className="space-y-6 pb-24 md:pb-12 max-w-xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/worker/home"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Worker Dashboard</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground transition-colors"
            >
              <Share2 className="w-3 h-3" />
              <span>{copySuccess ? "Copied Link!" : "Share QR"}</span>
            </button>
          </div>
        </div>

        {/* PASSPORT SECURITY CONTAINER (With Guilloche Border & Microtext) */}
        <PassportBorder className="shadow-elevated relative bg-white">
          <WeaveCorner position="top-right" size={32} />
          <WeaveCorner position="bottom-left" size={32} />

          <div className="space-y-6">
            {/* Header: Federal Registry Seal */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-border/80">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-light text-primary text-[10px] font-bold uppercase tracking-widest">
                  <Sparkles className="w-3 h-3" />
                  National Cooperative Registry
                </div>
                <h1 className="font-display text-2xl font-bold text-foreground">
                  Digital Skill Passport
                </h1>
                <p className="text-xs text-muted-foreground">
                  Official Attested Trade Credential • Republic of India
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground block">
                  Credential Token
                </span>
                <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-muted border border-border inline-block">
                  {passport.passportId}
                </span>
              </div>
            </div>

            {/* Bearer Identity & Issuing Cooperative Box */}
            <div className="bg-[#fbf9f5] rounded-xl p-4 border border-border space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Credential Bearer
                  </span>
                  <h2 className="font-sans text-lg font-bold text-foreground">
                    {passport.workerName}
                  </h2>
                  <span className="text-xs font-semibold text-primary block">
                    {worker.primarySkill} • Master Craftsman Tier
                  </span>
                  <span className="text-[11px] text-muted-foreground block">
                    Member ID: WRK-2018-091 • {worker.experienceYears} Years Verified Trade Experience
                  </span>
                </div>

                <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-base shrink-0 shadow-sm border border-primary/20">
                  RK
                </div>
              </div>

              <div className="pt-2 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Building className="w-3 h-3" /> Issuing Cooperative Society
                  </span>
                  <span className="font-semibold text-foreground block">
                    {passport.issuingSociety}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    Reg: {passport.societyRegistrationNo}
                  </span>
                </div>

                <div className="sm:text-right space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex sm:justify-end items-center gap-1">
                    <Calendar className="w-3 h-3" /> Credential Term
                  </span>
                  <span className="text-[11px] font-medium text-foreground block">
                    Issued: {passport.issuedDate}
                  </span>
                  <span className="text-[11px] font-bold text-verified block">
                    Valid Through: {passport.validThrough}
                  </span>
                </div>
              </div>
            </div>

            {/* Tri-Pillar Verification Summary */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-verified" />
                  Tri-Pillar Cooperative Audit
                </h3>
                <span className="text-[10px] font-bold text-verified uppercase">
                  100% Cleared
                </span>
              </div>
              <VerificationBadge verification={verification} variant="compact" />
            </div>

            {/* Verified Skills & Accreditations */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-accent" />
                  Verified Skills & Competencies
                </h3>
                <span className="text-[10px] text-muted-foreground">
                  NSDC / NCVT Attested
                </span>
              </div>

              <div className="space-y-2">
                {passport.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="p-3 rounded-xl bg-card border border-border shadow-subtle flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-sans text-xs sm:text-sm font-semibold text-foreground">
                          {skill.name}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-light text-primary">
                          {skill.level}
                        </span>
                      </div>
                      <span className="text-[11px] text-muted-foreground block">
                        Accredited by: {skill.accreditedBy} • Certified on {skill.certifiedDate}
                      </span>
                    </div>

                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                  </div>
                ))}
              </div>
            </div>

            {/* Formal Training & Safety Records */}
            {passport.trainingHistory.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-primary" />
                  Mandatory Safety & Continuing Education
                </h3>
                <div className="space-y-2">
                  {passport.trainingHistory.map((tr, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-background border border-border/80 flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-medium text-foreground block">{tr.courseName}</span>
                        <span className="text-[11px] text-muted-foreground">{tr.institute}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-card border border-border text-foreground block">
                          {tr.grade}
                        </span>
                        <span className="text-[10px] text-muted-foreground block mt-0.5">
                          {tr.completionDate}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Verified Service Feedback */}
            {passport.recentServiceHistory.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  Verified Client Service History
                </h3>
                <div className="space-y-2">
                  {passport.recentServiceHistory.map((hist) => (
                    <div
                      key={hist.id}
                      className="p-3 rounded-xl bg-card border border-border shadow-subtle space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-foreground">{hist.serviceName}</span>
                        <span className="font-mono text-xs font-bold text-amber-800">
                          ★ {hist.rating}.0
                        </span>
                      </div>
                      <p className="text-muted-foreground italic text-[11px]">
                        &ldquo;{hist.customerFeedback}&rdquo;
                      </p>
                      <span className="text-[10px] text-muted-foreground block">
                        Completed on {hist.completedDate} • Verified client inspection
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MANDATORY PURE SVG QR CODE COMPONENT & PRIVACY DISCLAIMER */}
            <div className="pt-4 border-t border-border flex flex-col items-center space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Public Ledger Attestation Token
              </span>

              {/* Zero-dependency mathematical SVG QR code */}
              <QRCode
                value={passport.qrVerificationUrl}
                size={160}
                showPrivacyNote={true}
              />
            </div>
          </div>
        </PassportBorder>

        {/* Credential Action Shortcuts */}
        <div className="p-4 rounded-2xl bg-card border border-border shadow-card flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <span className="font-bold text-foreground block">Verification Ledger Link</span>
            <span className="text-muted-foreground font-mono text-[11px] truncate max-w-xs block">
              {passport.qrVerificationUrl}
            </span>
          </div>

          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary-hover transition-colors whitespace-nowrap min-h-[38px]"
          >
            {copySuccess ? "Copied!" : "Copy URL"}
          </button>
        </div>
      </div>
    </WorkerShell>
  );
}

