export type BookingStatus =
  | "request_submitted"
  | "finding_workers"
  | "worker_notified"
  | "worker_accepted"
  | "worker_travelling"
  | "worker_arrived"
  | "service_started"
  | "service_completed"
  | "payment_settled";

export interface StatusStepInfo {
  status: BookingStatus;
  label: string;
  description: string;
  timestamp?: string;
  completed: boolean;
  current: boolean;
}

export interface WageBreakdown {
  baseLabour: number;
  travelAllowance: number;
  cooperativeContribution: number;
  workerWelfare: number;
  platformMaintenance: number;
  taxGst: number;
  totalPayable: number;
  illustrativeNote: string;
  percentages: {
    workerShare: number;
    coopShare: number;
    welfareShare: number;
    platformShare: number;
  };
}

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  serviceId: string;
  serviceName: string;
  serviceDescription: string;
  workerId?: string;
  workerName?: string;
  workerPhone?: string;
  workerRating?: number;
  workerDistanceKm?: number;
  workerAvatarSeed?: string;
  currentStatus: BookingStatus;
  statusHistory: {
    status: BookingStatus;
    timestamp: string;
    note?: string;
  }[];
  etaMinutes: number;
  scheduledTime: string;
  createdAt: string;
  wageBreakdown: WageBreakdown;
  paymentMethod?: "upi" | "card" | "wallet";
  paymentStatus: "unpaid" | "processing" | "settled";
  settledAt?: string;
}

