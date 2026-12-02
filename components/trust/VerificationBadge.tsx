import React from "react";
import { cn } from "@/lib/utils";
import { VerificationProfile, VerificationStatus } from "@/types";
import { CheckCircle2, Clock, XCircle, ShieldCheck } from "lucide-react";

interface VerificationBadgeProps {
  verification: VerificationProfile;
  variant?: "full" | "compact" | "inline";
  className?: string;
}

export function VerificationBadge({
  verification,
  variant = "full",
  className,
}: VerificationBadgeProps) {
  const getStatusIcon = (status: VerificationStatus) => {
    switch (status) {
      case "verified":
        return <CheckCircle2 className="w-3.5 h-3.5 text-verified" />;
      case "pending":
        return <Clock className="w-3.5 h-3.5 text-pending" />;
      case "rejected":
        return <XCircle className="w-3.5 h-3.5 text-rejected" />;
    }
  };

  const getStatusBadgeClass = (status: VerificationStatus) => {
    switch (status) {
      case "verified":
        return "bg-verified-bg text-verified border-verified-border";
      case "pending":
        return "bg-pending-bg text-pending border-pending-border";
      case "rejected":
        return "bg-rejected-bg text-rejected border-rejected-border";
    }
  };

  if (variant === "inline") {
    const isAllVerified =
      verification.identity.status === "verified" &&
      verification.qualification.status === "verified" &&
      verification.background.status === "verified";

    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
          isAllVerified
            ? "bg-verified-bg text-verified border-verified-border"
            : "bg-pending-bg text-pending border-pending-border",
          className
        )}
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>{isAllVerified ? "Coop Tri-Pillar Verified" : "Verification In-Progress"}</span>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className={cn("inline-flex items-center gap-1.5 text-xs font-sans", className)}>
        <span
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold",
            getStatusBadgeClass(verification.identity.status)
          )}
          title={`Identity: ${verification.identity.status}`}
        >
          {getStatusIcon(verification.identity.status)} ID
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold",
            getStatusBadgeClass(verification.qualification.status)
          )}
          title={`Qualification: ${verification.qualification.status}`}
        >
          {getStatusIcon(verification.qualification.status)} Skill
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold",
            getStatusBadgeClass(verification.background.status)
          )}
          title={`Background: ${verification.background.status}`}
        >
          {getStatusIcon(verification.background.status)} Police
        </span>
      </div>
    );
  }

  // Full 3-Pillar Breakdown Panel
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-3 sm:p-4 shadow-subtle space-y-3",
        className
      )}
    >
      <div className="flex items-center justify-between pb-2 border-b border-border/70">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-primary-light text-primary flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground">
              Tri-Pillar Verification Status
            </h4>
            <span className="text-[10px] text-muted-foreground block">
              Audited by Cooperative Society Secretariat
            </span>
          </div>
        </div>
        <span
          className={cn(
            "text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border",
            verification.overallStatus === "verified"
              ? "bg-verified-bg text-verified border-verified-border"
              : "bg-pending-bg text-pending border-pending-border"
          )}
        >
          {verification.overallStatus}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        {/* Pillar 1: Identity */}
        <div
          className={cn(
            "p-2.5 rounded-lg border space-y-1 transition-all",
            getStatusBadgeClass(verification.identity.status)
          )}
        >
          <div className="flex items-center justify-between font-bold">
            <span>1. Identity</span>
            {getStatusIcon(verification.identity.status)}
          </div>
          <p className="text-[10px] opacity-85 leading-tight">
            {verification.identity.documentType || "Aadhaar e-KYC"}
          </p>
          <span className="text-[9px] uppercase font-semibold block pt-0.5 opacity-75">
            {verification.identity.status}
          </span>
        </div>

        {/* Pillar 2: Qualification */}
        <div
          className={cn(
            "p-2.5 rounded-lg border space-y-1 transition-all",
            getStatusBadgeClass(verification.qualification.status)
          )}
        >
          <div className="flex items-center justify-between font-bold">
            <span>2. Qualification</span>
            {getStatusIcon(verification.qualification.status)}
          </div>
          <p className="text-[10px] opacity-85 leading-tight truncate">
            {verification.qualification.issuingAuthority || "NSDC / ITI"}
          </p>
          <span className="text-[9px] uppercase font-semibold block pt-0.5 opacity-75">
            {verification.qualification.status}
          </span>
        </div>

        {/* Pillar 3: Background */}
        <div
          className={cn(
            "p-2.5 rounded-lg border space-y-1 transition-all",
            getStatusBadgeClass(verification.background.status)
          )}
        >
          <div className="flex items-center justify-between font-bold">
            <span>3. Background</span>
            {getStatusIcon(verification.background.status)}
          </div>
          <p className="text-[10px] opacity-85 leading-tight">
            State Police Clearance
          </p>
          <span className="text-[9px] uppercase font-semibold block pt-0.5 opacity-75">
            {verification.background.status}
          </span>
        </div>
      </div>
    </div>
  );
}

