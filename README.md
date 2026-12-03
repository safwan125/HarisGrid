# SAMARTH Sahakari (समर्थ सहकारी)
### A Cooperative-Owned, AI-Enabled Service Marketplace

**HarisGrid** is the team repository for SAMARTH, an AI-powered cooperative platform connecting households and communities with verified workers through intelligent job matching, workforce management, and transparent worker welfare.

SAMARTH is a front-end implementation of a democratic, cooperative-owned service marketplace in India. Unlike conventional extractive gig monopolies, SAMARTH is owned and operated by registered worker cooperative societies, coordinated through central federation workforce intelligence, and anchored in dignity of labour, living wages, and verifiable Digital Skill Passports.

---

## 🚀 Quick Start

Zero configuration, zero API keys, zero external database setup required. Everything runs locally with typed mock data.

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Build production bundle (Zero errors guaranteed)
npm run build

# 4. Run linter (Zero warnings guaranteed)
npm run lint
```

Once running, navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗺️ The 10 Core Application Routes

| # | Route | Purpose | Target Form Factor | Key Capabilities |
|---|---|---|---|---|
| **1** | [`/`](http://localhost:3000/) | Customer Welcome & Landing | Desktop & Mobile | Four-tier cooperative story, service categories grid, 4-step "How It Works", verified trust message, booking CTAs. |
| **2** | [`/customer/home`](http://localhost:3000/customer/home) | Worker Discovery & Map | Mobile & Desktop | Service filters, stylized interactive vector map with plotted worker pins, worker cards with tri-pillar badges, pricing, and distance. |
| **3** | [`/customer/tracking`](http://localhost:3000/customer/tracking) | Booking Tracking | Mobile-First (390px) | 9-status sequential stepper, interactive demo advance control, live trajectory map, ETA countdown, and emergency society escalation. |
| **4** | [`/customer/payment`](http://localhost:3000/customer/payment) | Transparent Payment | Mobile-First (390px) | Booking summary, itemized wage breakdown with *"illustrative, configurable"* label, UPI & Card options, interactive payment settlement receipt. |
| **5** | [`/worker/home`](http://localhost:3000/worker/home) | Worker Home | Mobile-First (390px) | Functional availability toggle, direct earnings summary, incoming job dispatch with pre-acceptance compensation, zero-penalty decline, and welfare wallet glimpse. |
| **6** | [`/worker/passport`](http://localhost:3000/worker/passport) | Digital Skill Passport | Mobile-First (390px) | Guilloche security frame, verified skills, issuing society registration, training history, mathematical inline SVG QR code, and mandatory privacy disclaimer. |
| **7** | [`/society/verification`](http://localhost:3000/society/verification) | Worker Verification Desk | Desktop (1440px) | Application queue, three separate statuses (Identity, Qualification, Background), document canvas preview, approve/reject controls, and committee audit note logger. |
| **8** | [`/society/allocation`](http://localhost:3000/society/allocation) | Local Job Allocation | Desktop (1440px) | Unassigned requests, ranked candidate workers with explainable match factors, mandatory worker consent notice, manual dispatch, and emergency federation escalation. |
| **9** | [`/federation`](http://localhost:3000/federation) | Central Federation Governance | Desktop (1440px) | Network KPIs, regional SVG demand heat map, skill-gap analysis (solar & EV shortages with training), society comparison chart, welfare solvency, policy ratification. |
| **10** | [`/enterprise`](http://localhost:3000/enterprise) | Institutional Enterprise Portal | Desktop (1440px) | Multi-location hospital/campus summaries, active & recurring maintenance tickets table, contract tier status, quarterly billing, and bulk request modal. |
| **—** | [`/styleguide`](http://localhost:3000/styleguide) | Design System Showcase | All Viewports | Living design system displaying color palette tokens, type scale, 8px spacing rhythm, brand motifs, UI primitives, and charts. |

---

## 🏛️ The Four Tiers of SAMARTH

1. **Tier 1: Skilled Cooperative Workers**: Democratic co-owners of their cooperative societies. They receive 80% direct labour compensation, retain full autonomy over job acceptance, and accumulate equity in their Welfare Wallets.
2. **Tier 2: Cooperative Societies**: Local district operational hubs (e.g., Bengaluru Shramik Sahakari Sangha). They conduct biometric Aadhaar e-KYC onboarding, skill trade attestations, tool libraries, and local job dispatch.
3. **Tier 3: Central Federation**: Governing directorate overseeing workforce intelligence, regional demand forecasting, model bylaws, living wage floors, and welfare fund solvency.
4. **Tier 4: Citizens & Institutional Enterprises**: Households and multi-facility enterprises booking reliable, verified technicians with insured workmanship, transparent itemized billing, and zero hidden markups.

---

## 🛡️ Mandatory Trust Components

Built once as modular components and reused across the entire codebase:

1. **`VerificationBadge` (`/components/trust/VerificationBadge.tsx`)**:
   - Evaluates **Identity**, **Trade Qualification**, and **Background Clearance** as three separate, independently audited statuses.
   - Supports `full` panel, `compact` pill, and `inline` variants.
2. **`WageBreakdown` (`/components/trust/WageBreakdown.tsx`)**:
   - Itemizes direct labour (80%), travel allowance, cooperative operations (10%), worker welfare wallet (6%), platform upkeep (4%), and statutory GST (18%).
   - Explicitly displays the mandatory label: `illustrative, configurable`.
   - Features a proportional visual split bar.
3. **`QRCode` (`/components/trust/QRCode.tsx`)**:
   - Zero-dependency mathematical procedural SVG QR code generator with central cooperative seal.
   - Surfaces the mandatory privacy disclaimer: *"This QR opens an attestable verification status page on the cooperative ledger, not private documents."*
4. **`SkillPassportCard` (`/components/trust/SkillPassportCard.tsx`)**:
   - Authentic credential layout enclosed within the guilloche `PassportBorder` security frame.
   - Highlights accredited competencies (NSDC/NCVT), issuing society, validity term, and client commendations.
5. **`BookingStatusStepper` (`/components/trust/BookingStatusStepper.tsx`)**:
   - Sequential progress tracker for all 9 lifecycle states:
     `Request submitted → Finding workers → Worker notified → Worker accepted → Worker travelling → Worker arrived → Service started → Service completed → Payment settled`.
   - Features an interactive demo control bar to step forward, backward, or reset.
6. **`AIMatchExplanation` (`/components/trust/AIMatchExplanation.tsx`)**:
   - Transparent multi-factor match rationale (skill certification tier, travel proximity, cooperative satisfaction rating, and fatigue balance limits).
   - Enforces a mandatory worker consent notice: algorithmic coercion is prohibited under cooperative bylaws.

---

## 🎨 Design Direction: "Woven Together"

- **Light Theme Only**: Strictly light mode with WCAG AA/AAA contrast ratios throughout.
- **Palette Tokens**:
  - Primary: Deep Forest Teal (`#0f3830`, `--primary`)
  - Accent: Warm Terracotta / Saffron Earth (`#d95d39`, `--accent`)
  - Canvas: Warm Linen Off-White (`#fbf9f5`, `--background`)
  - Card: Crisp Warm White (`#ffffff`, `--card`)
  - Semantic Statuses: Forest Emerald (`#0b6848`, Verified), Warm Ochre (`#9a5200`, Pending), Crimson Alert (`#b91c1c`, Rejected), Amber (`#a16207`, Warning).
- **Typography**:
  - Expressive Display Serif: **Fraunces** via `next/font/google` (artisanal prestige, dignity of labour).
  - Clean Sans: **Plus Jakarta Sans** via `next/font/google` (high legibility, touch ergonomics).
- **Brand Motifs**:
  - `Logo.tsx`: Interlocking community knot emblem.
  - `WeavePattern.tsx`: Reusable procedural SVG background weave pattern (subtle, dense, dots).
  - `WeaveDivider.tsx`: Knotted section separator.
  - `PassportBorder.tsx`: Guilloche microtext anti-tamper security frame.
  - `WeaveCorner.tsx`: Decorative corner accents for certificates and cards.

---

## 📂 Project Architecture

```text
capstone/
├── package.json               # Next.js 15, React 19, Tailwind CSS v4, Recharts, Lucide
├── tsconfig.json              # Strict TypeScript with @/* path aliases
├── next.config.mjs            # Next.js App Router configuration
├── postcss.config.mjs         # Tailwind v4 PostCSS configuration
├── README.md                  # System documentation & route catalog
├── app/
│   ├── layout.tsx             # Root layout loading Google Fonts & metadata
│   ├── globals.css            # Tailwind v4 theme tokens & CSS variables
│   ├── page.tsx               # Screen 1: Customer Welcome & Landing
│   ├── styleguide/page.tsx    # Living Styleguide & Component Showcase
│   ├── customer/
│   │   ├── home/page.tsx      # Screen 2: Worker Discovery & Interactive Map
│   │   ├── tracking/page.tsx  # Screen 3: 9-Status Booking Stepper & Trajectory
│   │   └── payment/page.tsx   # Screen 4: Transparent Payment & Settlement
│   ├── worker/
│   │   ├── home/page.tsx      # Screen 5: Worker Home, Earnings & Dispatch
│   │   └── passport/page.tsx  # Screen 6: Digital Skill Passport & SVG QR
│   ├── society/
│   │   ├── verification/page.tsx # Screen 7: Tri-Pillar Worker Verification Desk
│   │   └── allocation/page.tsx   # Screen 8: Explainable Job Allocation & Consent
│   ├── federation/page.tsx    # Screen 9: Federation Overview, SVG Heatmap & KPIs
│   └── enterprise/page.tsx    # Screen 10: Multi-Location Institutional SLAs
├── components/
│   ├── brand/                 # Logo, WeavePattern, WeaveDivider, PassportBorder, WeaveCorner
│   ├── ui/                    # Button, Input, Card, Badge, Tabs, Table, Dialog, Switch, Progress, Toast
│   ├── trust/                 # VerificationBadge, WageBreakdown, SkillPassportCard, QRCode, BookingStatusStepper, AIMatchExplanation
│   ├── layout/                # CustomerShell, WorkerShell, DashboardShell, MobileTabBar
│   ├── maps/                  # StylizedMap (Vector street grid), DemandHeatMap (Regional SVG choropleth)
│   └── charts/                # SocietyComparisonChart, WelfareDistributionChart, SkillGapChart
├── data/                      # Typed mock datasets (services, workers, bookings, societies, requests, enterprise)
├── types/                     # Shared TypeScript interfaces & types
└── lib/                       # utils (cn), formatters (formatINR, formatDate, formatDistance, formatPhone)
```

---

## 📱 Responsive & Touch Target Guidelines

- **Mobile-First Screens** (`/customer/tracking`, `/customer/payment`, `/worker/home`, `/worker/passport`):
  - Designed natively at 390px viewport width and scale fluidly to tablet and desktop.
  - Strict minimum touch target size of **44px × 44px** on all clickable buttons, switches, and navigation pills.
  - Persistent bottom navigation bar (`MobileTabBar`) for one-thumb mobile operation.
- **Enterprise & Society Dashboards** (`/society/verification`, `/society/allocation`, `/federation`, `/enterprise`):
  - Designed natively for 1440px multi-column analytical density.
  - Gracefully collapse to tablet and mobile: fixed left sidebar transitions seamlessly into an accessible slide-out drawer, complex tables scroll horizontally, and KPI metrics adapt into responsive grid cards.

---

## 📜 Compliance & Verification

- **Node.js**: v20+ / v24.9.0
- **TypeScript**: Strict mode passing without `any` overrides.
- **Zero Errors**: `npm run build` generates all static routes with 0 errors.
- **Zero Warnings**: `npm run lint` passes cleanly with 0 ESLint warnings.
- **Zero API Keys**: All maps, charts, QR codes, and data fixtures are completely self-contained.

