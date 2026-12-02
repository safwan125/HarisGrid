"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { MOCK_ENTERPRISE_DATA } from "@/data/enterprise";
import { EnterpriseMaintenanceTicket } from "@/types";
import { formatINR } from "@/lib/formatters";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Plus,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  Users,
  Repeat,
  Download,
  Receipt,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-static";

export default function EnterpriseOverviewPage() {
  const contract = MOCK_ENTERPRISE_DATA[0];
  const [tickets, setTickets] = useState<EnterpriseMaintenanceTicket[]>(contract.activeTickets);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [newBulkFacility, setNewBulkFacility] = useState(contract.facilities[0].name);
  const [newBulkTrade, setNewBulkTrade] = useState("HVAC & Chiller Deep Maintenance");
  const [newBulkWorkers, setNewBulkWorkers] = useState("4");
  const [newBulkNotice, setNewBulkNotice] = useState<string | null>(null);

  const handleCreateBulkRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const newTicket: EnterpriseMaintenanceTicket = {
      id: `tkt-ent-${Math.floor(1000 + Math.random() * 9000)}`,
      ticketCode: `MAN-BLR-0${Math.floor(900 + Math.random() * 99)}`,
      facilityId: contract.facilities[0].id,
      facilityName: newBulkFacility,
      city: "Bengaluru",
      serviceType: newBulkTrade,
      scheduledDate: "Scheduled Next Monday",
      recurrence: "Monthly Recurring",
      status: "Scheduled",
      assignedWorkersCount: parseInt(newBulkWorkers, 10) || 3,
      assignedWorkersNames: ["Ramesh Kumar Sharma", "Ananya Sengupta", "Naveen Raj"],
      cooperativeSociety: "Bengaluru Shramik Sahakari Sangha",
      totalCost: 24500,
      slaCompliance: "On-Track",
    };

    setTickets((prev) => [newTicket, ...prev]);
    setBulkModalOpen(false);
    setNewBulkNotice(`Bulk work order ${newTicket.ticketCode} scheduled for ${newBulkFacility}.`);
    setTimeout(() => setNewBulkNotice(null), 4000);
  };

  const getStatusBadge = (status: EnterpriseMaintenanceTicket["status"]) => {
    switch (status) {
      case "In-Progress":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20 flex items-center gap-1 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            In-Progress
          </span>
        );
      case "Scheduled":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border w-fit">
            Scheduled
          </span>
        );
      case "Completed":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 w-fit">
            Completed
          </span>
        );
      case "Pending Approval":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 w-fit">
            Pending Approval
          </span>
        );
    }
  };

  return (
    <DashboardShell activeSociety="Federation Institutional Enterprise Cell" portalRole="enterprise">
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Top Header & Contract Tier */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border shadow-card">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-accent">
                Institutional Enterprise SLA
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary-light text-primary border border-primary/20">
                {contract.contractTier}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              {contract.clientName}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-2">
              <span>GSTIN: <strong>{contract.gstin}</strong></span>
              <span>•</span>
              <span>Master Contract: <strong>{contract.validFrom} to {contract.validThrough}</strong></span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              size="md"
              variant="primary"
              onClick={() => setBulkModalOpen(true)}
              className="text-xs font-bold shadow-subtle min-h-[44px]"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              New Bulk Request
            </Button>
          </div>
        </div>

        {/* Notice Banner */}
        {newBulkNotice && (
          <div className="p-4 rounded-xl bg-verified-bg border border-verified-border text-xs text-verified font-bold flex items-center justify-between animate-in fade-in">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {newBulkNotice}
            </span>
          </div>
        )}

        {/* 1. MULTI-LOCATION SUMMARY & BILLING TILES */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-primary" /> Facilities Covered
            </span>
            <div className="font-display text-3xl font-bold text-foreground">
              {contract.totalFacilitiesCovered} Campuses
            </div>
            <span className="text-[11px] text-muted-foreground">
              Bengaluru & Pune Corridors
            </span>
          </div>

          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-accent" /> Billed This Quarter
            </span>
            <div className="font-display text-3xl font-bold text-primary">
              {formatINR(contract.billingSummary.billedThisQuarter)}
            </div>
            <span className="text-[11px] text-muted-foreground">
              Pending: {formatINR(contract.billingSummary.pendingInvoices)}
            </span>
          </div>

          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-verified" /> Welfare Accrued (6%)
            </span>
            <div className="font-display text-3xl font-bold text-accent">
              {formatINR(contract.billingSummary.welfareContributionAccrued)}
            </div>
            <span className="text-[11px] text-verified font-semibold">
              Funded to Worker Wallets
            </span>
          </div>

          <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> SLA Compliance
            </span>
            <div className="font-display text-3xl font-bold text-foreground">
              100% Met
            </div>
            <span className="text-[11px] text-emerald-800 font-semibold">
              Zero Safety Violations
            </span>
          </div>
        </div>

        {/* 2. MULTI-LOCATION CAMPUS SUMMARY */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Covered Hospital Facilities & Campuses ({contract.facilities.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Supervised by localized district cooperative societies with dedicated emergency dispatch squads.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contract.facilities.map((fac) => (
              <div
                key={fac.id}
                className="p-4 rounded-xl bg-background border border-border shadow-subtle space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                      {fac.city} Campus
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-verified-bg text-verified border border-verified-border">
                      {fac.activeRequests} Active
                    </span>
                  </div>
                  <h3 className="font-sans text-sm font-bold text-foreground">
                    {fac.name}
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-accent shrink-0" />
                    <span className="truncate">{fac.address}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-border/70 text-[11px] text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Facility Footprint:</span>
                    <span className="font-mono font-semibold text-foreground">
                      {fac.sqFootage.toLocaleString("en-IN")} sq.ft
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Supervising Society:</span>
                    <span className="font-medium text-primary truncate max-w-[150px]">
                      {fac.assignedSupervisingSociety.split(" ")[0]}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ACTIVE & SCHEDULED MAINTENANCE TICKETS */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-accent" />
                Active & Recurring Maintenance Tickets ({tickets.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                All assigned technicians are tri-pillar verified master tradesmen.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setBulkModalOpen(true)}
                className="text-xs min-h-[38px]"
              >
                <Repeat className="w-3.5 h-3.5 mr-1" />
                Schedule Recurring Audit
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket</TableHead>
                  <TableHead>Facility & Scope</TableHead>
                  <TableHead>Schedule / Recurrence</TableHead>
                  <TableHead>Assigned Crew</TableHead>
                  <TableHead>Cost (INR)</TableHead>
                  <TableHead>SLA</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((tkt) => (
                  <TableRow key={tkt.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary whitespace-nowrap">
                      {tkt.ticketCode}
                    </TableCell>

                    <TableCell>
                      <div className="space-y-0.5">
                        <span className="font-bold text-foreground block text-xs">
                          {tkt.facilityName}
                        </span>
                        <span className="text-xs text-muted-foreground block">
                          {tkt.serviceType}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-xs whitespace-nowrap">
                      <span className="font-medium text-foreground block">{tkt.scheduledDate}</span>
                      <span className="text-[10px] text-muted-foreground">{tkt.recurrence}</span>
                    </TableCell>

                    <TableCell className="text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-6 h-6 rounded-full bg-primary-light text-primary flex items-center justify-center font-bold text-[10px]">
                          {tkt.assignedWorkersCount}
                        </div>
                        <span className="text-muted-foreground text-[11px] truncate max-w-[140px]">
                          {tkt.assignedWorkersNames.join(", ")}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="font-mono text-xs font-bold text-foreground whitespace-nowrap">
                      {formatINR(tkt.totalCost)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {tkt.slaCompliance}
                      </span>
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      {getStatusBadge(tkt.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* 4. BILLING & RECURRING SHORTCUTS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl border border-border p-5 shadow-card space-y-3">
            <h3 className="font-sans text-sm font-bold text-foreground flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" />
              Consolidated Enterprise Billing Summary
            </h3>
            <p className="text-xs text-muted-foreground">
              Direct GST input tax credit invoice consolidated monthly with 6% welfare transparency certificate.
            </p>
            <div className="p-4 rounded-xl bg-background border border-border text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Quarter Subtotal:</span>
                <span className="font-mono font-bold text-foreground">{formatINR(4860000)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">GST Accrued (18%):</span>
                <span className="font-mono text-foreground">{formatINR(874800)}</span>
              </div>
              <div className="flex justify-between text-accent font-semibold">
                <span>Direct Worker Welfare Accrual (6%):</span>
                <span className="font-mono">{formatINR(291600)}</span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-5 shadow-card space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="font-sans text-sm font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                Cooperative Workforce Assurance Guarantee
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                All institutional work orders are insured up to ₹50,00,000 through the Central Federation Escrow Fund.
                Every deployed worker receives guaranteed fair wages and certified protective equipment.
              </p>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBulkModalOpen(true)}
                className="w-full text-xs min-h-[40px]"
              >
                Configure Recurring Preventive Maintenance SLA
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Bulk Maintenance Modal Dialog */}
      <Dialog
        open={bulkModalOpen}
        onOpenChange={setBulkModalOpen}
        title="Schedule Bulk Institutional Maintenance Work Order"
        description="Deploy a vetted multi-worker team from Bengaluru Shramik Sahakari Sangha."
      >
        <form onSubmit={handleCreateBulkRequest} className="space-y-4 pt-2 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-muted-foreground uppercase text-[10px]">
              Select Hospital Campus
            </label>
            <select
              value={newBulkFacility}
              onChange={(e) => setNewBulkFacility(e.target.value)}
              className="w-full h-11 rounded-xl border border-input bg-card px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {contract.facilities.map((fac) => (
                <option key={fac.id} value={fac.name}>
                  {fac.name} ({fac.city})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted-foreground uppercase text-[10px]">
              Service Trade Scope
            </label>
            <select
              value={newBulkTrade}
              onChange={(e) => setNewBulkTrade(e.target.value)}
              className="w-full h-11 rounded-xl border border-input bg-card px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="HVAC & Chiller Deep Maintenance">
                HVAC & Chiller Deep Maintenance (Clean Room SLA)
              </option>
              <option value="Biomedical Three-Phase Earthing Inspection">
                Biomedical Three-Phase Earthing Inspection
              </option>
              <option value="Rooftop Solar PV String Inverter Overhaul">
                Rooftop Solar PV String Inverter Overhaul
              </option>
              <option value="Sanitary Water Treatment & Reverse Osmosis">
                Sanitary Water Treatment & Reverse Osmosis Membrane
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted-foreground uppercase text-[10px]">
              Technician Squad Size
            </label>
            <Input
              type="number"
              min={1}
              max={12}
              value={newBulkWorkers}
              onChange={(e) => setNewBulkWorkers(e.target.value)}
              placeholder="Number of certified workers"
              helperText="Assigned in accordance with cooperative safety supervisor ratios"
            />
          </div>

          <div className="p-3 rounded-xl bg-primary-light text-primary text-[11px] space-y-1">
            <span className="font-bold block">Cooperative SLA Assurance:</span>
            <span>All deployed crew members carry verified Digital Skill Passports and safety clearance cards.</span>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button size="sm" variant="outline" type="button" onClick={() => setBulkModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" type="submit" className="font-bold">
              Confirm & Dispatch Work Order
            </Button>
          </div>
        </form>
      </Dialog>
    </DashboardShell>
  );
}

