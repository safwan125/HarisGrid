SAMARTH Sahakari (समर्थ सहकारी)
A Cooperative-Owned, AI-Enabled Service Marketplace
HarisGrid is the team repository for SAMARTH, an AI-powered cooperative platform connecting households and communities with verified workers through intelligent job matching, workforce management, and transparent worker welfare.
SAMARTH is a front-end implementation of a democratic, cooperative-owned service marketplace in India. Unlike conventional extractive gig monopolies, SAMARTH is owned and operated by registered worker cooperative societies, coordinated through central federation workforce intelligence, and anchored in dignity of labour, living wages, and verifiable Digital Skill Passports.
---
🚀 Quick Start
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
Once running, navigate to http://localhost:3000 in your browser.
---
🗺️ The 10 Core Application Routes
#	Route	Purpose	Target Form Factor	Key Capabilities
1	`/`	Customer Welcome & Landing	Desktop & Mobile	Four-tier cooperative story, service categories grid, 4-step "How It Works", verified trust message, booking CTAs.
2	`/customer/home`	Worker Discovery & Map	Mobile & Desktop	Service filters, stylized interactive vector map with plotted worker pins, worker cards with tri-pillar badges, pricing, and distance.
3	`/customer/tracking`	Booking Tracking	Mobile-First (390px)	9-status sequential stepper, interactive demo advance control, live trajectory map, ETA countdown, and emergency society escalation.
4	`/customer/payment`	Transparent Payment	Mobile-First (390px)	Booking summary, itemized wage breakdown with "illustrative, configurable" label, UPI & Card options, interactive payment settlement receipt.
5	`/worker/home`	Worker Home	Mobile-First (390px)	Functional availability toggle, direct earnings summary, incoming job dispatch with pre-acceptance compensation, zero-penalty decline, and welfare wallet glimpse.
6	`/worker/passport`	Digital Skill Passport	Mobile-First (390px)	Guilloche security frame, verified skills, issuing society registration, training history, mathematical inline SVG QR code, and mandatory privacy disclaimer.
7	`/society/verification`	Worker Verification Desk	Desktop (1440px)	Application queue, three separate statuses (Identity, Qualification, Background), document canvas preview, approve/reject controls, and committee audit note logger.
8	`/society/allocation`	Local Job Allocation	Desktop (1440px)	Unassigned requests, ranked candidate workers with explainable match factors, mandatory worker consent notice, manual dispatch, and emergency federation escalation.
9	`/federation`	Central Federation Governance	Desktop (1440px)	Network KPIs, regional SVG demand heat map, skill-gap analysis (solar & EV shortages with training), society comparison chart, welfare solvency, policy ratification.
10	`/enterprise`	Institutional Enterprise Portal	Desktop (1440px)	Multi-location hospital/campus summaries, active & recurring maintenance tickets table, contract tier status, quarterly billing, and bulk request modal.
—	`/styleguide`	Design System Showcase	All Viewports	Living design system displaying color palette tokens, type scale, 8px spacing rhythm, brand motifs, UI primitives, and charts.
---
🏛️ The Four Tiers of SAMARTH
Tier 1: Skilled Cooperative Workers: Democratic co-owners of their cooperative societies. They receive 80% direct labour compensation, retain full autonomy over job acceptance, and accumulate equity in their Welfare Wallets.
Tier 2: Cooperative Societies: Local district operational hubs (e.g., Bengaluru Shramik Sahakari Sangha). They conduct biometric Aadhaar e-KYC onboarding, skill trade attestations, tool libraries, and local job dispatch.
Tier 3: Central Federation: Governing directorate overseeing workforce intelligence, regional demand forecasting, model bylaws, living wage floors, and welfare fund solvency.
Tier 4: Citizens & Institutional Enterprises: Households and multi-facility enterprises booking reliable, verified technicians with insured workmanship, transparent itemized billing, and zero hidden markups.
---
🛡️ Mandatory Trust Components
Built once as modular components and reused across the entire codebase:
`VerificationBadge` (`/components/trust/VerificationBadge.tsx`):
Evaluates Identity, Trade Qualification, and Background Clearance as three separate, independently audited statuses.
Supports `full` panel, `compact` pill, and `inline` variants.
`WageBreakdown` (`/components/trust/WageBreakdown.tsx`):
Itemizes direct labour (80%), travel allowance, cooperative operations (10%), worker welfare wallet (6%), platform upkeep (4%), and statutory GST (18%).
Explicitly displays the mandatory label: `illustrative, configurable`.
Features a proportional visual split bar.
`QRCode` (`/components/trust/QRCode.tsx`):
Zero-dependency mathematical procedural SVG QR code generator with central cooperative seal.
Surfaces the mandatory privacy disclaimer: "This QR opens an attestable verification status page on the cooperative ledger, not private documents."
`SkillPassportCard` (`/components/trust/SkillPassportCard.tsx`):
Authentic credential layout enclosed within the guilloche `PassportBorder` security frame.
Highlights accredited competencies (NSDC/NCVT), issuing society, validity term, and client commendations.
`BookingStatusStepper` (`/components/trust/BookingStatusStepper.tsx`):
Sequential progress tracker for all 9 lifecycle states:
`Request submitted → Finding workers → Worker notified → Worker accepted → Worker travelling → Worker arrived → Service started → Service completed → Payment settled`.
Features an interactive demo control bar to step forward, backward, or reset.
`AIMatchExplanation` (`/components/trust/AIMatchExplanation.tsx`):
Transparent multi-factor match rationale (skill certification tier, travel proximity, cooperative satisfaction rating, and fatigue balance limits).
Enforces a mandatory worker consent notice: algorithmic coercion is prohibited under cooperative bylaws.
---
🎨 Design Direction: "Woven Together"
Light Theme Only: Strictly light mode with WCAG AA/AAA contrast ratios throughout.
Palette Tokens:
Primary: Deep Forest Teal (`#0f3830`, `--primary`)
Accent: Warm Terracotta / Saffron Earth (`#d95d39`, `--accent`)
Canvas: Warm Linen Off-White (`#fbf9f5`, `--background`)
Card: Crisp Warm White (`#ffffff`, `--card`)
Semantic Statuses: Forest Emerald (`#0b6848`, Verified), Warm Ochre (`#9a5200`, Pending), Crimson Alert (`#b91c1c`, Rejected), Amber (`#a16207`, Warning).
Typography:
Expressive Display Serif: Fraunces via `next/font/google` (artisanal prestige, dignity of labour).
Clean Sans: Plus Jakarta Sans via `next/font/google` (high legibility, touch ergonomics).
Brand Motifs:
`Logo.tsx`: Interlocking community knot emblem.
`WeavePattern.tsx`: Reusable procedural SVG background weave pattern (subtle, dense, dots).
`WeaveDivider.tsx`: Knotted section separator.
`PassportBorder.tsx`: Guilloche microtext anti-tamper security frame.
`WeaveCorner.tsx`: Decorative corner accents for certificates and cards.
---
📂 Project Architecture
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
🤖 AI/ML Workforce Intelligence & Optimization Engine
Member 5 – AI/ML Engineering Lead
This section documents the AI/ML findings, proposed architecture, database integration points, and research direction for the SAMARTH platform. It extends the existing product documentation for the explainable worker-allocation experience and the federation dashboard's demand and skill-gap analytics.
> **Implementation status:** The current repository is documented as a front-end implementation that runs with typed mock data and does not require an external database or API keys. The AI/ML components below describe the proposed backend intelligence layer and implementation plan; they should not be interpreted as already deployed or connected to the current front end.
1. Responsibilities and objectives
The proposed Workforce Intelligence & Optimization Engine will provide an intelligent decision-support layer for:
Time-series demand forecasting: Predict localized service demand across regions, cooperative societies, and service categories.
Multi-factor AI worker matching: Rank eligible, verified workers for incoming service requests using explainable matching factors.
Regional skill-gap analytics: Compare qualified workforce capacity with historical and predicted demand to identify shortages and training needs.
Operational feedback: Use assignment outcomes and service feedback to evaluate predictions and recommendations and inform future model updates.
Fairness-aware allocation research: Investigate how workforce allocation can balance service efficiency with equitable workload distribution.
The proposed implementation is a Python-based microservice using FastAPI and Docker. It is intended to integrate with the platform backend and the existing PostgreSQL schema rather than maintain duplicate core worker or booking records.
2. Database integration
The database design identifies the following AI-related tables for persisting model outputs and recommendation results:
Database table	Intended purpose
`matching_runs`	Records matching executions, algorithm versions, and input features.
`worker_match_recommendations`	Stores worker scores, rankings, and recommendation explanations.
`demand_forecasts`	Stores localized demand predictions and model confidence information.
`skill_gap_reports`	Stores regional workforce shortages and recommended training capacity.
`workforce_allocation_recommendations`	Stores proposed worker redistribution between cooperative societies.
The AI service is expected to consume relevant information from the existing worker, service, booking, geographical, availability, review, and performance data. The backend remains the system of record for core platform operations.
3. Time-series demand forecasting
Objective: Estimate future service demand by geographical region, cooperative society, service category, and time period.
Proposed input tables: `bookings`, `services`, `service_categories`, `addresses`, `societies`, `federations`, and `service_required_skills`.
Output table: `demand_forecasts`.
Proposed approach:
Retrieve historical booking records through the backend.
Extract booking dates, service identifiers, geographical information, and relevant booking statuses.
Aggregate service requests by region, society, service category, and time interval.
Clean and preprocess the data, handling incomplete records and cancelled bookings appropriately.
Use Prophet to model trends, seasonality, and recurring demand patterns.
Explore LightGBM to incorporate structured features and nonlinear demand relationships.
Compare models using chronological validation and metrics such as MAE, RMSE, and WAPE.
Generate daily or weekly localized forecasts and store the outputs in `demand_forecasts`.
Forecast records are intended to include the relevant federation, society, service, skill, and geographical context, along with the prediction period, predicted demand, confidence information, and model version.
Expected value: Help federations and societies anticipate service requirements, identify areas of increasing demand, and plan workforce capacity proactively.
4. Multi-factor AI worker matching
Objective: Recommend suitable verified workers for incoming service requests through a configurable, explainable weighted-scoring approach.
The proposed baseline matching score is:
[
S(R,W)=w_1 SkillMatch+w_2 CertificationScore+w_3 DistanceScore+w_4 AvailabilityScore+w_5 ExperienceScore+w_6 PerformanceScore
]
Where:
SkillMatch: Compatibility between the requested service and the worker's verified skills.
CertificationScore: Validity and relevance of the worker's certifications.
DistanceScore: Geographical suitability between the worker and service location.
AvailabilityScore: Suitability based on availability and existing commitments.
ExperienceScore: Relevant experience and proficiency.
PerformanceScore: Historical service performance and customer feedback.
(w_1)–(w_6): Configurable weights.
Urgency is also intended to act as a dispatch-priority factor. Mandatory eligibility checks must be applied before ranking: an unavailable or unverified worker must not become recommendable merely by receiving a high numerical score.
Proposed input tables: `bookings`, `services`, `service_required_skills`, `worker_profiles`, `worker_skills`, `skills`, `certifications`, `worker_availability`, `worker_time_off`, `worker_service_areas`, and `worker_performance_metrics`.
Output tables: `matching_runs` and `worker_match_recommendations`.
Assignment outcome: `booking_assignments`.
Proposed workflow:
Receive booking information through the backend API and retrieve the service's required skills.
Filter eligible workers using verification status, verified skills, certifications, availability, and service areas.
Integrate with the geospatial service to obtain distance and nearby-worker information.
Normalize matching factors and calculate the individual component scores.
Calculate the weighted score and rank eligible workers.
Record the execution and algorithm version in `matching_runs`.
Store component scores, total scores, ranking positions, and explanations in `worker_match_recommendations`.
Return ranked recommendations to the backend for assignment and notification.
Expected value: Improve assignment suitability and service efficiency while making the reasons behind recommendations visible to cooperative operators and workers.
5. Regional skill-gap analytics
Objective: Identify regional shortages of specific skills by comparing verified workforce capacity with historical and forecast service demand.
Proposed input tables: `worker_profiles`, `worker_skills`, `skills`, `certifications`, `worker_training_records`, `demand_forecasts`, `societies`, and `federations`.
Output tables: `skill_gap_reports` and `workforce_allocation_recommendations`.
Training integration: `training_programs` and `training_enrollments`.
Proposed approach:
Retrieve verified worker skills and workforce information.
Combine historical service demand with predicted demand from the forecasting component.
Group workforce capacity and service demand by skill, society, federation, and geographical area.
Estimate the number of available, suitably qualified workers for each skill.
Compare qualified workforce capacity with forecast demand.
Identify areas where predicted demand exceeds available qualified capacity.
Estimate skill shortages and recommended training seats.
Store regional findings in `skill_gap_reports`.
Where appropriate, create workforce redistribution recommendations in `workforce_allocation_recommendations`.
Expose training requirements to the Federation Governance Dashboard, with programme management supported by the existing training tables.
Expected value: Support targeted worker training, upskilling, and inter-society workforce planning.
6. Operational feedback and continuous improvement
The proposed feedback mechanism connects actual platform outcomes to future forecasts and worker recommendations.
Feedback information	Source table
Historical service requests	`bookings`
Assignment acceptance and response	`booking_assignments`
Assignment timestamps	`booking_assignments`
Booking lifecycle changes	`booking_status_history`
Customer satisfaction ratings	`reviews`
Worker performance indicators	`worker_performance_metrics`
Worker skill information	`worker_skills`
Worker certifications	`certifications`
Worker training outcomes	`worker_training_records`
Proposed feedback workflow:
A customer submits a service request and the AI engine generates recommendations and relevant demand intelligence.
The backend records the matching execution and assignment.
The worker's response and service execution are recorded, including timestamps, booking status changes, and customer feedback.
Relevant operational data is made available to the AI microservice.
The AI service validates and processes the feedback.
Demand aggregates, worker performance indicators, and regional skill-frequency metrics are updated.
Historical predictions are compared with actual outcomes to evaluate model performance.
Validated historical data is used for scheduled model evaluation, recalibration, and retraining.
Operational metric updates are distinct from model retraining: metrics may be refreshed as new information arrives, while models should be retrained or recalibrated on a scheduled basis using validated data. Model versions and evaluation results should be retained so that an updated model is not deployed without adequate validation.
Expected value: Create a measurable improvement cycle for demand forecasting, worker matching, and regional skill-gap analysis.
7. Research extension: fairness-aware multi-objective worker allocation
Proposed research title: Fairness-Aware Multi-Objective Geospatial Dispatch for Cooperative Mobile Workforces
A matching algorithm focused mainly on distance and performance may repeatedly allocate work to a small group of workers, potentially creating unequal workload distribution and travel burdens. This research extension will investigate whether multi-objective allocation can improve workload distribution while maintaining service quality and operational efficiency.
Proposed research approach:
Establish the weighted matching algorithm above as the baseline.
Define mandatory constraints for verified skills, certifications, availability, service areas, and emergency eligibility.
Explore soft objectives such as predicted ETA, travel effort, recent workload, and worker performance.
Investigate Google OR-Tools for constrained or multi-objective workforce allocation.
Generate explainable allocation recommendations for cooperative administrators to review.
Proposed evaluation metrics:
Mean and median ETA.
Workload distribution and Gini coefficient.
Skill-constraint violations.
Worker-preference satisfaction, if preference data becomes available.
Emergency response time.
Assignment acceptance and completion rates.
The proposed method will be compared with the weighted-score baseline using reproducible datasets and controlled experiments. This is a research direction, not a claim that an optimization model has already been implemented.
8. Proposed technology stack
Technology	Intended role
Python 3.12	Primary AI/ML development language
Pandas and NumPy	Data processing and preprocessing
Scikit-learn	Feature engineering and model evaluation
Prophet	Time-series demand forecasting
LightGBM	Feature-based demand prediction
Google OR-Tools	Workforce allocation optimization research
FastAPI	AI microservice and REST API
PostgreSQL	Existing platform database
PostGIS	Geographical data integration
Docker	Microservice containerization
Git and GitHub	Version control and collaboration
9. Proposed AI microservice API
The following endpoints are proposed for coordination with the central backend. They are an API design proposal, not a statement that these endpoints are currently available in the front-end repository.
Endpoint	Intended function
`POST /forecast/demand`	Generate localized service demand predictions.
`POST /matching/rank`	Calculate and return ranked eligible workers.
`GET /analytics/skill-gaps`	Retrieve regional skill-shortage analysis.
`POST /feedback/ingest`	Receive and process operational feedback.
`GET /health`	Check AI microservice availability.
The endpoint contracts and integration details will be finalized in coordination with the backend team. The AI service is intended to use existing database structures and backend interfaces rather than duplicate core booking or worker records.
10. Proposed implementation roadmap
Phase	Development activity	Expected deliverable
1	Database schema and data requirements analysis	Data mapping and integration plan
2	Historical booking and worker data preprocessing	Prepared datasets
3	Prophet and LightGBM development	Demand forecasting engine
4	Multi-factor worker matching development	Worker ranking algorithm
5	Regional skill-shortage analysis	Skill-gap analytics engine
6	FastAPI microservice development	AI REST API
7	Feedback-loop implementation	Operational feedback pipeline
8	Model evaluation, integration, and Docker deployment	Containerized AI microservice
9	Fairness-aware optimization research	Comparative experimental results
11. Relationship to the existing SAMARTH application
The proposed AI/ML work complements capabilities already described in the application routes and trust components:
Society Allocation (`/society/allocation`): The existing interface documents ranked candidate workers, explainable match factors, manual dispatch, and worker consent. The proposed matching service would provide ranked recommendations to this workflow.
Federation Governance (`/federation`): The existing interface documents regional demand visualization and skill-gap analysis. Forecasts and skill-gap reports from the proposed service could inform these views.
`AIMatchExplanation`: The existing trust component presents match rationale and a worker-consent notice. The proposed recommendation output should preserve explainability and must not override worker autonomy.
Worker and society records: The proposed AI service is designed to use the platform's existing data structures rather than create duplicate core records.
These are intended integration relationships. The current README describes a mock-data front end, so live data exchange and backend integration remain separate implementation work.
Member 5 contribution summary
As Member 5 – AI/ML Engineering Lead, the contribution documented here covers the design of the Workforce Intelligence & Optimization Engine: localized demand forecasting, explainable multi-factor worker matching, regional skill-gap analytics, an operational feedback loop, and a fairness-aware workforce-allocation research extension.
The overall objective is to support an integrated, explainable, and continuously improving intelligence layer that strengthens service allocation, cooperative workforce planning, and long-term worker development.
---
📱 Responsive & Touch Target Guidelines
Mobile-First Screens (`/customer/tracking`, `/customer/payment`, `/worker/home`, `/worker/passport`):
Designed natively at 390px viewport width and scale fluidly to tablet and desktop.
Strict minimum touch target size of 44px × 44px on all clickable buttons, switches, and navigation pills.
Persistent bottom navigation bar (`MobileTabBar`) for one-thumb mobile operation.
Enterprise & Society Dashboards (`/society/verification`, `/society/allocation`, `/federation`, `/enterprise`):
Designed natively for 1440px multi-column analytical density.
Gracefully collapse to tablet and mobile: fixed left sidebar transitions seamlessly into an accessible slide-out drawer, complex tables scroll horizontally, and KPI metrics adapt into responsive grid cards.
---
📜 Compliance & Verification
Node.js: v20+ / v24.9.0
TypeScript: Strict mode passing without `any` overrides.
Zero Errors: `npm run build` generates all static routes with 0 errors.
Zero Warnings: `npm run lint` passes cleanly with 0 ESLint warnings.
Zero API Keys: All maps, charts, QR codes, and data fixtures are completely self-contained.
