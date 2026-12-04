"use client";
import { useState } from "react";
import { VisitRoute, VisitThread } from "./Visit";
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
  tradeIcon,
} from "./ui";
import {
  amounts,
  money,
  picked,
  readable,
  stage,
  timeLabel,
  type Booking,
  type Catalogue,
  type User,
  type Act,
  type ViewProps,
} from "./model";
const path = (name: string, b?: Booking) =>
  "/customer/" + name + (b ? "?id=" + b.id : "");
export function CustomerDashboard({ data }: ViewProps) {
  const b = picked(data.bookings, null);
  return (
    <>
      <Title
        tag={data.user.name + " / Customer workspace"}
        title="Customer dashboard"
      />
      {b ? (
        <div className="cols">
          <Panel
            tone="dark"
            label={"Active visit / " + b.code}
            title={
              b.status === "worker_on_the_way" && !b.arrived_at
                ? "Your " +
                  (b.trade === "Electrical" ? "electrician" : "worker") +
                  " is on the way."
                : stage(b)
            }
          >
            {b.code === "HG-8819" &&
            b.status === "worker_on_the_way" &&
            !b.arrived_at ? (
              <Metric value="12 min" caption="sample arrival estimate" />
            ) : (
              <Metric value={money(b.total)} caption="visit estimate" />
            )}
            <p>
              {b.worker ?? "Awaiting worker consent"} · {b.address}
            </p>
            <Go to={path("tracking", b)}>Track this visit</Go>
          </Panel>
          <Panel label="Visit details" title={b.notes || b.service}>
            <Row
              icon="clock"
              title={timeLabel(b.scheduled)}
              detail="Requested visit time"
            />
            <Row
              title="Visit estimate"
              detail="Includes travel and tax"
              value={money(b.total)}
            />
            <Go to={path("payment", b)}>See estimated charges</Go>
          </Panel>
        </div>
      ) : (
        <Panel tone="dark" title="Book your first visit">
          <p>Find a local trade and choose a time that works for you.</p>
          <Go to="/customer/home">Find a worker</Go>
        </Panel>
      )}
      <Panel title="Book a service">
        <Actions>
          {["Electrical", "Plumbing", "Cooling"].map((t) => (
            <Go key={t} to={"/customer/home?trade=" + t}>
              {t}
            </Go>
          ))}
          <Go primary to="/customer/home">
            All services
          </Go>
        </Actions>
        <Go to="/customer/home?view=map">Find workers on the map</Go>
      </Panel>
      <Actions>
        <Go to="/customer/home">View worker credentials</Go>
        <Go to="/customer/support">Get booking help</Go>
      </Actions>
    </>
  );
}
export function Discovery({
  catalogue,
  user,
  act,
  busy,
}: {
  catalogue: Catalogue;
  user: User | null;
  act: Act;
  busy: boolean;
}) {
  const params = useSearchParams(),
    router = useRouter(),
    [trade, setTrade] = useState(params.get("trade") ?? ""),
    [q, setQ] = useState(""),
    [view, setView] = useState(params.get("view") ?? "list"),
    [wid, setWid] = useState(params.get("worker") ?? ""),
    [booking, setBooking] = useState(params.get("book") === "1");
  const all = catalogue.workers.filter((w) => !w.geo_skill),
    matches = all.filter(
      (w) =>
        (!trade || w.skill === trade) &&
        [w.name, w.trade, w.city, w.locality]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
  const worker = matches.find((w) => w.id === wid) ?? matches[0],
    srv =
      catalogue.services.find((s) => s.trade === (trade || worker?.skill)) ??
      catalogue.services[0];
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
      null,
    ),
    [locMsg, setLocMsg] = useState("");
  const canOffer =
    worker?.verification === "approved" && worker.availability === "available";
  const back =
    "/customer/home?" +
    new URLSearchParams({
      trade: srv?.trade ?? "",
      book: "1",
      ...(worker ? { worker: worker.id } : {}),
    });
  return (
    <>
      <Title
        tag="Customer / Service directory"
        title="Find a worker"
        sub="Compare local workers by trade, distance and hourly rate."
      />
      <div className="cols">
        <Panel title={booking ? "Review your visit" : "Search the directory"}>
          {booking && srv ? (
            <>
              <Row
                title={srv.name}
                detail={canOffer ? worker.name : "Society allocation"}
                value={money(srv.base)}
              />
              <Row
                title="Estimated total"
                detail="Includes travel and illustrative tax"
                value={money(
                  amounts({
                    base: srv.base,
                    travel: Math.round(srv.base * 0.1 * 100) / 100,
                  }).total,
                )}
              />
              {user?.role === "customer" ? (
                <Form
                  onSubmit={async (f) => {
                    const r = await act("book", {
                      ...f,
                      when: new Date(f.when).toISOString(),
                      service: srv.id,
                      worker: canOffer ? worker.id : null,
                      location,
                    });
                    if (r?.id) router.push("/customer/tracking?id=" + r.id);
                  }}
                >
                  <Field label="Service address">
                    <input
                      required
                      name="address"
                      maxLength={255}
                      autoComplete="street-address"
                      placeholder="House number, street and locality"
                    />
                  </Field>
                  <div className="form-grid">
                    <Field label="City">
                      <input
                        name="city"
                        defaultValue={worker?.city ?? "Bengaluru"}
                        required
                      />
                    </Field>
                    <Field label="Visit date and time">
                      <input required type="datetime-local" name="when" />
                    </Field>
                  </div>
                  <Field label="Urgency">
                    <select name="urgency">
                      <option value="normal">Standard</option>
                      <option value="high">High priority</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </Field>
                  <Action
                    onClick={() => {
                      if (!navigator.geolocation) {
                        setLocMsg("Location unavailable.");
                        return;
                      }
                      navigator.geolocation.getCurrentPosition(
                        (p) => {
                          setLocation({
                            lat: p.coords.latitude,
                            lng: p.coords.longitude,
                          });
                          setLocMsg("Pickup point added.");
                        },
                        () =>
                          setLocMsg(
                            "Enter your address to continue without a pickup point.",
                          ),
                      );
                    }}
                  >
                    Use my current pickup location
                  </Action>
                  {locMsg && <small role="status">{locMsg}</small>}
                  <Field label="Work requested">
                    <textarea
                      name="notes"
                      maxLength={1000}
                      placeholder="What should the worker know about the visit?"
                    />
                  </Field>
                  <Action primary type="submit" disabled={busy}>
                    Confirm booking
                  </Action>
                </Form>
              ) : (
                <Go
                  primary
                  to={
                    "/workspaces?role=customer&next=" + encodeURIComponent(back)
                  }
                >
                  Continue as a customer
                </Go>
              )}
              <Action onClick={() => setBooking(false)}>
                Back to directory
              </Action>
            </>
          ) : (
            <>
              <Field label="Search workers">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Worker, trade or locality"
                />
              </Field>
              <Field label="Trade">
                <select
                  value={trade}
                  onChange={(e) => {
                    setTrade(e.target.value);
                    setWid("");
                  }}
                >
                  <option value="">All trades</option>
                  {catalogue.services
                    .filter((s) => s.trade !== "Caregiving")
                    .map((s) => (
                      <option key={s.id}>{s.trade}</option>
                    ))}
                </select>
              </Field>
              <div className="tabs">
                {["list", "map", "services"].map((v) => (
                  <button
                    key={v}
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                  >
                    {v === "list"
                      ? "Nearby workers"
                      : v === "map"
                        ? "Browse map"
                        : "All services"}
                  </button>
                ))}
              </div>
              {view === "services" ? (
                catalogue.services
                  .filter((s) => s.trade !== "Caregiving")
                  .map((s) => (
                    <button
                      className="list-button"
                      key={s.id}
                      onClick={() => {
                        setTrade(s.trade);
                        setQ("");
                        setView("list");
                        setBooking(true);
                      }}
                    >
                      <Row
                        icon={tradeIcon[s.trade]}
                        title={s.name}
                        detail={s.description}
                        value={money(s.rate) + "/h"}
                      />
                    </button>
                  ))
              ) : (
                <>
                  {view === "map" && (
                    <>
                      <div
                        className="schematic directory-map"
                        aria-label="Illustrative worker locations"
                      >
                        {matches.map((w, i) => (
                          <button
                            type="button"
                            key={w.id}
                            className="pin"
                            aria-label={"Select " + w.name}
                            style={{
                              left: ([38, 62, 32, 74, 45][i] ?? 50) + "%",
                              top: ([42, 35, 68, 65, 78][i] ?? 50) + "%",
                            }}
                            onClick={() => setWid(w.id)}
                          >
                            {w.name.split(" ")[0]}
                          </button>
                        ))}
                      </div>
                      <small>
                        Illustrative directory map. Distances are measured from
                        each local society.
                      </small>
                    </>
                  )}
                  {matches.map((w) => (
                    <button
                      className={
                        "list-button " + (worker?.id === w.id ? "selected" : "")
                      }
                      key={w.id}
                      onClick={() => setWid(w.id)}
                    >
                      <Row
                        title={w.name}
                        detail={
                          w.skill +
                          " · " +
                          w.city +
                          " · " +
                          w.distance +
                          " km · " +
                          w.rating +
                          " / 5"
                        }
                        value={money(w.rate) + "/h"}
                      />
                    </button>
                  ))}
                  {!matches.length && (
                    <Empty>
                      No matching worker is listed. Your society can still
                      review a service request.
                    </Empty>
                  )}
                  <Action primary onClick={() => setBooking(true)}>
                    Review {srv?.trade.toLowerCase()} visit
                  </Action>
                </>
              )}
            </>
          )}
        </Panel>
        <div className="stack">
          {worker ? (
            <Panel
              label={"Selected " + worker.skill.toLowerCase() + " worker"}
              title={worker.name}
            >
              <Pill value={worker.verification} />
              {worker.verification !== "approved" && (
                <p>
                  Trade qualification is pending committee review. The society
                  can match this visit to another verified worker.
                </p>
              )}
              <Row
                title="Experience"
                detail={worker.trade}
                value={worker.years + " years"}
              />
              <Row
                title="Completed jobs"
                detail={worker.society}
                value={worker.jobs}
              />
              <Row title="Availability" value={readable(worker.availability)} />
              {worker.verification === "approved" && (
                <Go to={"/verify/" + worker.passport}>View skill passport</Go>
              )}
            </Panel>
          ) : (
            <Panel title="Society allocation">
              <p>
                Your society checks skills and availability before offering the
                visit to a worker.
              </p>
            </Panel>
          )}
          {srv && (
            <Panel tone="sand" label="Service estimate">
              <Row
                title={srv.name}
                detail="Hourly rate from"
                value={money(srv.rate)}
              />
              <p>{srv.description}</p>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
function SelectBooking({
  rows,
  b,
  page,
}: {
  rows: Booking[];
  b: Booking;
  page: string;
}) {
  const router = useRouter();
  return (
    <Field label="Choose a booking">
      <select
        value={b.id}
        onChange={(e) =>
          router.push("/customer/" + page + "?id=" + e.target.value)
        }
      >
        {rows.map((x) => (
          <option key={x.id} value={x.id}>
            {x.code} · {x.trade} · {stage(x)}
          </option>
        ))}
      </select>
    </Field>
  );
}
export function Tracking({ data, act, busy }: ViewProps) {
  const b = picked(data.bookings, useSearchParams().get("id"));
  if (!b)
    return (
      <>
        <Title title="Your bookings" />
        <Panel title="No bookings yet">
          <Go primary to="/customer/home">
            Find a worker
          </Go>
        </Panel>
      </>
    );
  const elapsed = b.signal ? Date.now() - new Date(b.signal.seen).getTime() : 0;
  return (
    <>
      <Title
        tag={"Booking / " + b.code}
        title={stage(b)}
        sub={b.service + " · " + b.city}
      />
      <div className="cols">
        <div className="stack">
          <Panel>
            <SelectBooking rows={data.bookings} b={b} page="tracking" />
            <Row
              title={b.notes || b.service}
              detail={b.address}
              value={<Pill value={b.status} />}
            />
            <Row title="Requested visit" value={timeLabel(b.scheduled)} />
            <Row
              title="Assigned worker"
              value={b.worker ?? "Awaiting a match"}
            />
            <Go primary to={path("payment", b)}>
              View booking charges
            </Go>
          </Panel>
          <Panel title="Full booking timeline">
            <ol className="timeline">
              {b.history.map((h, i) => (
                <li key={i}>
                  <strong>{h.note || readable(h.status)}</strong>
                  <small>{timeLabel(h.at)}</small>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="stack">
          <Panel tone="sand" title="Route and contacts">
            <Row
              icon="zap"
              title={b.worker ?? "Local dispatch office"}
              detail={b.society}
            />
            {b.signal ? (
              <Row
                title={
                  elapsed > 3500 ? "Last known location" : "Location shared"
                }
                detail={timeLabel(b.signal.seen)}
                value={b.signal.lat.toFixed(4) + ", " + b.signal.lng.toFixed(4)}
              />
            ) : (
              <p>
                {b.arrived_at
                  ? "The worker has arrived. Location sharing has ended."
                  : "A location appears here when the assigned worker shares it on the way."}
              </p>
            )}
            <VisitRoute b={b} />
            <VisitThread b={b} act={act} busy={busy} />
            {b.contact && (
              <Actions>
                <a className="btn" href={"tel:" + b.contact}>
                  Call worker
                </a>
                <a className="btn" href={"sms:" + b.contact}>
                  Text worker
                </a>
              </Actions>
            )}
            {b.society_phone && (
              <a className="btn" href={"tel:" + b.society_phone}>
                Call society desk
              </a>
            )}
            {b.passport && (
              <Go to={"/verify/" + b.passport}>View skill passport</Go>
            )}
            <Go to={path("support", b)}>Get booking help</Go>
          </Panel>
          {["requested", "matching", "offered", "confirmed"].includes(
            b.status,
          ) && (
            <Panel>
              <details className="details">
                <summary>Cancel this booking</summary>
                <Form onSubmit={(v) => act("cancel", { id: b.id, ...v })}>
                  <Field label="Reason for cancellation">
                    <input required name="reason" maxLength={500} />
                  </Field>
                  <Action type="submit" disabled={busy}>
                    Confirm cancellation
                  </Action>
                </Form>
              </details>
            </Panel>
          )}
          {b.status === "completed" && (
            <Panel title="Rate the visit">
              {b.review ? (
                <Row
                  title={b.review.rating + " / 5"}
                  detail={b.review.comment}
                />
              ) : (
                <Form onSubmit={(v) => act("review", { ...v, id: b.id })}>
                  <Field label="Rating">
                    <select name="rating">
                      {[5, 4, 3, 2, 1].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Feedback">
                    <textarea name="comment" maxLength={800} />
                  </Field>
                  <Action type="submit" disabled={busy}>
                    Submit review
                  </Action>
                </Form>
              )}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
export function Payment({ data, act, busy }: ViewProps) {
  const params = useSearchParams(),
    b = picked(data.bookings, params.get("id"));
  const [method, setMethod] = useState("upi");
  if (!b)
    return (
      <>
        <Title title="Payment breakdown" />
        <Empty>Your booking charges will appear here.</Empty>
        <Go to="/customer/home">Book a service</Go>
      </>
    );
  const a = amounts(b);
  return (
    <>
      <Title
        tag={b.code}
        title={b.payment ? "Your receipt" : "Payment breakdown"}
        sub="Review the service allocation, travel and tax. This is an illustrative cooperative rate."
      />
      <div className="cols">
        <Panel title="Service allocation">
          <Row
            title="Worker labour"
            detail="80% of service base"
            value={money(a.worker)}
          />
          <Row
            title="Society operations"
            detail="10% of service base"
            value={money(a.coop)}
          />
          <Row
            title="Worker welfare"
            detail="6% of service base"
            value={money(a.welfare)}
          />
          <Row
            title="Platform upkeep"
            detail="4% of service base"
            value={money(a.platform)}
          />
          <Row
            title="Travel allowance"
            detail="Paid to worker"
            value={money(b.travel)}
          />
          <Row
            title="Tax"
            detail="Illustrative rate on service base"
            value={money(a.tax)}
          />
          <Row title="Total payable" value={money(a.total)} />
        </Panel>
        <div className="stack">
          <Panel
            tone="dark"
            label={b.payment ? "Invoice / " + b.payment.code : "Total payable"}
          >
            <Metric
              value={money(b.total)}
              caption={
                b.payment
                  ? readable(b.payment.status)
                  : "including travel and tax"
              }
            />
            {b.payment ? (
              <>
                <p>
                  {b.payment.method.toUpperCase()} · {timeLabel(b.payment.at)} ·
                  Simulated payment
                </p>
                <Action onClick={() => window.print()}>
                  Print or save receipt
                </Action>
              </>
            ) : (
              <>
                <p>
                  The local payment simulator records a receipt and credits the
                  worker’s ledger. It uses no banking credentials.
                </p>
                {b.status === "completed" ? (
                  <>
                    <Field label="Payment method">
                      <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                      >
                        {["upi", "card", "wallet"].map((x) => (
                          <option key={x} value={x}>
                            {x.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Action
                      disabled={busy}
                      onClick={() => act("pay", { id: b.id, method })}
                    >
                      Pay {money(b.total)} with {method.toUpperCase()}
                    </Action>
                  </>
                ) : (
                  <p>
                    Payment opens when the worker marks this visit complete.
                  </p>
                )}
              </>
            )}
          </Panel>
          <Panel>
            <SelectBooking rows={data.bookings} b={b} page="payment" />
            <Go to={path("tracking", b)}>Back to booking</Go>
          </Panel>
        </div>
      </div>
    </>
  );
}
export function Support({ data, act, busy }: ViewProps) {
  const id = useSearchParams().get("id");
  return (
    <>
      <Title
        tag="Customer / Support"
        title="Booking support"
        sub="Send a booking issue to your society and follow its resolution."
      />
      <div className="cols">
        <Panel title="Open a case">
          {data.bookings.length ? (
            <Form
              onSubmit={async (v, f) => {
                if (await act("complaint", v)) f.reset();
              }}
            >
              <Field label="Booking">
                <select name="id" defaultValue={id ?? data.bookings[0].id}>
                  {data.bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} · {b.trade}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Issue">
                <select name="category">
                  {["Booking", "Payment", "Service quality", "Safety"].map(
                    (s) => (
                      <option key={s}>{s}</option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="What happened?">
                <textarea name="description" required maxLength={2000} />
              </Field>
              <Action primary type="submit" disabled={busy}>
                Submit case
              </Action>
            </Form>
          ) : (
            <Empty>Book a visit first to open a case.</Empty>
          )}
        </Panel>
        <Panel title="Your cases">
          {(data.cases ?? []).map((c) => (
            <Row
              key={c.id}
              title={c.category + " · " + c.code}
              detail={
                c.description + (c.resolution ? " · " + c.resolution : "")
              }
              value={<Pill value={c.status} />}
            />
          ))}
          {!data.cases?.length && <Empty>You have no open cases.</Empty>}
        </Panel>
      </div>
    </>
  );
}
