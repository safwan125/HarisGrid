export interface EnterpriseFacility {
  id: string;
  name: string;
  city: string;
  address: string;
  sqFootage: number;
  assignedSupervisingSociety: string;
  activeRequests: number;
  monthlyServiceBudget: number;
}

export interface EnterpriseMaintenanceTicket {
  id: string;
  ticketCode: string;
  facilityId: string;
  facilityName: string;
  city: string;
  serviceType: string;
  scheduledDate: string;
  recurrence: "One-Time" | "Weekly" | "Bi-Weekly" | "Monthly Recurring";
  status: "Scheduled" | "In-Progress" | "Completed" | "Pending Approval";
  assignedWorkersCount: number;
  assignedWorkersNames: string[];
  cooperativeSociety: string;
  totalCost: number;
  slaCompliance: "On-Track" | "Met" | "Breached Risk";
}

export interface EnterpriseContract {
  id: string;
  clientName: string;
  gstin: string;
  contractTier: "Tier 1 Enterprise Master Agreement" | "Tier 2 Institutional Partner";
  validFrom: string;
  validThrough: string;
  totalFacilitiesCovered: number;
  facilities: EnterpriseFacility[];
  billingSummary: {
    billedThisQuarter: number;
    pendingInvoices: number;
    welfareContributionAccrued: number;
    complianceAuditPassed: boolean;
  };
  activeTickets: EnterpriseMaintenanceTicket[];
}

