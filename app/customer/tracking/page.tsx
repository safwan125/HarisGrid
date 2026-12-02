"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { BookingStatusStepper } from "@/components/trust/BookingStatusStepper";
import { StylizedMap } from "@/components/maps/StylizedMap";
import { VerificationBadge } from "@/components/trust/VerificationBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MOCK_BOOKINGS } from "@/data/bookings";
import { MOCK_WORKERS } from "@/data/workers";
import { BookingStatus } from "@/types";
import { formatPhone, formatINR } from "@/lib/formatters";
import {
  Phone,
  MessageSquare,
  ShieldAlert,
  ArrowRight,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Award,
  Sparkles,
} from "lucide-react";

export default function CustomerTrackingPage() {
  const defaultBooking = MOCK_BOOKINGS[0];
  const assignedWorker = MOCK_WORKERS[0];

  const [bookingStatus, setBookingStatus] = useState<BookingStatus>("worker_travelling");
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  // Dynamic ETA calculation based on status
  const getEtaLabel = (status: BookingStatus) => {
    switch (status) {
      case "request_submitted":
      case "finding_workers":
        return "Matching nearby technician...";
      case "worker_notified":
        return "Awaiting worker confirmation";
      case "worker_accepted":
        return "Accepted • Preparing tools";
      case "worker_travelling":
        return "12 mins (1.4 km away)";
      case "worker_arrived":
        return "Arrived at your site entrance";
      case "service_started":
        return "Service in progress (Est. 45m)";
      case "service_completed":
        return "Work completed • Review & sign off";
      case "payment_settled":
        return "Settled • ₹944 paid";
    }
  };

  return (
    <CustomerShell>
      <div className="max-w-md md:max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 md:pb-12">
        {/* Top Header Card */}
        <div className="bg-card rounded-2xl p-4 sm:p-5 border border-border shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-primary px-2.5 py-0.5 rounded bg-primary-light">
                {defaultBooking.bookingCode}
              </span>
              <span className="text-xs text-muted-foreground">• {defaultBooking.scheduledTime}</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground">
              {defaultBooking.serviceName}
            </h1>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="truncate">{defaultBooking.customerAddress}</span>
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-border">
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
              Live ETA
            </span>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-verified-bg text-verified border border-verified-border text-xs font-bold">
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>{getEtaLabel(bookingStatus)}</span>
            </div>
          </div>
        </div>

        {/* Live Vector Map with Route Trajectory */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              Technician Live Trajectory
            </h3>
            <span className="text-[11px] text-primary font-semibold">GPS Active</span>
          </div>

          <StylizedMap
            customerCoords={{ x: 50, y: 50, label: "Your Location (Flat 402)" }}
            workerTrackingCoords={
              bookingStatus === "worker_travelling"
                ? { x: 34, y: 36, label: "Ramesh Sharma En-Route", etaMinutes: 12 }
                : undefined
            }
            height={260}
          />
        </div>

        {/* Worker Profile Card with Direct Actions */}
        <div className="bg-card rounded-2xl p-5 border border-border shadow-card space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-sm">
                RK
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-sans text-base font-bold text-foreground">
                    {assignedWorker.name}
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-verified" title="Active Member" />
                </div>
                <span className="text-xs font-semibold text-primary block">
                  {assignedWorker.primarySkill} (Master Craftsman)
                </span>
                <span className="text-[11px] text-muted-foreground block">
                  {assignedWorker.cooperativeSocietyName}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="font-sans text-xs font-bold text-amber-800 flex items-center justify-end gap-1">
                ★ {assignedWorker.rating.toFixed(2)}
              </span>
              <span className="text-[10px] text-muted-foreground block">
                {assignedWorker.totalReviews} reviews
              </span>
            </div>
          </div>

          {/* Tri-Pillar Verification Badge */}
          <div className="pt-2">
            <VerificationBadge verification={assignedWorker.verification} variant="compact" />
          </div>

          {/* Quick Contact & Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-border/80">
            <a
              href={`tel:${assignedWorker.phone}`}
              className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold min-h-[44px] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-primary" />
              <span>Call Technician</span>
            </a>

            <a
              href={`https://wa.me/${assignedWorker.phone.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-xs font-semibold min-h-[44px] transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-accent" />
              <span>Message</span>
            </a>

            <Link
              href="/worker/passport"
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-primary-light text-primary hover:bg-primary-light/80 text-xs font-semibold min-h-[44px] transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              <span>View Passport</span>
            </Link>
          </div>
        </div>

        {/* 9-STATUS BOOKING STEPPER (With small demo advance control) */}
        <div className="bg-card rounded-2xl p-5 sm:p-6 border border-border shadow-card space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Booking Progress & Work Order
              </h2>
              <p className="text-xs text-muted-foreground">
                9 verified operational milestones backed by cooperative SLA.
              </p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-light text-primary uppercase">
              Live State
            </span>
          </div>

          <BookingStatusStepper
            currentStatus={bookingStatus}
            onStatusChange={(newStatus) => setBookingStatus(newStatus)}
            showDemoControl={true}
          />
        </div>

        {/* Payment Shortcut Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-card to-primary-light/30 border border-primary/20 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
              Ready for Settlement?
            </span>
            <h3 className="font-sans text-base font-bold text-foreground">
              Transparent Wage Breakdown Available
            </h3>
            <p className="text-xs text-muted-foreground">
              Total: {formatINR(defaultBooking.wageBreakdown.totalPayable)} • Inspect the 80/10/6/4 cooperative split.
            </p>
          </div>

          <Link href="/customer/payment">
            <Button size="md" variant="primary" className="whitespace-nowrap shadow-subtle min-h-[44px] w-full sm:w-auto">
              <CreditCard className="w-4 h-4 mr-2" />
              View & Settle Payment
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Cooperative Support Escalation Button */}
        <div className="pt-2 text-center">
          <button
            onClick={() => setSupportModalOpen(true)}
            className="text-xs text-muted-foreground hover:text-rejected font-medium inline-flex items-center gap-1.5 transition-colors p-2"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rejected" />
            <span>Need Help? Escalate to Indiranagar Society Oversight Desk</span>
          </button>
        </div>

        {/* Emergency Escalation Modal */}
        {supportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-xs">
            <div className="bg-card max-w-sm w-full rounded-2xl p-6 border border-border shadow-elevated space-y-4">
              <div className="flex items-center gap-2 text-rejected font-bold text-sm">
                <ShieldAlert className="w-5 h-5" />
                <span>Society Grievance & Escalation</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                If the technician is delayed beyond 15 minutes past ETA or you need immediate electrical assistance,
                the Bengaluru Shramik Sahakari Sangha duty manager is available directly.
              </p>
              <div className="p-3 rounded-xl bg-muted text-xs space-y-1">
                <div className="font-bold text-foreground">Duty Manager: Smt. Jayamma N.</div>
                <div className="text-primary font-mono font-semibold">+91 94481 20394</div>
                <div className="text-[10px] text-muted-foreground">Toll-free emergency cooperative desk</div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={() => setSupportModalOpen(false)}>
                  Close
                </Button>
                <a href="tel:+919448120394">
                  <Button size="sm" variant="destructive">
                    Call Society Desk
                  </Button>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}

