"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  UserCheck,
  Award,
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  ChevronLeft,
  Search,
  Plus,
  AlertCircle,
  FileText,
  MapPin,
  Phone,
  Briefcase,
  Check,
} from "lucide-react";

type VerificationStatus = "pending" | "verified" | "rejected";

interface EmployeeApplication {
  id: string;
  name: string;
  role: string;
  society: string;
  phone: string;
  location: string;
  experienceYears: number;
  appliedDate: string;
  steps: {
    identity: VerificationStatus;
    qualification: VerificationStatus;
    background: VerificationStatus;
  };
  documents: {
    idProofName: string;
    idReferenceMasked: string;
    skillCertName: string;
    certNumber: string;
    policeClearanceName: string;
  };
  auditNotes: string[];
}

const INITIAL_APPLICATIONS: EmployeeApplication[] = [
  {
    id: "EMP-2026-084",
    name: "Rameshwar Kulkarni",
    role: "Master Electrician & Solar Installer",
    society: "Bengaluru Shramik Sahakari Sangha",
    phone: "+91 98450 23190",
    location: "Indiranagar Hub, Zone 4",
    experienceYears: 7,
    appliedDate: "01 Dec 2026",
    steps: {
      identity: "verified",
      qualification: "pending",
      background: "pending",
    },
    documents: {
      idProofName: "Biometric e-KYC Attestation.pdf",
      idReferenceMasked: "KYC-VERIFIED-8841",
      skillCertName: "NSDC_Level4_Electrician_Cert.pdf",
      certNumber: "NSDC/EL/2023/90412",
      policeClearanceName: "District_Clearance_Certificate.pdf",
    },
    auditNotes: [
      "01 Dec 2026: Biometric e-KYC matched successfully at Hub Desk.",
    ],
  },
  {
    id: "EMP-2026-085",
    name: "Sunita Devi",
    role: "Senior Home Healthcare & Elder Care",
    society: "Mysuru Mahila Seva Cooperative",
    phone: "+91 97312 88410",
    location: "Jayanagar Hub, Zone 2",
    experienceYears: 5,
    appliedDate: "02 Dec 2026",
    steps: {
      identity: "pending",
      qualification: "pending",
      background: "pending",
    },
    documents: {
      idProofName: "Voter_ID_and_Address_Proof.pdf",
      idReferenceMasked: "KYC-PENDING-4102",
      skillCertName: "NCVT_Nursing_Assistant_Diploma.pdf",
      certNumber: "NCVT/HC/2022/5519",
      policeClearanceName: "Local_Station_NOC_2026.pdf",
    },
    auditNotes: ["02 Dec 2026: Application submitted via field coordinator."],
  },
  {
    id: "EMP-2026-086",
    name: "Arjun Nair",
    role: "EV Charger & Smart Meter Technician",
    society: "Bengaluru Shramik Sahakari Sangha",
    phone: "+91 99001 44721",
    location: "Whitefield Hub, Zone 1",
    experienceYears: 4,
    appliedDate: "29 Nov 2026",
    steps: {
      identity: "verified",
      qualification: "verified",
      background: "verified",
    },
    documents: {
      idProofName: "Biometric e-KYC Attestation.pdf",
      idReferenceMasked: "KYC-VERIFIED-3390",
      skillCertName: "ITI_Electrical_EV_Specialization.pdf",
      certNumber: "ITI/KA/2024/1182",
      policeClearanceName: "State_Background_Clearance.pdf",
    },
    auditNotes: [
      "29 Nov 2026: All three verification pillars approved by committee.",
    ],
  },
];

const STEPS = [
  {
    key: "identity" as const,
    stepNumber: 1,
    title: "Identity & e-KYC",
    subtitle: "Biometric & address attestation",
    icon: UserCheck,
  },
  {
    key: "qualification" as const,
    stepNumber: 2,
    title: "Trade Qualification",
    subtitle: "NSDC / NCVT skill credentials",
    icon: Award,
  },
  {
    key: "background" as const,
    stepNumber: 3,
    title: "Background Clearance",
    subtitle: "Cooperative & safety vetting",
    icon: FileCheck2,
  },
];

export default function EmployeeVerificationDashboard() {
  const [applications, setApplications] =
    useState<EmployeeApplication[]>(INITIAL_APPLICATIONS);
  const [selectedId, setSelectedId] = useState<string>(
    INITIAL_APPLICATIONS[0].id
  );
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "verified">("all");
  const [noteInput, setNoteInput] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Employee Form State
  const [newEmp, setNewEmp] = useState({
    name: "",
    role: "",
    society: "Bengaluru Shramik Sahakari Sangha",
    phone: "",
    location: "",
    experienceYears: "2",
    certNumber: "",
  });

  const selectedEmployee =
    applications.find((app) => app.id === selectedId) || applications[0];

  const currentStep = STEPS[activeStepIndex];

  // Filter queue
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.role.toLowerCase().includes(searchQuery.toLowerCase());

    const isFullyVerified =
      app.steps.identity === "verified" &&
      app.steps.qualification === "verified" &&
      app.steps.background === "verified";

    if (filterStatus === "verified") return matchesSearch && isFullyVerified;
    if (filterStatus === "pending") return matchesSearch && !isFullyVerified;
    return matchesSearch;
  });

  // Update verification status for current step
  const handleStepDecision = (
    stepKey: "identity" | "qualification" | "background",
    decision: VerificationStatus
  ) => {
    const timestamp = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    setApplications((prev) =>
      prev.map((emp) => {
        if (emp.id !== selectedEmployee.id) return emp;
        const stepLabel =
          STEPS.find((s) => s.key === stepKey)?.title || stepKey;
        return {
          ...emp,
          steps: {
            ...emp.steps,
            [stepKey]: decision,
          },
          auditNotes: [
            `${timestamp}: ${stepLabel} marked as ${decision.toUpperCase()}.`,
            ...emp.auditNotes,
          ],
        };
      })
    );

    // Automatically advance to next step if approved and not at the end
    if (decision === "verified" && activeStepIndex < STEPS.length - 1) {
      setActiveStepIndex((prev) => prev + 1);
    }
  };

  // Add custom audit note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const timestamp = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    setApplications((prev) =>
      prev.map((emp) =>
        emp.id === selectedEmployee.id
          ? {
              ...emp,
              auditNotes: [`${timestamp}: ${noteInput.trim()}`, ...emp.auditNotes],
            }
          : emp
      )
    );
    setNoteInput("");
  };

  // Add new employee to verification queue
  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name.trim() || !newEmp.role.trim()) return;

    const newId = `EMP-2026-0${applications.length + 84}`;
    const created: EmployeeApplication = {
      id: newId,
      name: newEmp.name,
      role: newEmp.role,
      society: newEmp.society,
      phone: newEmp.phone || "+91 90000 00000",
      location: newEmp.location || "Central Hub",
      experienceYears: Number(newEmp.experienceYears) || 1,
      appliedDate: "02 Dec 2026",
      steps: {
        identity: "pending",
        qualification: "pending",
        background: "pending",
      },
      documents: {
        idProofName: "Uploaded_KYC_Packet.pdf",
        idReferenceMasked: `KYC-NEW-${Math.floor(1000 + Math.random() * 9000)}`,
        skillCertName: "Trade_Skill_Certificate.pdf",
        certNumber: newEmp.certNumber || "NSDC/PENDING/2026",
        policeClearanceName: "Background_Declaration.pdf",
      },
      auditNotes: ["02 Dec 2026: Added to verification queue via Intake Desk."],
    };

    setApplications([created, ...applications]);
    setSelectedId(newId);
    setActiveStepIndex(0);
    setShowAddModal(false);
    setNewEmp({
      name: "",
      role: "",
      society: "Bengaluru Shramik Sahakari Sangha",
      phone: "",
      location: "",
      experienceYears: "2",
      certNumber: "",
    });
  };

  const getStatusBadge = (status: VerificationStatus) => {
    switch (status) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b6848]/10 px-3 py-1 text-xs font-semibold text-[#0b6848] border border-[#0b6848]/20">
            <CheckCircle2 className="h-3.5 w-3.5" /> Verified
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#b91c1c]/10 px-3 py-1 text-xs font-semibold text-[#b91c1c] border border-[#b91c1c]/20">
            <XCircle className="h-3.5 w-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9a5200]/10 px-3 py-1 text-xs font-semibold text-[#9a5200] border border-[#9a5200]/20">
            <Clock className="h-3.5 w-3.5" /> Pending Audit
          </span>
        );
    }
  };

  // KPI Counts
  const totalCount = applications.length;
  const fullyVerifiedCount = applications.filter(
    (a) =>
      a.steps.identity === "verified" &&
      a.steps.qualification === "verified" &&
      a.steps.background === "verified"
  ).length;
  const pendingCount = totalCount - fullyVerifiedCount;

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#142420] font-sans">
      {/* Top Cooperative Header Bar */}
      <header className="sticky top-0 z-20 border-b border-[#0f3830]/10 bg-[#ffffff]/95 backdrop-blur px-6 py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f3830] text-[#fbf9f5]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#d95d39]">
                  SAMARTH Sahakari • Verification Directorate
                </span>
              </div>
              <h1 className="font-serif text-xl font-bold text-[#0f3830]">
                Employee Step-by-Step Verification Desk
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-4 rounded-xl bg-[#fbf9f5] px-4 py-2 border border-[#0f3830]/10 text-xs">
              <div>
                <span className="text-[#0f3830]/60">Total Queue:</span>{" "}
                <strong className="text-[#0f3830]">{totalCount}</strong>
              </div>
              <span className="text-[#0f3830]/20">|</span>
              <div>
                <span className="text-[#0f3830]/60">Pending:</span>{" "}
                <strong className="text-[#9a5200]">{pendingCount}</strong>
              </div>
              <span className="text-[#0f3830]/20">|</span>
              <div>
                <span className="text-[#0f3830]/60">Passport Ready:</span>{" "}
                <strong className="text-[#0b6848]">{fullyVerifiedCount}</strong>
              </div>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0f3830] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0f3830]/90 transition"
            >
              <Plus className="h-4 w-4" />
              Add Employee Record
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Workspace */}
      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Applicant Queue (4 Cols) */}
        <section className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl border border-[#0f3830]/10 bg-white p-4 shadow-sm">
            <div className="relative mb-3">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0f3830]/40" />
              <input
                type="text"
                placeholder="Search name, ID, or trade..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#0f3830]/15 bg-[#fbf9f5] pl-10 pr-4 text-sm text-[#0f3830] placeholder:text-[#0f3830]/40 focus:border-[#0f3830] focus:outline-none"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex gap-2">
              {(["all", "pending", "verified"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterStatus(tab)}
                  className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold capitalize transition ${
                    filterStatus === tab
                      ? "bg-[#0f3830] text-white"
                      : "bg-[#fbf9f5] text-[#0f3830]/70 hover:bg-[#0f3830]/5"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Queue Cards */}
          <div className="flex flex-col gap-3">
            {filteredApps.map((emp) => {
              const isSelected = emp.id === selectedEmployee.id;
              const completedSteps = Object.values(emp.steps).filter(
                (s) => s === "verified"
              ).length;

              return (
                <button
                  key={emp.id}
                  onClick={() => {
                    setSelectedId(emp.id);
                    // Jump to first incomplete step automatically
                    const firstIncomplete = STEPS.findIndex(
                      (st) => emp.steps[st.key] !== "verified"
                    );
                    setActiveStepIndex(
                      firstIncomplete === -1 ? 0 : firstIncomplete
                    );
                  }}
                  className={`w-full text-left rounded-2xl border p-4 transition ${
                    isSelected
                      ? "border-[#0f3830] bg-white ring-2 ring-[#0f3830]/15 shadow-md"
                      : "border-[#0f3830]/10 bg-white hover:border-[#0f3830]/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-[#d95d39]">
                        {emp.id}
                      </span>
                      <h3 className="font-serif text-base font-bold text-[#0f3830]">
                        {emp.name}
                      </h3>
                      <p className="text-xs text-[#0f3830]/70">{emp.role}</p>
                    </div>
                    <span className="rounded-lg bg-[#fbf9f5] px-2.5 py-1 text-xs font-bold text-[#0f3830] border border-[#0f3830]/10">
                      {completedSteps}/3 Steps
                    </span>
                  </div>

                  {/* Mini Tri-Pillar Progress Bar */}
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {STEPS.map((st) => {
                      const status = emp.steps[st.key];
                      const barColor =
                        status === "verified"
                          ? "bg-[#0b6848]"
                          : status === "rejected"
                          ? "bg-[#b91c1c]"
                          : "bg-[#9a5200]/30";
                      return (
                        <div key={st.key} className="flex flex-col gap-1">
                          <div className={`h-1.5 rounded-full ${barColor}`} />
                          <span className="text-[10px] text-[#0f3830]/60 truncate">
                            {st.title.split(" ")[0]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* RIGHT COLUMN: Step-by-Step Verification Workbench (8 Cols) */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          {/* Employee Profile Summary Card */}
          <div className="rounded-2xl border border-[#0f3830]/10 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0f3830]/10 pb-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-[#d95d39]/10 px-2.5 py-0.5 font-mono text-xs font-bold text-[#d95d39]">
                    {selectedEmployee.id}
                  </span>
                  <span className="text-xs text-[#0f3830]/60">
                    Applied {selectedEmployee.appliedDate}
                  </span>
                </div>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#0f3830]">
                  {selectedEmployee.name}
                </h2>
                <p className="text-sm font-medium text-[#0f3830]/80">
                  {selectedEmployee.role} • {selectedEmployee.society}
                </p>
              </div>

              {/* Overall Passport Readiness Badge */}
              {selectedEmployee.steps.identity === "verified" &&
              selectedEmployee.steps.qualification === "verified" &&
              selectedEmployee.steps.background === "verified" ? (
                <div className="flex items-center gap-2 rounded-xl bg-[#0b6848] px-4 py-2.5 text-white shadow-sm">
                  <ShieldCheck className="h-5 w-5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide">
                      Skill Passport Active
                    </div>
                    <div className="text-[11px] text-white/80">
                      All 3 pillars verified
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-[#9a5200]/10 border border-[#9a5200]/20 px-4 py-2.5 text-[#9a5200]">
                  <AlertCircle className="h-5 w-5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide">
                      Verification In Progress
                    </div>
                    <div className="text-[11px]">
                      Complete all 3 steps to issue passport
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Metadata Strip */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs text-[#0f3830]/80">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#d95d39]" />
                <span>{selectedEmployee.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#d95d39]" />
                <span>{selectedEmployee.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#d95d39]" />
                <span>{selectedEmployee.experienceYears} Years Experience</span>
              </div>
            </div>
          </div>

          {/* STEPPER NAVIGATION BAR */}
          <div className="rounded-2xl border border-[#0f3830]/10 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#d95d39]">
                Sequential Audit Workflow
              </span>
              <h3 className="font-serif text-lg font-bold text-[#0f3830]">
                Step {currentStep.stepNumber} of 3: {currentStep.title}
              </h3>
            </div>

            {/* Interactive 3-Step Selector */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 mb-8">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                const status = selectedEmployee.steps[step.key];
                const isActive = index === activeStepIndex;

                return (
                  <button
                    key={step.key}
                    onClick={() => setActiveStepIndex(index)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                      isActive
                        ? "border-[#0f3830] bg-[#0f3830] text-white shadow-sm"
                        : "border-[#0f3830]/15 bg-[#fbf9f5] text-[#0f3830] hover:border-[#0f3830]/40"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isActive
                          ? "bg-white/15 text-white"
                          : status === "verified"
                          ? "bg-[#0b6848]/15 text-[#0b6848]"
                          : "bg-[#0f3830]/10 text-[#0f3830]"
                      }`}
                    >
                      {status === "verified" && !isActive ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold uppercase opacity-75">
                        Step {step.stepNumber}
                      </div>
                      <div className="font-serif text-sm font-bold truncate">
                        {step.title}
                      </div>
                      <div className="mt-1.5">
                        {isActive ? (
                          <span className="inline-block rounded bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase">
                            Status: {status}
                          </span>
                        ) : (
                          getStatusBadge(status)
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ACTIVE STEP DOCUMENT & EVIDENCE REVIEW PANEL */}
            <div className="rounded-xl border border-[#0f3830]/15 bg-[#fbf9f5] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h4 className="font-serif text-base font-bold text-[#0f3830]">
                    {currentStep.title} — Evidence & Document Check
                  </h4>
                  <p className="text-xs text-[#0f3830]/70">
                    {currentStep.subtitle}
                  </p>
                </div>
                {getStatusBadge(selectedEmployee.steps[currentStep.key])}
              </div>

              {/* Step-Specific Evidence Details */}
              {currentStep.key === "identity" && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-white p-3.5 border border-[#0f3830]/10">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-[#0f3830]" />
                      <div>
                        <div className="font-semibold text-[#0f3830]">
                          {selectedEmployee.documents.idProofName}
                        </div>
                        <div className="text-xs text-[#0f3830]/60">
                          Ledger Token:{" "}
                          {selectedEmployee.documents.idReferenceMasked} (Raw ID
                          masked per cooperative privacy rules)
                        </div>
                      </div>
                    </div>
                    <span className="rounded bg-[#0f3830]/5 px-2.5 py-1 text-xs font-medium text-[#0f3830]">
                      e-KYC Attested
                    </span>
                  </div>
                </div>
              )}

              {currentStep.key === "qualification" && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-white p-3.5 border border-[#0f3830]/10">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-[#d95d39]" />
                      <div>
                        <div className="font-semibold text-[#0f3830]">
                          {selectedEmployee.documents.skillCertName}
                        </div>
                        <div className="text-xs text-[#0f3830]/60">
                          Registration No:{" "}
                          <strong>
                            {selectedEmployee.documents.certNumber}
                          </strong>
                        </div>
                      </div>
                    </div>
                    <span className="rounded bg-[#0f3830]/5 px-2.5 py-1 text-xs font-medium text-[#0f3830]">
                      Trade Guild Verified
                    </span>
                  </div>
                </div>
              )}

              {currentStep.key === "background" && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-white p-3.5 border border-[#0f3830]/10">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-[#0b6848]" />
                      <div>
                        <div className="font-semibold text-[#0f3830]">
                          {selectedEmployee.documents.policeClearanceName}
                        </div>
                        <div className="text-xs text-[#0f3830]/60">
                          Co-op Guarantor & Local Hub Clearance Check
                        </div>
                      </div>
                    </div>
                    <span className="rounded bg-[#0f3830]/5 px-2.5 py-1 text-xs font-medium text-[#0f3830]">
                      Safety Vetted
                    </span>
                  </div>
                </div>
              )}

              {/* Step Action Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#0f3830]/10 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setActiveStepIndex((prev) => Math.max(0, prev - 1))
                    }
                    disabled={activeStepIndex === 0}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#0f3830]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f3830] disabled:opacity-40 hover:bg-[#0f3830]/5"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous Step
                  </button>
                  <button
                    onClick={() =>
                      setActiveStepIndex((prev) =>
                        Math.min(STEPS.length - 1, prev + 1)
                      )
                    }
                    disabled={activeStepIndex === STEPS.length - 1}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#0f3830]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f3830] disabled:opacity-40 hover:bg-[#0f3830]/5"
                  >
                    Next Step <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() =>
                      handleStepDecision(currentStep.key, "rejected")
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#b91c1c]/30 bg-[#b91c1c]/10 px-4 py-2 text-xs font-bold text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white transition"
                  >
                    <XCircle className="h-4 w-4" /> Reject Step
                  </button>
                  <button
                    onClick={() =>
                      handleStepDecision(currentStep.key, "verified")
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0b6848] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0b6848]/90 transition"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve{" "}
                    {currentStep.title}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* COMMITTEE AUDIT LOG */}
          <div className="rounded-2xl border border-[#0f3830]/10 bg-white p-6 shadow-sm">
            <h3 className="font-serif text-base font-bold text-[#0f3830] mb-3">
              Cooperative Committee Audit Trail
            </h3>
            <form onSubmit={handleAddNote} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Log verification observation or field check note..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="flex-1 min-h-[44px] rounded-xl border border-[#0f3830]/15 bg-[#fbf9f5] px-4 text-sm text-[#0f3830] focus:border-[#0f3830] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#d95d39] px-5 text-sm font-semibold text-white hover:bg-[#d95d39]/90 transition"
              >
                Log Note
              </button>
            </form>
            <ul className="space-y-2">
              {selectedEmployee.auditNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-[#fbf9f5] px-3.5 py-2.5 text-xs text-[#0f3830]/80 border border-[#0f3830]/5"
                >
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* ADD NEW EMPLOYEE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f3830]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#0f3830]/15 bg-white p-6 shadow-xl">
            <h2 className="font-serif text-xl font-bold text-[#0f3830]">
              Add Employee to Verification Queue
            </h2>
            <p className="text-xs text-[#0f3830]/70 mt-1 mb-4">
              Collect worker details to initiate the 3-step cooperative audit.
            </p>

            <form onSubmit={handleCreateEmployee} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0f3830] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Kavita Rao"
                  value={newEmp.name}
                  onChange={(e) =>
                    setNewEmp({ ...newEmp, name: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#0f3830]/20 bg-[#fbf9f5] px-3.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0f3830] mb-1">
                    Primary Trade / Role *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g., Plumber & Pipefitter"
                    value={newEmp.role}
                    onChange={(e) =>
                      setNewEmp({ ...newEmp, role: e.target.value })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#0f3830]/20 bg-[#fbf9f5] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f3830] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98XXX XXXXX"
                    value={newEmp.phone}
                    onChange={(e) =>
                      setNewEmp({ ...newEmp, phone: e.target.value })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#0f3830]/20 bg-[#fbf9f5] px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0f3830] mb-1">
                    Hub / Zone Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Koramangala Hub"
                    value={newEmp.location}
                    onChange={(e) =>
                      setNewEmp({ ...newEmp, location: e.target.value })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#0f3830]/20 bg-[#fbf9f5] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0f3830] mb-1">
                    NSDC / Trade Cert No.
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., NSDC/PL/2026/104"
                    value={newEmp.certNumber}
                    onChange={(e) =>
                      setNewEmp({ ...newEmp, certNumber: e.target.value })
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#0f3830]/20 bg-[#fbf9f5] px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2.5 pt-3 border-t border-[#0f3830]/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[44px] rounded-xl border border-[#0f3830]/20 px-4 py-2 text-xs font-semibold text-[#0f3830]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0f3830] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0f3830]/90"
                >
                  Add to Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}