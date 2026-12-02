export type VerificationStatus = "verified" | "pending" | "rejected";

export interface PillarVerification {
  status: VerificationStatus;
  verifiedAt?: string;
  documentName?: string;
  documentType?: string;
  issuingAuthority?: string;
  certificateName?: string;
  auditNote?: string;
}

export interface VerificationProfile {
  identity: PillarVerification;
  qualification: PillarVerification;
  background: PillarVerification;
  overallStatus: VerificationStatus;
  lastAuditedBy?: string;
  lastAuditedAt?: string;
}

export interface PassportSkill {
  id: string;
  name: string;
  level: "Foundation" | "Skilled" | "Master Craftsman";
  certifiedDate: string;
  accreditedBy: string;
}

export interface TrainingRecord {
  courseName: string;
  institute: string;
  completionDate: string;
  grade: string;
}

export interface ServiceHistoryItem {
  id: string;
  serviceName: string;
  customerFeedback: string;
  rating: number;
  completedDate: string;
}

export interface SkillPassport {
  passportId: string;
  workerId: string;
  workerName: string;
  issuingSociety: string;
  societyRegistrationNo: string;
  issuedDate: string;
  validThrough: string;
  skills: PassportSkill[];
  trainingHistory: TrainingRecord[];
  recentServiceHistory: ServiceHistoryItem[];
  qrVerificationUrl: string;
  privacyDisclaimer: string;
}

export interface WelfareWallet {
  currentBalance: number;
  healthInsuranceCover: number;
  pensionFundContribution: number;
  emergencyReliefEligible: boolean;
  lastContributionDate: string;
}

export interface WorkerProfile {
  id: string;
  name: string;
  phone: string;
  avatarSeed: string;
  primarySkill: string;
  secondarySkills: string[];
  experienceYears: number;
  hourlyRate: number;
  rating: number;
  totalReviews: number;
  distanceKm: number;
  isAvailable: boolean;
  verification: VerificationProfile;
  passport: SkillPassport;
  welfare: WelfareWallet;
  earningsToday: number;
  earningsThisMonth: number;
  completedJobsCount: number;
  cooperativeSocietyId: string;
  cooperativeSocietyName: string;
  city: string;
  locality: string;
}
