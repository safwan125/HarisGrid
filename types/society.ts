import { VerificationStatus } from "./worker";

export interface CooperativeSociety {
  id: string;
  name: string;
  code: string;
  district: string;
  city: string;
  state: string;
  registrationNumber: string;
  establishedYear: number;
  presidentName: string;
  contactEmail: string;
  contactPhone: string;
  activeWorkers: number;
  totalMembers: number;
  verificationQueueCount: number;
  averageSatisfaction: number;
  totalWelfareFund: number;
  dispatchesThisMonth: number;
}

export interface VerificationDocument {
  id: string;
  title: string;
  type: "Aadhaar / Voter ID" | "Skill Certificate (NSDC / ITI)" | "Police Clearance Report" | "Trade Experience Letter";
  documentUrl?: string;
  uploadedDate: string;
  fileSize: string;
  verifiedBy?: string;
}

export interface VerificationApplication {
  id: string;
  workerId: string;
  workerName: string;
  phone: string;
  trade: string;
  experienceYears: number;
  submittedAt: string;
  identityStatus: VerificationStatus;
  qualificationStatus: VerificationStatus;
  backgroundStatus: VerificationStatus;
  documents: {
    identity: VerificationDocument;
    qualification: VerificationDocument;
    background: VerificationDocument;
  };
  auditNotes: string[];
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface CandidateWorker {
  workerId: string;
  workerName: string;
  trade: string;
  distanceKm: number;
  availability: "Available Now" | "Busy (Free in 45m)" | "Unavailable";
  rating: number;
  totalJobsDone: number;
  activeWorkload: number; // current jobs today
  matchScore: number;
  matchReasons: string[];
  workerConsentGiven: boolean;
  avatarSeed: string;
}

export interface UnassignedJobRequest {
  id: string;
  bookingCode: string;
  customerName: string;
  serviceCategory: string;
  locality: string;
  distanceRadiusKm: number;
  requiredSkillLevel: string;
  requestedTime: string;
  urgency: "Standard" | "High" | "Emergency";
  suggestedFee: number;
  candidates: CandidateWorker[];
  assignedWorkerId?: string;
  escalationStatus?: "Normal" | "Escalated to Federation";
}

export interface FederationPolicyProposal {
  id: string;
  title: string;
  category: "Welfare Allocation" | "Wage Floor" | "Skill Standards" | "Platform Contribution";
  proposedBy: string;
  description: string;
  status: "Awaiting Federation Approval" | "Ratified" | "Under Review";
  impactSummary: string;
  proposedDate: string;
}

export interface SkillGapMetric {
  trade: string;
  demandGrowth: number;
  shortagePercentage: number;
  recommendedTraining: string;
  targetedSocieties: string[];
  urgency: "Moderate" | "Critical" | "Stable";
}

