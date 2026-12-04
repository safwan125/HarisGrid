export type Role =
  "customer" | "worker" | "admin" | "federation" | "enterprise";
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  code: string;
  demo: boolean;
};
export type Session = {
  user: User | null;
  demo: boolean;
  workers: { id: string; code: string; name: string }[];
};
export type Service = {
  id: string;
  slug: string;
  trade: string;
  name: string;
  description: string;
  rate: number;
  base: number;
};
export type Worker = {
  id: string;
  name: string;
  code: string;
  trade: string;
  skill: string;
  city: string;
  locality: string;
  rate: number;
  distance: number | null;
  rating: number;
  jobs: number;
  years: number;
  verification: string;
  availability: string;
  passport: string;
  society: string;
  geo_skill: string | null;
};
export type Catalogue = { services: Service[]; workers: Worker[] };
export type Booking = {
  id: string;
  code: string;
  status: string;
  trade: string;
  service: string;
  service_id: string;
  society: string;
  society_id: string;
  city: string;
  address: string;
  notes: string;
  urgency: string;
  escalated: boolean;
  worker_id: string | null;
  worker: string | null;
  passport: string | null;
  assignment: string | null;
  scheduled: string;
  arrived_at: string | null;
  created_at: string;
  total: number;
  base: number;
  travel: number;
  distance: number | null;
  dispatch_mode: string | null;
  contact: string | null;
  society_phone: string | null;
  pickup: { lat: number; lng: number } | null;
  messages: { name: string; body: string; at: string }[];
  signal: { lat: number; lng: number; seen: string } | null;
  payment: { status: string; method: string; code: string; at: string } | null;
  review: { rating: number; comment: string } | null;
  offers: { id: string; name: string; status: string }[];
  history: { status: string; note: string; at: string }[];
};
export type Check = {
  pillar: string;
  status: string;
  evidence?: string;
  file?: string;
};
export type ReviewRecord = {
  id: string;
  code?: string;
  name: string;
  trade: string;
  hub?: string;
  years: number;
  society?: string;
  state?: string;
  applied?: string;
  checks: Check[];
  audit: { action: string; note: string; at: string }[];
};
export type Passport = {
  id: string;
  name: string;
  trade: string;
  city: string;
  society: string;
  years: number;
  rating: number;
  jobs: number;
  passport: string;
  valid_through: string | null;
  verification: string;
  checks: Check[];
  skills: { name: string; issuer: string; date: string }[];
  training: { name: string; provider: string; date: string }[];
  feedback: {
    rating: number;
    comment: string;
    created_at: string;
    service: string;
  }[];
};
export type Claim = {
  id: string;
  name: string;
  type: string;
  amount: number;
  reason: string;
  status: string;
};
export type Case = {
  id: string;
  code: string;
  category: string;
  description: string;
  status: string;
  resolution: string | null;
};
export type Facility = {
  id: string;
  name: string;
  city: string;
  address: string;
  budget: number;
};
export type Ticket = {
  id: string;
  code: string;
  facility: string;
  facility_id: string;
  city: string;
  service: string;
  crew: number;
  recurrence: string;
  scheduled: string;
  status: string;
  notes: string;
  cost: number;
  sla: string;
};
export type PlanningResult = {
  days?: number[];
  total?: number;
  confidence?: number;
  ranks?: { name: string; score: number; factors: number[] }[];
  rows?: { skill: string; supply: number; demand: number; gap: number }[];
  shortage?: number;
  summary?: string;
};
export type Plan = {
  id: string;
  kind: string;
  inputs: Record<string, string | number | number[]>;
  result: PlanningResult;
  created_at: string;
};
export type Workspace = Catalogue & {
  user: User;
  bookings: Booking[];
  notices: {
    id: string;
    title: string;
    body: string;
    status: string;
    created_at: string;
    payload: { booking?: string };
  }[];
  members?: ReviewRecord[];
  employees?: ReviewRecord[];
  matches?: Record<
    string,
    {
      id: string;
      name: string;
      trade: string;
      city: string;
      distance: number | null;
      rating: number;
      score: number;
    }[]
  >;
  cases?: Case[];
  claims?: Claim[];
  profile?: Worker & {
    booking_contact?: string | null;
    balance: number;
    benefits: {
      healthInsuranceCover?: number;
      pensionFundContribution?: number;
      emergencyReliefEligible?: boolean;
    };
    opening_earnings: { asOf?: string; day?: number; month?: number };
    day_net: number;
    month_net: number;
  };
  credential?: Passport;
  ledger?: {
    type: string;
    amount: number;
    description: string;
    created_at: string;
  }[];
  training?: {
    id: string;
    title: string;
    description: string;
    capacity: number;
    enrolled: number;
    mine: boolean;
  }[];
  societies?: {
    id: string;
    name: string;
    metrics: {
      city: string;
      members: number;
      active: number;
      welfare: number;
      rating: number;
      dispatches: number;
    };
  }[];
  policies?: {
    id: string;
    title: string;
    category: string;
    description: string;
    impact: string;
    proposed_by: string;
    status: string;
  }[];
  plans?: Plan[];
  contracts?: { id: string; client: string }[];
  contract?: {
    id: string;
    client: string;
    tier: string;
    covered: number;
    starts: string;
    ends: string;
    billing: {
      billedThisQuarter: number;
      pendingInvoices: number;
      welfareContributionAccrued: number;
      complianceAuditPassed: boolean;
    };
  };
  facilities?: Facility[];
  tickets?: Ticket[];
};
export type ActionResult = {
  message: string;
  id?: string;
  result?: PlanningResult;
};
export type Act = (
  name: string,
  input: Record<string, unknown>,
) => Promise<ActionResult | undefined>;
export type ViewProps = { data: Workspace; act: Act; busy: boolean };
export const homes: Record<Role, string> = {
  customer: "/customer/dashboard",
  worker: "/worker/dashboard",
  admin: "/admin/dashboard",
  federation: "/federation",
  enterprise: "/enterprise",
};
export const money = (n: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Number(n) || 0);
export const dateLabel = (s: string | null | undefined) =>
  s
    ? new Date(s).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
export const timeLabel = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
export const labels: Record<string, string> = {
  requested: "Request received",
  matching: "Finding workers",
  offered: "Awaiting worker consent",
  confirmed: "Worker accepted",
  worker_on_the_way: "On the way",
  in_progress: "Service in progress",
  completed: "Completed",
  cancelled: "Cancelled",
  approved: "Verified",
  pending: "Pending",
  rejected: "Rejected",
  needs_information: "Information requested",
  in_review: "In review",
  available: "Available",
  unavailable: "Off duty",
  paid: "Paid",
  refunded: "Refunded",
};
export const readable = (s: string) => labels[s] ?? s.replaceAll("_", " ");
export const stage = (b: Booking) =>
  b.status === "worker_on_the_way" && b.arrived_at
    ? "Worker arrived"
    : readable(b.status);
export function amounts(b: Pick<Booking, "base" | "travel">) {
  const r = (n: number) => Math.round(n * 100) / 100,
    w = r(b.base * 0.8),
    c = r(b.base * 0.1),
    f = r(b.base * 0.06);
  return {
    worker: w,
    coop: c,
    welfare: f,
    platform: r(b.base - w - c - f),
    tax: r(b.base * 0.18),
    pay: r(w + b.travel),
    total: r(b.base + b.travel + r(b.base * 0.18)),
  };
}
export function picked(list: Booking[], id: string | null) {
  return (
    list.find((b) => b.id === id || b.code === id) ??
    list.find((b) => b.status === "worker_on_the_way") ??
    list[0]
  );
}
export async function api<T>(
  url: string,
  method = "GET",
  input?: unknown,
  key?: string,
): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers:
      method === "POST"
        ? {
            "Content-Type": "application/json",
            ...(key ? { "Idempotency-Key": key } : {}),
          }
        : undefined,
    body: method === "POST" ? JSON.stringify(input ?? {}) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "The request failed.");
  return data;
}
