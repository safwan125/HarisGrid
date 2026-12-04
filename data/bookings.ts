import type { Booking, WageBreakdown } from "@/types";

export const SAMPLE_WAGE_BREAKDOWN: WageBreakdown = {
  baseLabour: 640,
  travelAllowance: 80,
  cooperativeContribution: 80,
  workerWelfare: 48,
  platformMaintenance: 32,
  taxGst: 144,
  totalPayable: 1024,
  illustrativeNote: "Illustrative, configurable wage split based on model cooperative bylaws.",
  percentages: {
    workerShare: 80, // 80% to worker direct
    coopShare: 10,   // 10% cooperative society operations & emergency fund
    welfareShare: 6, // 6% social security & welfare wallet
    platformShare: 4,// 4% open-source software maintenance & server costs
  },
};

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: "bk-2026-8819",
    bookingCode: "HG-8819",
    customerId: "cust-priya-nair",
    customerName: "Priya Nair",
    customerPhone: "+91 99801 44520",
    customerAddress: "Flat 402, Shanti Vihar Apartments, 12th Main, Indiranagar, Bengaluru - 560038",
    serviceId: "srv-electrician",
    serviceName: "Certified Electrician - Tripping & Rewiring",
    serviceDescription: "Master bedroom MCB continuously tripping on AC load; urgent safety inspection needed.",
    workerId: "wrk-ramesh-kumar",
    workerName: "Ramesh Kumar Sharma",
    workerPhone: "+91 98452 11984",
    workerRating: 4.92,
    workerDistanceKm: 1.4,
    workerAvatarSeed: "ramesh",
    currentStatus: "worker_travelling",
    statusHistory: [
      {
        status: "request_submitted",
        timestamp: "2026-11-13T10:45:00+05:30",
        note: "Booking submitted by customer with priority electrical diagnostic flag.",
      },
      {
        status: "finding_workers",
        timestamp: "2026-11-13T10:45:15+05:30",
        note: "AI matching engine identified 3 nearby certified electricians in Bengaluru Shramik Sahakari Sangha.",
      },
      {
        status: "worker_notified",
        timestamp: "2026-11-13T10:45:30+05:30",
        note: "Dispatch ticket sent to Ramesh Kumar with full compensation transparency (₹640 labour + ₹80 travel).",
      },
      {
        status: "worker_accepted",
        timestamp: "2026-11-13T10:46:10+05:30",
        note: "Worker accepted job with digital consent confirmation.",
      },
      {
        status: "worker_travelling",
        timestamp: "2026-11-13T10:48:00+05:30",
        note: "Technician en-route on electric two-wheeler from Indiranagar Society Hub.",
      },
    ],
    etaMinutes: 12,
    scheduledTime: "Today, 11:15 AM",
    createdAt: "2026-11-13T10:45:00+05:30",
    wageBreakdown: SAMPLE_WAGE_BREAKDOWN,
    paymentMethod: "upi",
    paymentStatus: "unpaid",
  },
  {
    id: "bk-2026-8820",
    bookingCode: "HG-8820",
    customerId: "cust-arjun-mehta",
    customerName: "Arjun Mehta",
    customerPhone: "+91 98210 77611",
    customerAddress: "Row House 14, Palm Meadows, Whitefield, Bengaluru - 560066",
    serviceId: "srv-solar",
    serviceName: "Rooftop Solar Diagnostic & Cleaning",
    serviceDescription: "Quarterly inspection of 5kW on-grid inverter and 14 monocrystalline panels.",
    workerId: "wrk-sunita-devi",
    workerName: "Sunita Devi Paswan",
    workerPhone: "+91 97110 82341",
    workerRating: 4.96,
    workerDistanceKm: 2.8,
    workerAvatarSeed: "sunita",
    currentStatus: "worker_arrived",
    statusHistory: [
      { status: "request_submitted", timestamp: "2026-11-13T09:15:00+05:30" },
      { status: "finding_workers", timestamp: "2026-11-13T09:15:40+05:30" },
      { status: "worker_notified", timestamp: "2026-11-13T09:16:10+05:30" },
      { status: "worker_accepted", timestamp: "2026-11-13T09:17:00+05:30" },
      { status: "worker_travelling", timestamp: "2026-11-13T09:30:00+05:30" },
      { status: "worker_arrived", timestamp: "2026-11-13T09:55:00+05:30", note: "Technician arrived at site with safety harness and PV analyzer." },
    ],
    etaMinutes: 0,
    scheduledTime: "Today, 10:00 AM",
    createdAt: "2026-11-13T09:15:00+05:30",
    wageBreakdown: {
      baseLabour: 960,
      travelAllowance: 120,
      cooperativeContribution: 120,
      workerWelfare: 72,
      platformMaintenance: 48,
      taxGst: 216,
      totalPayable: 1536,
      illustrativeNote: "Illustrative, configurable wage split based on model cooperative bylaws.",
      percentages: {
        workerShare: 80,
        coopShare: 10,
        welfareShare: 6,
        platformShare: 4,
      },
    },
    paymentMethod: "upi",
    paymentStatus: "unpaid",
  },
];

