"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Action,
  Actions,
  Empty,
  Field,
  Form,
  Go,
  Metric,
  Panel,
  Pill,
  Row,
  Title,
} from "./ui";
import {
  api,
  dateLabel,
  money,
  type ViewProps,
  type PlanningResult,
} from "./model";
const workload = [
  [4820, 4, 91, "Solar PV shortage · 42%"],
  [5940, 6, 88, "Chiller and VRF shortage · 29%"],
  [4120, 5, 86, "EV charger earthing shortage · 54%"],
  [1890, 3, 96, "Waterproofing shortage · 18%"],
  [3200, 3, 92, "High-load switchgear triage"],
];
const regions = [
  ["Bengaluru", "Electrical and solar", "BLR", 44, 70],
  ["Mumbai–Pune", "Industrial maintenance", "M–P", 31, 52],
  ["Delhi NCR", "Cooling and electrical", "DEL", 47, 20],
  ["Kochi", "Water treatment", "KOC", 39, 88],
  ["Hyderabad", "EV and solar", "HYD", 53, 58],
] as const;
export function Federation({ data, act, busy }: ViewProps) {
  const params = useSearchParams(),
    [tab, setTab] = useState(params.get("tab") ?? "overview"),
    [region, setRegion] = useState(0);
  const ss = data.societies ?? [],
    total = ss.reduce((s, r) => s + r.metrics.welfare, 0);
  return (
    <>
      <Title
        tag="Federation / Cooperative network"
        title="Cooperative overview"
        sub="Membership and welfare across the five registered societies."
      />
      <div className="tabs">
        {["overview", "regions", "training", "welfare", "policies"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "overview" ? (
        <div className="cols">
          <Panel
            label="Registered membership"
            title={
              ss
                .reduce((s, r) => s + r.metrics.members, 0)
                .toLocaleString("en-IN") + " members"
            }
          >
            {ss.map((s) => (
              <Row
                key={s.id}
                title={s.metrics.city}
                detail={s.name}
                value={s.metrics.members}
              />
            ))}
            <Actions>
              <Action onClick={() => setTab("regions")}>
                Regional demand map
              </Action>
              <Go to="/federation/intelligence">Workforce intelligence</Go>
            </Actions>
          </Panel>
          <div className="stack">
            <Panel tone="dark" label="Welfare funds">
              <Metric
                value={money(total / 100000) + " lakh"}
                caption="combined opening balance"
              />
              <p>
                Local committees oversee disbursement across the five societies.
              </p>
              <Action onClick={() => setTab("welfare")}>
                Welfare allocation
              </Action>
            </Panel>
            <Panel title="Compare society performance">
              {ss.map((s) => (
                <Row
                  key={s.id}
                  title={s.metrics.city}
                  detail={
                    s.metrics.active +
                    " active · " +
                    s.metrics.dispatches +
                    " dispatches"
                  }
                  value={s.metrics.rating + " / 5"}
                />
              ))}
            </Panel>
          </div>
        </div>
      ) : tab === "regions" ? (
        <div className="cols">
          <Panel title="Regional demand map">
            <div className="region-map">
              <Image
                unoptimized
                src="/icons/regions.svg"
                alt="Regional cooperative demand map"
                width="490"
                height="270"
              />
              {regions.map(([name, , abbr, x, y], i) => (
                <button
                  type="button"
                  className="pin"
                  aria-label={name}
                  key={abbr}
                  onClick={() => setRegion(i)}
                  style={{
                    left: x + "%",
                    top: y + "%",
                    background:
                      i === region ? "var(--green)" : "var(--cinnamon)",
                  }}
                >
                  {abbr}
                </button>
              ))}
            </div>
            <Field label="Choose region">
              <select
                value={region}
                onChange={(e) => setRegion(+e.target.value)}
              >
                {regions.map(([s], i) => (
                  <option value={i} key={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </Panel>
          <Panel
            tone="sand"
            label="Regional cluster"
            title={regions[region][0]}
          >
            <Row
              title="Monthly service requests"
              value={workload[region][0].toLocaleString("en-IN")}
            />
            <Row title="Active societies" value={workload[region][1]} />
            <Row title="Fulfilment rate" value={workload[region][2] + "%"} />
            <Row
              title="Workforce pressure"
              detail={regions[region][1]}
              value={workload[region][3]}
            />
            <Action onClick={() => setTab("training")}>
              Review skill gaps
            </Action>
            <Go to="/federation/intelligence?tab=forecast">
              Forecast by service and society
            </Go>
          </Panel>
        </div>
      ) : tab === "training" ? (
        <Panel title="Training priorities">
          {data.training?.map((t) => (
            <Row
              key={t.id}
              title={t.title}
              detail={t.description}
              value={t.enrolled + " / " + t.capacity + " seats"}
            />
          ))}
          <Go to="/federation/intelligence?tab=capacity">
            Review regional capacity
          </Go>
        </Panel>
      ) : tab === "welfare" ? (
        <Panel label="Illustrative fund allocation" title="Welfare allocation">
          {[
            ["Health", 45],
            ["Pension", 30],
            ["Hardship", 15],
            ["Training", 10],
          ].map(([name, p]) => (
            <div key={name}>
              <Row
                title={name}
                detail={p + "% of opening funds"}
                value={money((total * Number(p)) / 100)}
              />
              <div className="progress-track">
                <i style={{ width: p + "%" }} />
              </div>
            </div>
          ))}
          <Action onClick={() => setTab("policies")}>
            Review welfare policy
          </Action>
        </Panel>
      ) : (
        <div className="stack">
          {data.policies?.map((p) => (
            <Panel key={p.id} label={p.category} title={p.title}>
              <p>{p.description}</p>
              <Row
                title={p.proposed_by}
                detail={p.impact}
                value={<Pill value={p.status} />}
              />
              {!["Ratified", "Returned for revision"].includes(p.status) && (
                <Form onSubmit={(v) => act("policy", { id: p.id, ...v })}>
                  <Field label="Policy decision">
                    <select name="status">
                      <option>Ratified</option>
                      <option>Returned for revision</option>
                    </select>
                  </Field>
                  <Field label="Council note">
                    <input name="note" maxLength={800} />
                  </Field>
                  <Action primary type="submit" disabled={busy}>
                    Confirm decision
                  </Action>
                </Form>
              )}
            </Panel>
          ))}
        </div>
      )}
      {data.bookings.some((b) => b.escalated) && (
        <Panel title="Escalated dispatches">
          {data.bookings
            .filter((b) => b.escalated)
            .map((b) => (
              <Row
                key={b.id}
                title={b.notes}
                detail={b.code + " · " + b.address}
                value={<Pill value={b.status} />}
              />
            ))}
        </Panel>
      )}
    </>
  );
}
type Planning = {
  serviceBase: Record<string, number>;
  regionMult: Record<string, number>;
  weights: Record<string, number[]>;
  workers: { name: string; eligible: boolean }[];
  capacity: Record<string, unknown>;
  overview: {
    registeredWorkers: number;
    availableWorkers: number;
    weeklyTrend: number[];
  };
};
function Chart({ values, unit }: { values: number[]; unit: string }) {
  const max = Math.max(...values, 1);
  return (
    <div
      className="bars"
      role="img"
      aria-label={values.map((n, i) => unit + (i + 1) + " " + n).join(", ")}
    >
      {values.map((n, i) => (
        <div className="bar-col" key={i}>
          <strong>{n}</strong>
          <i style={{ height: (85 * n) / max + "px" }} />
          <span>
            {unit}
            {i + 1}
          </span>
        </div>
      ))}
    </div>
  );
}
function Result({ r }: { r: PlanningResult }) {
  return (
    <>
      {r.days && (
        <>
          <Metric value={r.total} caption="expected requests in seven days" />
          <Chart values={r.days} unit="D" />
          <small>Illustrative confidence {r.confidence}%</small>
        </>
      )}
      {r.ranks?.map((w, i) => (
        <Row
          key={w.name}
          title={i + 1 + ". " + w.name}
          detail={"Six factors · " + w.factors.join(" / ")}
          value={w.score.toFixed(2)}
        />
      ))}
      {r.rows && (
        <>
          <Metric value={r.shortage} caption="additional workers needed" />
          {r.rows.map((x) => (
            <Row
              key={x.skill}
              title={x.skill}
              detail={x.supply + " available · " + x.demand + " expected"}
              value={x.gap ? x.gap + " seats needed" : "Covered"}
            />
          ))}
          <small>
            Prioritise training in the largest gap and review nearby societies
            for spare capacity.
          </small>
        </>
      )}
      {r.summary && <p>{r.summary}</p>}
    </>
  );
}
export function Intelligence({ data, act, busy }: ViewProps) {
  const params = useSearchParams(),
    [tab, setTab] = useState(params.get("tab") ?? "overview"),
    [src, setSrc] = useState<Planning | null>(null),
    [error, setError] = useState(""),
    [weights, setWeights] = useState([30, 15, 15, 15, 10, 15]),
    [latest, setLatest] = useState<PlanningResult | null>(null);
  useEffect(() => {
    api<Planning>("/api/planning")
      .then(setSrc)
      .catch((e) => setError(e.message));
  }, []);
  function change(t: string) {
    setTab(t);
    setLatest(null);
  }
  const titles: Record<string, string> = {
    overview: "Overview",
    forecast: "Local forecast",
    matching: "Worker matching",
    capacity: "Regional capacity",
    feedback: "Job feedback",
  };
  return (
    <>
      <Title
        tag="Federation / Planning"
        title="Workforce intelligence"
        sub="Explore the next seven days of demand and decide where the cooperative needs people. All figures are sample scenarios."
      />
      <div className="tabs">
        {Object.keys(titles).map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => change(t)}>
            {titles[t]}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : !src ? (
        <p role="status">Loading planning inputs…</p>
      ) : tab === "overview" ? (
        <div className="cols">
          <Panel title="Service demand outlook">
            <div className="stats">
              <Metric
                value={src.overview.registeredWorkers}
                caption="registered workers"
              />
              <Metric
                value={src.overview.availableWorkers}
                caption="available workers"
              />
            </div>
            <Chart values={src.overview.weeklyTrend} unit="W" />
            <small>W1–W4 historical pattern · W5–W7 illustrative outlook</small>
            <Action primary onClick={() => change("forecast")}>
              Build a local forecast
            </Action>
          </Panel>
          <Panel tone="sand" title="Workforce decisions">
            {[
              ["matching", "Compare eligible workers"],
              ["capacity", "Review regional capacity"],
              ["feedback", "Review job feedback"],
            ].map(([t, n]) => (
              <Action key={t} onClick={() => change(t)}>
                {n}
              </Action>
            ))}
            <Go to="/federation">Back to federation</Go>
          </Panel>
        </div>
      ) : (
        <div className="cols">
          <Panel title={titles[tab]}>
            <Form
              key={tab}
              onSubmit={async (v) => {
                const r = await act("plan", {
                  kind: tab,
                  ...v,
                  ...(tab === "matching" ? { weights } : {}),
                });
                if (r?.result) setLatest(r.result);
              }}
            >
              {["forecast", "matching"].includes(tab) && (
                <Field label="Service">
                  <select name="service">
                    {(tab === "forecast"
                      ? Object.keys(src.serviceBase)
                      : ["Plumbing", "Electrical", "Cleaning"]
                    ).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
              )}
              {["forecast", "capacity"].includes(tab) && (
                <Field label="Society">
                  <select name="region">
                    {Object.keys(
                      tab === "forecast" ? src.regionMult : src.capacity,
                    ).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
              )}
              {tab === "matching" && (
                <>
                  <Field label="Weight preset">
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (src.weights[e.target.value])
                          setWeights([...src.weights[e.target.value]]);
                      }}
                    >
                      <option value="">Choose or customise</option>
                      {Object.keys(src.weights).map((k) => (
                        <option key={k} value={k}>
                          {k === "skillLed"
                            ? "Skill-led"
                            : k === "nearby"
                              ? "Nearby"
                              : "Balanced"}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <div className="weights">
                    {[
                      "Skill",
                      "Certification",
                      "Distance",
                      "Availability",
                      "Experience",
                      "Performance",
                    ].map((s, i) => (
                      <Field key={s} label={s + " · " + weights[i]}>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={weights[i]}
                          onChange={(e) =>
                            setWeights(
                              weights.map((v, j) =>
                                j === i ? +e.target.value : v,
                              ),
                            )
                          }
                        />
                      </Field>
                    ))}
                  </div>
                  <Field label="Dispatch urgency">
                    <select name="urgency">
                      <option value="normal">Standard</option>
                      <option value="high">High</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </Field>
                  <small>
                    Weights are normalised to their sum. Certification
                    eligibility is checked before scoring.
                  </small>
                </>
              )}
              {tab === "feedback" && (
                <>
                  <Field label="Worker">
                    <select name="worker">
                      {src.workers
                        .filter((w) => w.eligible)
                        .map((w) => (
                          <option key={w.name}>{w.name}</option>
                        ))}
                    </select>
                  </Field>
                  <Field label="Rating">
                    <select name="rating" defaultValue="4">
                      {[5, 4, 3, 2].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Job outcome">
                    <select name="outcome">
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </Field>
                  <Field label="Context">
                    <textarea name="note" maxLength={1000} />
                  </Field>
                </>
              )}
              <Action
                primary
                type="submit"
                disabled={
                  busy || (tab === "matching" && !weights.some(Boolean))
                }
              >
                {tab === "feedback"
                  ? "Record feedback"
                  : tab === "forecast"
                    ? "Generate seven-day forecast"
                    : tab === "matching"
                      ? "Compare eligible workers"
                      : "Calculate shortage"}
              </Action>
            </Form>
          </Panel>
          <Panel tone="sand" title="Scenario result">
            {latest ? (
              <Result r={latest} />
            ) : (
              <Empty>Run the scenario to see its result.</Empty>
            )}
          </Panel>
        </div>
      )}
      {!!data.plans?.length && (
        <Panel title="Saved planning records">
          {data.plans
            .filter((p) => tab === "overview" || p.kind === tab)
            .slice(0, 10)
            .map((p) => (
              <details className="details" key={p.id}>
                <summary>
                  {titles[p.kind]} ·{" "}
                  {String(
                    p.inputs.region ?? p.inputs.service ?? p.inputs.worker,
                  )}{" "}
                  · {dateLabel(p.created_at)}
                </summary>
                <Result r={p.result} />
              </details>
            ))}
        </Panel>
      )}
    </>
  );
}
export function Enterprise({ data, act, busy }: ViewProps) {
  const router = useRouter();
  const [tab, setTab] = useState("tickets"),
    [id, setId] = useState(""),
    contract = data.contract,
    fac = data.facilities ?? [],
    tickets = data.tickets ?? [],
    ticket = tickets.find((t) => t.id === id) ?? tickets[0];
  if (!contract)
    return (
      <>
        <Title title="Maintenance desk" />
        <Empty>No enterprise agreement is assigned to this account.</Empty>
      </>
    );
  return (
    <>
      <Title
        tag={"Enterprise / " + contract.client}
        title="Maintenance desk"
        sub="Coordinate certified service teams across your facilities."
      />
      {(data.contracts?.length ?? 0) > 1 && (
        <Field label="Enterprise account">
          <select
            value={contract.id}
            onChange={(e) =>
              router.push("/enterprise?contract=" + e.target.value)
            }
          >
            {data.contracts!.map((c) => (
              <option key={c.id} value={c.id}>
                {c.client}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="tabs">
        {[
          ["tickets", "Service tickets"],
          ["crew", "Configure a crew"],
          ["billing", "Billing and contract"],
        ].map(([key, name]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === "tickets" ? (
        <div className="cols">
          <Panel title="Active service tickets">
            {tickets.map((t) => (
              <button
                key={t.id}
                className={
                  "list-button " + (t.id === ticket?.id ? "selected" : "")
                }
                onClick={() => setId(t.id)}
              >
                <Row
                  title={t.service}
                  detail={t.facility}
                  value={<Pill value={t.status} />}
                />
              </button>
            ))}
            <Action primary onClick={() => setTab("crew")}>
              Configure a crew request
            </Action>
          </Panel>
          {ticket && (
            <Panel tone="sand" label={ticket.code} title={ticket.service}>
              <Row
                title="Facility"
                detail={ticket.city}
                value={ticket.facility}
              />
              <Row title="Crew" value={ticket.crew + " workers"} />
              <Row
                title="Scheduled"
                detail={ticket.recurrence}
                value={ticket.scheduled}
              />
              <Row
                title="Ticket cost"
                detail={ticket.sla}
                value={
                  Number(ticket.cost) ? money(ticket.cost) : "Awaiting quote"
                }
              />
              {ticket.notes && <p>{ticket.notes}</p>}
              {data.user.role === "admin" && ticket.status !== "Completed" && (
                <Action
                  disabled={busy}
                  onClick={() => act("ticket", { id: ticket.id })}
                >
                  {["In review", "Pending Approval"].includes(ticket.status)
                    ? "Schedule crew"
                    : ticket.status === "Scheduled"
                      ? "Start maintenance"
                      : "Complete ticket"}
                </Action>
              )}
            </Panel>
          )}
        </div>
      ) : tab === "crew" ? (
        <div className="cols">
          <Panel title="New crew request">
            <Form
              onSubmit={async (v) => {
                const r = await act("crew", v);
                if (r?.id) {
                  setId(r.id);
                  setTab("tickets");
                }
              }}
            >
              <Field label="Facility">
                <select name="facility" required>
                  {fac.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Service">
                <select name="service">
                  {[
                    "Electrical maintenance",
                    "Cooling and HVAC",
                    "Water treatment",
                    "Solar inspection",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              <div className="form-grid">
                <Field label="Crew size">
                  <input
                    type="number"
                    name="crew"
                    min="1"
                    max="12"
                    defaultValue="2"
                    required
                  />
                </Field>
                <Field label="Scheduled date">
                  <input type="date" name="scheduled" required />
                </Field>
              </div>
              <Field label="Repeat">
                <select name="recurrence">
                  {["One time", "Weekly", "Biweekly", "Monthly"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              <Field label="Work instructions">
                <textarea name="notes" maxLength={1200} />
              </Field>
              <Action primary type="submit" disabled={busy}>
                Submit crew request
              </Action>
            </Form>
          </Panel>
          <Panel tone="sand" title="Covered facilities">
            {fac.map((f) => (
              <Row
                key={f.id}
                title={f.name}
                detail={f.address}
                value={money(f.budget) + "/month"}
              />
            ))}
          </Panel>
        </div>
      ) : (
        <div className="cols">
          <Panel label="Enterprise agreement" title={contract.client}>
            <Row
              icon="building"
              title={contract.tier}
              detail={
                dateLabel(contract.starts) + " – " + dateLabel(contract.ends)
              }
            />
            <Row title="Covered facilities" value={contract.covered} />
            <Row title="Billing cycle" value="Quarterly" />
          </Panel>
          <Panel title="Contract billing">
            <Row
              title="Billed this quarter"
              value={money(contract.billing.billedThisQuarter)}
            />
            <Row
              title="Pending invoices"
              value={money(contract.billing.pendingInvoices)}
            />
            <Row
              title="Accrued welfare contribution"
              value={money(contract.billing.welfareContributionAccrued)}
            />
            <Row
              title="Compliance audit"
              value={
                contract.billing.complianceAuditPassed ? "Passed" : "In review"
              }
            />
          </Panel>
        </div>
      )}
    </>
  );
}
