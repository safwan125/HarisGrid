# HarisGrid

HarisGrid connects customers with cooperative service workers. A customer can book a visit, a society can offer it to a qualified member, and that worker can accept, travel, arrive and complete the job. The five workspaces share PostgreSQL records.

## Run on your laptop

Use Node.js 24 LTS, or Node.js 22.18 or newer. Open this folder in VS Code and run these commands in its PowerShell terminal.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [HarisGrid on localhost](http://127.0.0.1:3000). The first run creates the database, enables PostGIS, applies migrations and seeds the sample cooperative. Wait for the terminal to print **HarisGrid is ready**. Stop the server with **Ctrl+C**.

Choose **Switch workspace** to explore the local sample accounts or create a customer or worker account. Worker applicants can upload three pieces of evidence for a society decision. To try another sample worker, select their name before opening the worker demo. Use separate browser profiles or private windows to try different roles simultaneously.

## Try a complete visit

1. Open the customer demo, choose **Find a worker**, select **Electrical**, then **Review electrical visit**. Enter an address and a future time outside the worker’s existing visits. Confirm the booking and keep its reference.
2. Open the worker demo as Ramesh Kumar Sharma. In **Workday**, select that reference and accept the offer. Choose **Start travelling**, **Mark arrival**, **Start service** and **Complete service**. You can message the customer from the visit.
3. Return to the customer demo. Select the same booking under **Booking charges**. Settle it with the local payment simulator and print the receipt. The worker’s earnings and welfare balances update in the same transaction.

For the sample electrical visit, ₹800 of service charges split into ₹640 labour, ₹80 society operations, ₹48 welfare and ₹32 platform upkeep. ₹80 travel and ₹144 illustrative tax bring the total to ₹1,024. The worker receives ₹720 including travel.

## Workspaces

| Workspace | Main workflows |
| --- | --- |
| Customer | Search by trade, name or locality, compare rates, inspect a public passport, book and track visits, message the team, review charges, open a case and leave feedback. |
| Worker | Accept or decline offers, control availability, update visits, share a location during travel, view earnings, apply for welfare support and enrol in training. A scannable passport shares approved skills. |
| Admin and society | Review membership and employee evidence, record independent verification checks, allocate and escalate work, resolve cases, review welfare requests and process simulated refunds. |
| GeoDispatch | Move the Phagwara pickup point, choose a trade and radius, inspect eligibility and send standard or emergency offers. The first worker to accept closes competing offers. |
| Federation | Compare societies and regional demand, review welfare allocations and policy proposals, run seven-day forecasts, adjust six matching weights, inspect capacity gaps and record contextual job feedback. |
| Enterprise | Review contracts, budgets, facilities and recurring maintenance. Submit a crew request for a specific campus, service, date and team size. Operations staff can progress tickets. |

## Project and data

- `app/` contains Next.js routes. `components/harisgrid/` contains the responsive React workspaces. Space Grotesk and the Figma assets are local in `public/`.
- `server/start.mjs` runs Next.js and the same-origin Node HTTP API. `server/http.mjs` handles accounts, sessions and requests. The other server modules contain booking, accounting, verification, dispatch and planning logic.
- `database/migrations/001_cooperative.sql` is Aiswarya’s original 57-table PostgreSQL/PostGIS schema. Subsequent migrations add sessions, employee checks, private evidence, dispatch tracking, enterprise records and booking communication.
- Melna’s employee checks, Arjun Raj’s Phagwara dispatch data and Noshin M K’s workforce scenarios are represented in `server/fixtures/team-samples.json`. Existing project data supplies the initial directory, societies, booking examples and enterprise contract.
- Data persists under the ignored `.harisgrid/postgres/` directory. Each clone initialises its own database. To back up the embedded database, stop the app cleanly and copy the entire `.harisgrid/` directory. Keep private evidence and database backups out of Git.

## Shared database and accounts

The default is embedded PostgreSQL with PostGIS. For a shared database, set `DATABASE_URL` in `.env.local` to an empty PostgreSQL 16+ database with PostGIS and pgcrypto available. The migration user must be able to create the extensions, tables and indexes. Use your provider’s TLS configuration for remote connections.

Provision staff from a trusted terminal. Stop the app first when using the embedded database. The command prompts for a hidden password. Society and enterprise accounts also prompt for their organisation details.

```powershell
npm.cmd run account -- admin office@example.com "Cooperative Office"
```

Staff types are `admin`, `society`, `federation` and `enterprise`. Customers and worker applicants can register from the site. The server checks session cookies, staff permissions, record ownership, evidence downloads and status changes. Demo sign-in is limited to loopback connections. Set `HARISGRID_DEMO=false` to disable it.

## Checks and production build

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd start
```

The integration suite uses its own temporary database. It covers account access, bookings, payment replay, evidence, dispatch consent, planning, campus selection and persistence after restart.

After a production build, run `npm.cmd run test:acceptance` for a full booking journey in two browser sessions. This command launches its own production server with a disposable database.

For read-only browser checks, run an unchanged local sample on port 3100 with `npm.cmd run dev -- --port 3100`, then run `npm.cmd run test:ui` in a second terminal. The suite uses installed Chrome at 1280-pixel desktop and 390-pixel mobile sizes. Set `HARISGRID_BROWSER=msedge` to use Edge.

## Local simulations and optional services

Payments, refunds and benefit credits are local accounting simulations. The app takes no banking credentials. The planning simulator reproduces Noshin’s scenario formulas. Actual booking matches use the same six factors after checking trade proficiency, availability, time off and overlapping visits. The server stores ranked recommendations and factor scores for each booking match. Reviewers make verification decisions in the application.

Worker location sharing requires browser permission and ends at arrival. Workers can also stop sharing from Workday. Abandoned location signals expire after 24 hours and are purged hourly. With a worker position and pickup point available, the default route shows direct distance. Configure `HARISGRID_ROUTER_URL` with a trusted OSRM-compatible server for road geometry and ETA. That server receives the route coordinates. A phone scanning a passport QR needs access to the app’s configured origin. For an authenticated shared installation, configure `HARISGRID_HOST`, `HARISGRID_ORIGIN`, HTTPS and a shared PostgreSQL database.
