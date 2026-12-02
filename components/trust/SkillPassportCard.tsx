import React from "react";
import { cn } from "@/lib/utils";
import { SkillPassport, VerificationProfile } from "@/types";
import { PassportBorder } from "@/components/brand/PassportBorder";
import { QRCode } from "@/components/trust/QRCode";
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { Award, ShieldCheck, CheckCircle2, Calendar, Building, Sparkles } from "lucide-react";

interface SkillPassportCardProps {
  passport: SkillPassport;
  verification?: VerificationProfile;
  className?: string;
  variant?: "full" | "glimpse";
}

export function SkillPassportCard({
  passport,
  verification,
  className,
  variant = "full",
}: SkillPassportCardProps) {
  const {
    passportId,
    workerName,
    issuingSociety,
    societyRegistrationNo,
    issuedDate,
    validThrough,
    skills,
    trainingHistory,
    qrVerificationUrl,
  } = passport;

  if (variant === "glimpse") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-primary/20 bg-gradient-to-br from-card to-primary-light/40 p-4 shadow-card space-y-3",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
              DSP
            </div>
            <div>
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-primary">
                Digital Skill Passport
              </h4>
              <span className="text-[10px] text-muted-foreground font-mono">{passportId}</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
            Active Valid
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {skills.slice(0, 2).map((sk) => (
            <span
              key={sk.id}
              className="text-xs px-2.5 py-1 rounded-md bg-white border border-border font-medium text-foreground"
            >
              ★ {sk.name} ({sk.level})
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
          <span>Issued: {issuingSociety}</span>
          <span className="font-semibold text-primary">Valid till {validThrough}</span>
        </div>
      </div>
    );
  }

  return (
    <PassportBorder className={cn("max-w-xl mx-auto shadow-elevated", className)}>
      <div className="space-y-6">
        {/* Passport Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border/80">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3 h-3" />
              Official Credential
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Digital Skill Passport
            </h2>
            <p className="font-sans text-xs text-muted-foreground">
              National Federation of Labour Cooperatives • Digital Registry
            </p>
          </div>

          <div className="sm:text-right shrink-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground block">
              Passport Token ID
            </span>
            <span className="font-mono text-xs font-bold text-primary px-2.5 py-1 rounded-md bg-muted border border-border inline-block">
              {passportId}
            </span>
          </div>
        </div>

        {/* Worker Details & Issuing Society */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/40 p-4 rounded-xl border border-border/80">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Credential Bearer
            </span>
            <h3 className="font-sans text-lg font-bold text-foreground">{workerName}</h3>
            <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-verified" />
              <span>Full Member in Good Standing</span>
            </div>
          </div>

          <div className="space-y-1 sm:text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex sm:justify-end items-center gap-1">
              <Building className="w-3 h-3" /> Issuing Cooperative
            </span>
            <h4 className="font-sans text-xs font-bold text-foreground">{issuingSociety}</h4>
            <span className="text-[10px] text-muted-foreground font-mono block">
              Reg: {societyRegistrationNo}
            </span>
            <div className="flex sm:justify-end items-center gap-1 text-[11px] text-muted-foreground font-medium pt-1">
              <Calendar className="w-3 h-3" />
              <span>Valid: {issuedDate} — {validThrough}</span>
            </div>
          </div>
        </div>

        {/* Verification Status (if provided) */}
        {verification && (
          <VerificationBadge verification={verification} variant="compact" />
        )}

        {/* Verified Skills List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Award className="w-4 h-4 text-accent" />
              Accredited Trade Competencies
            </h4>
            <span className="text-[10px] text-muted-foreground">
              NSDC & Cooperative Evaluated
            </span>
          </div>

          <div className="space-y-2">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between p-3 rounded-xl bg-card border border-border shadow-subtle hover:border-primary/30 transition-colors"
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
                    Accredited by: {skill.accreditedBy} • Certified {skill.certifiedDate}
                  </span>
                </div>
                <ShieldCheck className="w-4 h-4 text-verified shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Training Record */}
        {trainingHistory.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Formal Skill & Safety Courses
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {trainingHistory.map((tr, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-background border border-border/70 text-xs flex items-center justify-between"
                >
                  <div>
                    <span className="font-medium text-foreground block">{tr.courseName}</span>
                    <span className="text-[11px] text-muted-foreground">{tr.institute}</span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-muted text-foreground">
                    {tr.grade}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QR Code Verification Section */}
        <div className="pt-4 border-t border-border flex flex-col items-center">
          <QRCode value={qrVerificationUrl} size={150} />
        </div>
      </div>
    </PassportBorder>
  );
}

