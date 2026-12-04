"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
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
  money,
  stage,
  timeLabel,
  type ViewProps,
  type ReviewRecord,
} from "./model";
import { VisitThread } from "./Visit";
import { Evidence } from "./Workers";
function pending(r: ReviewRecord) {
  return r.checks.filter((c) => c.status !== "approved").length;
}
export function AdminDashboard({ data }: ViewProps) {
  const queue = (data.members ?? [])
    .filter((r) => r.state !== "approved" && r.state !== "rejected")
    .sort((a, b) => pending(a) - pending(b));
  const jobs = data.bookings.filter((b) =>
    ["requested", "matching"].includes(b.status),
  );
  return (
    <>
      <Title tag="Cooperative network" title="Admin dashboard" />
      <Actions>
        <Go primary to="/employee-verification">
          Employee verification
        </Go>
        <Go to="/society/geo-dispatch">GeoDispatch</Go>
        {data.user.code === "platform_admin" && (
          <Go to="/federation/intelligence">Workforce intelligence</Go>
        )}
      </Actions>
      <div className="stats">
        <Metric value={queue.length} caption="membership applications" />
        <Metric value={jobs.length} caption="requests in dispatch" />
        <Metric
          value={jobs.filter((b) => b.escalated).length}
          caption="escalated"
        />
      </div>
      <div className="cols equal">
        <Panel label="Membership" title="Verification queue">
          {queue.slice(0, 3).map((r) => (
            <Row
              key={r.id}
              title={r.name}
              detail={r.trade}
              value={pending(r) ? pending(r) + " pending" : "Ready"}
            />
          ))}
          {!queue.length && <Empty>The membership queue is clear.</Empty>}
          <Go primary to="/society/verification">
            Open verification desk
          </Go>
        </Panel>
        <Panel label="Dispatch" title="Job allocation">
          {jobs.slice(0, 3).map((b) => (
            <Row
              key={b.id}
              icon={b.trade === "Solar" ? "sun" : "zap"}
              title={b.notes || b.service}
              detail={b.address}
              value={b.escalated ? "Escalated" : "Needs a match"}
            />
          ))}
          <Go primary to="/society/allocation">
            Review allocation
          </Go>
        </Panel>
      </div>
      <Panel tone="sand" title="Federation oversight">
        <p>
          {jobs.find((b) => b.escalated)?.notes ??
            "No dispatch escalation is pending."}
        </p>
        <Actions>
          {data.user.code === "platform_admin" && (
            <>
              <Go to="/federation">Network overview</Go>
              <Go to="/federation?tab=policies">Review welfare policy</Go>
              <Go to="/enterprise">Enterprise accounts</Go>
            </>
          )}
          <Go to="/admin/cases">Support and welfare cases</Go>
        </Actions>
      </Panel>
    </>
  );
}
export function Verification({
  kind,
  ...props
}: ViewProps & { kind: "employee" | "membership" }) {
  const { data, act, busy } = props,
    employee = kind === "employee",
    list = (employee ? data.employees : data.members) ?? [],
    param = useSearchParams();
  const [id, setId] = useState(param.get("id") ?? ""),
    [filter, setFilter] = useState("all"),
    [q, setQ] = useState(""),
    [add, setAdd] = useState(false),
    [pillar, setPillar] = useState("identity");
  const visible = list
    .filter(
      (r) =>
        (r.name + " " + r.trade + " " + (r.code ?? ""))
          .toLowerCase()
          .includes(q.trim().toLowerCase()) &&
        (filter === "all" ||
          (filter === "pending" && pending(r) > 0) ||
          (filter === "verified" && !pending(r))),
    )
    .sort((a, b) =>
      employee
        ? String(a.code).localeCompare(String(b.code))
        : pending(a) - pending(b),
    );
  const selected = visible.find((r) => r.id === id) ?? visible[0],
    check =
      selected?.checks.find((c) => c.pillar === pillar) ?? selected?.checks[0];
  function choose(r: ReviewRecord) {
    setId(r.id);
    setAdd(false);
    setPillar(
      (r.checks.find((c) => c.status === "pending") ?? r.checks[0])?.pillar ??
        "identity",
    );
  }
  return (
    <>
      <Title
        tag={employee ? "Admin / Employee intake" : "Society / Membership"}
        title={employee ? "Employee verification" : "Verification desk"}
        sub={
          employee
            ? "Manage employee records and independently review identity, qualifications and background clearance."
            : "Review evidence before admitting a worker to the cooperative."
        }
      />
      <div className="cols">
        <Panel
          label={list.length + " records"}
          title={employee ? "Employee queue" : "Membership applications"}
        >
          <Field label={employee ? "Find an employee" : "Find an applicant"}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, trade or reference"
            />
          </Field>
          <div className="tabs">
            {["all", "pending", "verified"].map((s) => (
              <button
                key={s}
                aria-pressed={filter === s}
                onClick={() => setFilter(s)}
              >
                {s === "all"
                  ? "All"
                  : s === "pending"
                    ? "Pending checks"
                    : "Fully verified"}
              </button>
            ))}
          </div>
          {visible.map((r) => (
            <button
              key={r.id}
              className={
                "list-button " +
                (r.id === selected?.id && !add ? "selected" : "")
              }
              onClick={() => choose(r)}
            >
              <Row
                title={r.name}
                detail={r.trade}
                value={
                  pending(r)
                    ? pending(r) + " pending"
                    : employee
                      ? "Verified"
                      : r.state === "approved"
                        ? "Admitted"
                        : "Ready"
                }
              />
            </button>
          ))}
          {!visible.length && <Empty>No matching records.</Empty>}
          <Actions>
            {employee && (
              <Action primary onClick={() => setAdd(true)}>
                Add an employee
              </Action>
            )}
            <Go
              to={employee ? "/society/verification" : "/employee-verification"}
            >
              {employee
                ? "Membership applications"
                : "Employee intake and checks"}
            </Go>
          </Actions>
        </Panel>
        <div className="stack">
          {add && employee ? (
            <Panel title="Employee intake">
              <Form
                onSubmit={async (v) => {
                  const r = await act("employee", v);
                  if (r?.id) {
                    setId(r.id);
                    setFilter("all");
                    setQ("");
                    setPillar("identity");
                    setAdd(false);
                  }
                }}
              >
                <Field label="Employee name">
                  <input name="name" required maxLength={150} />
                </Field>
                <Field label="Role or trade">
                  <input name="trade" required maxLength={150} />
                </Field>
                <Field label="Local hub">
                  <input name="hub" maxLength={150} />
                </Field>
                <Field label="Years of experience">
                  <input
                    name="years"
                    type="number"
                    min="0"
                    max="65"
                    defaultValue="0"
                    required
                  />
                </Field>
                <Actions>
                  <Action primary type="submit" disabled={busy}>
                    Save employee
                  </Action>
                  <Action onClick={() => setAdd(false)}>Cancel</Action>
                </Actions>
              </Form>
            </Panel>
          ) : (
            selected && (
              <>
                <Panel
                  label={selected.code ?? "Application record"}
                  title={selected.name}
                >
                  <p>
                    {selected.trade} · {selected.hub ?? selected.society} ·{" "}
                    {selected.years} years
                  </p>
                  {selected.state && <Pill value={selected.state} />}
                  <div className="tabs">
                    {selected.checks.map((c) => (
                      <button
                        aria-pressed={c.pillar === check?.pillar}
                        key={c.pillar}
                        onClick={() => setPillar(c.pillar)}
                      >
                        {c.pillar}
                      </button>
                    ))}
                  </div>
                  {check && (
                    <>
                      <Row
                        title={check.evidence ?? "Evidence pending"}
                        detail={
                          check.pillar +
                          " evidence" +
                          (!check.file && check.evidence
                            ? " · sample record"
                            : "")
                        }
                        value={<Pill value={check.status} />}
                      />
                      {check.file && (
                        <a className="text-link" href={check.file}>
                          Download private evidence
                        </a>
                      )}
                      {(employee || selected.state !== "approved") && (
                        <Form
                          key={selected.id + check.pillar}
                          onSubmit={async (v, f) => {
                            const r = await act("verify", {
                              kind,
                              id: selected.id,
                              op: "check",
                              pillar: check.pillar,
                              ...v,
                            });
                            if (r) {
                              f.reset();
                              const next = selected.checks.find(
                                (c) =>
                                  c.pillar !== check.pillar &&
                                  c.status === "pending",
                              );
                              if (v.status === "approved" && next)
                                setPillar(next.pillar);
                            }
                          }}
                        >
                          <Field label="Check outcome">
                            <select name="status" defaultValue="approved">
                              <option value="approved">Verify evidence</option>
                              <option value="rejected">Reject evidence</option>
                              <option value="pending">Return to pending</option>
                            </select>
                          </Field>
                          <Field label="Review note">
                            <input name="note" maxLength={1000} />
                          </Field>
                          <Action primary type="submit" disabled={busy}>
                            Save check decision
                          </Action>
                        </Form>
                      )}
                    </>
                  )}
                  {(employee || selected.state !== "approved") && (
                    <Evidence
                      entry={selected}
                      kind={kind}
                      act={act}
                      busy={busy}
                    />
                  )}
                </Panel>
                {!employee && selected.state !== "approved" && (
                  <Panel title="Membership decision">
                    <Form
                      onSubmit={(v) =>
                        act("verify", { kind, id: selected.id, ...v })
                      }
                    >
                      <Field label="Decision">
                        <select
                          name="op"
                          defaultValue={
                            pending(selected) ? "information" : "approve"
                          }
                        >
                          <option
                            value="approve"
                            disabled={pending(selected) > 0}
                          >
                            Approve membership
                          </option>
                          <option value="information">
                            Request further information
                          </option>
                          <option value="reject">Reject application</option>
                        </select>
                      </Field>
                      <Field label="Reason">
                        <input name="note" required maxLength={1000} />
                      </Field>
                      <Action type="submit" disabled={busy}>
                        Confirm membership decision
                      </Action>
                    </Form>
                  </Panel>
                )}
                <Panel title="Audit history">
                  {selected.audit.map((a, i) => (
                    <Row
                      key={i}
                      title={a.action}
                      detail={a.note}
                      value={timeLabel(a.at)}
                    />
                  ))}
                  <Form
                    onSubmit={async (v, f) => {
                      if (
                        await act("verify", {
                          id: selected.id,
                          kind,
                          op: "note",
                          ...v,
                        })
                      )
                        f.reset();
                    }}
                  >
                    <Field label="Add an audit note">
                      <input name="note" required maxLength={1000} />
                    </Field>
                    <Action type="submit" disabled={busy}>
                      Save note
                    </Action>
                  </Form>
                </Panel>
              </>
            )
          )}
        </div>
      </div>
    </>
  );
}
export function Allocation({ data, act, busy }: ViewProps) {
  const params = useSearchParams(),
    [id, setId] = useState(params.get("id") ?? ""),
    [filter, setFilter] = useState("queue");
  const list = data.bookings.filter(
    (b) =>
      filter === "all" ||
      ["matching", "requested", "offered"].includes(b.status),
  );
  const b =
    list.find((b) => b.id === id) ??
    list.find(
      (b) => ["requested", "matching"].includes(b.status) && !b.escalated,
    ) ??
    list[0];
  const candidates = b ? (data.matches?.[b.id] ?? []) : [];
  return (
    <>
      <Title
        tag="Society / Dispatch"
        title="Job allocation"
        sub="Review the match and send an offer. The worker decides whether to accept."
      />
      <div className="cols">
        <div className="stack">
          <Panel title="Dispatch queue">
            <div className="tabs">
              <button
                aria-pressed={filter === "queue"}
                onClick={() => setFilter("queue")}
              >
                Needs attention
              </button>
              <button
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All requests
              </button>
            </div>
            {list.map((r) => (
              <button
                className={"list-button " + (r.id === b?.id ? "selected" : "")}
                key={r.id}
                onClick={() => setId(r.id)}
              >
                <Row
                  title={r.notes || r.service}
                  detail={r.code + " · " + r.address}
                  value={r.escalated ? "Escalated" : stage(r)}
                />
              </button>
            ))}
            {!list.length && <Empty>The queue is clear.</Empty>}
            <Go to="/society/geo-dispatch">Search nearby workers</Go>
          </Panel>
        </div>
        {b && (
          <div className="stack">
            <Panel label={b.code} title={b.notes || b.service}>
              <Row title="Required skill" value={b.trade} />
              <Row title="Visit window" value={timeLabel(b.scheduled)} />
              <Row
                title="Worker pay"
                detail="Labour and travel"
                value={money(Math.round(b.base * 0.8 * 100) / 100 + b.travel)}
              />
              {b.offers.map((o) => (
                <Row
                  title={o.name}
                  key={o.id}
                  value={<Pill value={o.status} />}
                />
              ))}
              <VisitThread b={b} act={act} busy={busy} />
            </Panel>
            {["requested", "matching"].includes(b.status) && (
              <Panel title="Suggested matches">
                {candidates.length ? (
                  candidates.map((w) => (
                    <div key={w.id}>
                      <Row
                        title={w.name}
                        detail={
                          w.trade +
                          " · verified · " +
                          w.rating +
                          " / 5 · match " +
                          w.score +
                          "/100"
                        }
                        value={w.distance == null ? w.city : w.distance + " km"}
                      />
                      <Action
                        primary
                        disabled={busy}
                        onClick={() =>
                          act("allocate", { id: b.id, worker: w.id })
                        }
                      >
                        Send offer to {w.name.split(" ")[0]}
                      </Action>
                    </div>
                  ))
                ) : (
                  <Empty>
                    No eligible society worker is available. You can escalate
                    this request.
                  </Empty>
                )}
                {!b.escalated && (
                  <Form
                    onSubmit={(v) =>
                      act("allocate", { id: b.id, operation: "escalate", ...v })
                    }
                  >
                    <Field label="Escalation reason">
                      <input name="reason" required />
                    </Field>
                    <Action type="submit" disabled={busy}>
                      Escalate to federation
                    </Action>
                  </Form>
                )}
              </Panel>
            )}
          </div>
        )}
      </div>
    </>
  );
}
export function Cases({ data, act, busy }: ViewProps) {
  const paid = data.bookings.filter((b) => b.payment?.status === "paid");
  return (
    <>
      <Title tag="Society / Member support" title="Support and welfare cases" />
      <div className="cols">
        <Panel title="Booking complaints">
          {data.cases?.length ? (
            data.cases.map((c) => (
              <div key={c.id}>
                <Row
                  title={c.code + " · " + c.category}
                  detail={c.description}
                  value={<Pill value={c.status} />}
                />
                {c.resolution ? (
                  <p>{c.resolution}</p>
                ) : (
                  <Form onSubmit={(v) => act("resolve", { id: c.id, ...v })}>
                    <Field label="Resolution">
                      <textarea name="note" required />
                    </Field>
                    <Action type="submit" disabled={busy}>
                      Resolve case
                    </Action>
                  </Form>
                )}
              </div>
            ))
          ) : (
            <Empty>No booking complaints.</Empty>
          )}
        </Panel>
        <Panel title="Benefit requests">
          {data.claims?.length ? (
            data.claims.map((c) => (
              <div key={c.id}>
                <Row
                  title={c.name + " · " + c.type}
                  detail={c.reason}
                  value={money(c.amount)}
                />
                {c.status === "pending" ? (
                  <Actions>
                    {["approved", "rejected"].map((s) => (
                      <Action
                        key={s}
                        disabled={busy}
                        onClick={() =>
                          act("reviewClaim", { id: c.id, status: s })
                        }
                      >
                        {s === "approved"
                          ? "Approve benefit"
                          : "Reject request"}
                      </Action>
                    ))}
                  </Actions>
                ) : (
                  <Pill value={c.status} />
                )}
              </div>
            ))
          ) : (
            <Empty>No benefit requests to review.</Empty>
          )}
        </Panel>
      </div>
      {paid.length > 0 && (
        <Panel title="Refund a settled visit">
          <Form onSubmit={(v) => act("refund", v)}>
            <Field label="Settled payment">
              <select name="id">
                {paid.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} · {money(b.total)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Refund reason">
              <input name="reason" required />
            </Field>
            <Action type="submit" disabled={busy}>
              Confirm full test refund
            </Action>
          </Form>
        </Panel>
      )}
    </>
  );
}
