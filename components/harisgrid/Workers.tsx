"use client";
import Image from "next/image";
import { VisitThread } from "./Visit";
import { useEffect, useRef, useState } from "react";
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
  api,
  amounts,
  dateLabel,
  money,
  readable,
  stage,
  timeLabel,
  type Passport,
  type ViewProps,
  type Booking,
  type ReviewRecord,
  type Act,
} from "./model";
export function Evidence({
  entry,
  kind,
  act,
  busy,
}: {
  entry: ReviewRecord;
  kind: "membership" | "employee";
  act: Act;
  busy: boolean;
}) {
  const [fileError, setFileError] = useState("");
  return (
    <details className="details">
      <summary>Upload supporting evidence</summary>
      <Form
        onSubmit={async (v, f) => {
          const file = (f.elements.namedItem("document") as HTMLInputElement)
            .files?.[0];
          if (!file) return;
          if (file.size > 2097152) {
            setFileError("Choose a file under 2 MB.");
            return;
          }
          try {
            const contents = await new Promise<string>((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(String(r.result).split(",")[1]);
              r.onerror = () => reject(new Error("Could not read that file."));
              r.readAsDataURL(file);
            });
            const result = await act("evidence", {
              id: entry.id,
              kind,
              pillar: v.pillar,
              contents,
              name: file.name,
            });
            if (result) {
              f.reset();
              setFileError("");
            }
          } catch (e) {
            setFileError((e as Error).message);
          }
        }}
      >
        <Field label="Evidence for">
          <select name="pillar">
            {entry.checks.map((c) => (
              <option key={c.pillar}>{c.pillar}</option>
            ))}
          </select>
        </Field>
        <Field label="Private document" hint="PDF, PNG or JPEG, up to 2 MB.">
          <input
            type="file"
            name="document"
            accept="application/pdf,image/jpeg,image/png"
            required
          />
        </Field>
        <Action type="submit" disabled={busy}>
          Upload evidence
        </Action>
        {fileError && (
          <p role="alert" className="error">
            {fileError}
          </p>
        )}
      </Form>
    </details>
  );
}
function primaryJob(rows: Booking[]) {
  return (
    rows.find((b) => b.assignment === "offered") ??
    rows.find((b) =>
      ["accepted", "in_progress"].includes(b.assignment ?? ""),
    ) ??
    rows[0]
  );
}
export function WorkerDashboard({ data, act, busy }: ViewProps) {
  const w = data.profile!,
    b = primaryJob(data.bookings);
  return (
    <>
      <Title tag={w.city + " / " + w.name} title="Worker dashboard" />
      <div className="cols">
        {b ? (
          <Panel
            tone="dark"
            label={
              (b.assignment === "offered" ? "New offer" : "Your visit") +
              " / " +
              b.code
            }
            title={b.notes || b.service}
          >
            <Metric value={money(amounts(b).pay)} caption="take-home pay" />
            <p>
              {money(amounts(b).worker)} labour + {money(b.travel)} travel{" "}
              {b.distance != null ? " · " + b.distance + " km away" : ""}
            </p>
            <Go to={"/worker/home?id=" + b.id}>
              {b.assignment === "offered" ? "Review job offer" : "Open workday"}
            </Go>
          </Panel>
        ) : (
          <Panel tone="dark" title="Your workday is clear">
            <p>Your society will send eligible job offers here.</p>
            <Go to="/worker/home">View workday</Go>
          </Panel>
        )}
        <Panel title="Availability">
          <Pill value={w.availability} />
          <p>Pause new requests when you’re off duty.</p>
          <Actions>
            <Action
              disabled={busy}
              onClick={() =>
                act("availability", {
                  available: w.availability !== "available",
                })
              }
            >
              {w.availability === "available"
                ? "Pause offers"
                : "Accept new offers"}
            </Action>
            <Go to="/worker/passport">Open skill passport</Go>
          </Actions>
          <details className="details">
            <summary>Booking contact preferences</summary>
            <Form onSubmit={(v) => act("contact", v)}>
              <Field
                label="Phone shared with your confirmed customers"
                hint="Leave blank to use in-app messages only."
              >
                <input
                  type="tel"
                  name="phone"
                  defaultValue={w.booking_contact ?? ""}
                  maxLength={20}
                />
              </Field>
              <Action type="submit" disabled={busy}>
                Save contact preference
              </Action>
            </Form>
          </details>
        </Panel>
      </div>
      <Panel title="Your earnings">
        <Row
          title="Welfare wallet"
          detail="Cooperative member benefits"
          value={money(w.balance)}
        />
        <Actions>
          <Go primary to="/worker/earnings">
            View earnings and welfare
          </Go>
          <Go to="/worker/earnings#benefits">View benefit coverage</Go>
          <Go to="/worker/earnings#claim">Request welfare support</Go>
        </Actions>
      </Panel>
      {data.members?.length ? (
        <Panel title="Your membership application">
          <Pill value={data.members[0].state ?? "pending"} />
          {data.members[0].checks.map((c) => (
            <Row
              key={c.pillar}
              title={c.pillar}
              value={<Pill value={c.status} />}
            />
          ))}
          {data.members[0].state !== "approved" && (
            <Evidence
              entry={data.members[0]}
              kind="membership"
              act={act}
              busy={busy}
            />
          )}
        </Panel>
      ) : null}
    </>
  );
}
function Signals({ b, act, busy }: { b: Booking; act: Act; busy: boolean }) {
  const [sharing, setSharing] = useState(false),
    [msg, setMsg] = useState("");
  const pending = useRef<Promise<void> | null>(null);
  useEffect(() => {
    if (!sharing || !navigator.geolocation) return;
    let live = true,
      last = 0;
    const watch = navigator.geolocation.watchPosition(
      (position) => {
        if (!live || pending.current || Date.now() - last < 5000) return;
        last = Date.now();
        pending.current = api(
          "/api/actions/stage",
          "POST",
          {
            id: b.id,
            step: "location",
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          crypto.randomUUID(),
        )
          .then(() => {
            if (live)
              setMsg("Position shared at " + new Date().toLocaleTimeString());
          })
          .catch((err) => {
            if (live) {
              setMsg(err.message);
              setSharing(false);
            }
          })
          .finally(() => {
            pending.current = null;
          });
      },
      (err) => {
        if (live) {
          setMsg(
            err.code === 1
              ? "Location permission was declined."
              : "Signal unavailable. The team sees your last known position.",
          );
          if (err.code === 1) setSharing(false);
        }
      },
      { maximumAge: 5000, timeout: 15000 },
    );
    return () => {
      live = false;
      navigator.geolocation.clearWatch(watch);
    };
  }, [sharing, b.id]);
  return (
    <div className="stack">
      <Action
        disabled={busy}
        onClick={async () => {
          if (sharing) {
            setSharing(false);
            await pending.current;
            await act("stage", { id: b.id, step: "stop_location" });
            setMsg("Location sharing stopped.");
          } else if (navigator.geolocation) {
            setSharing(true);
            setMsg("Waiting for a location signal…");
          } else setMsg("Location sharing is unavailable in this browser.");
        }}
      >
        {sharing ? "Stop sharing location" : "Share live location"}
      </Action>
      <small>
        Optional while travelling. Keep this workday open to send updates.
        Sharing ends at arrival.
      </small>
      {msg && <small role="status">{msg}</small>}
    </div>
  );
}
export function Workday({ data, act, busy }: ViewProps) {
  const param = useSearchParams().get("id"),
    [selected, setSelected] = useState(param ?? "");
  const b =
      data.bookings.find((r) => r.id === selected) ?? primaryJob(data.bookings),
    w = data.profile!;
  return (
    <>
      <Title tag="Worker / Operations" title="Your workday" sub={w.society} />
      <div className="cols">
        <div className="stack">
          <Panel label="Work list" title="Offers and visits">
            {data.bookings.map((x) => (
              <button
                key={x.id}
                className={"list-button " + (x.id === b?.id ? "selected" : "")}
                onClick={() => setSelected(x.id)}
              >
                <Row
                  icon="briefcase"
                  title={x.notes || x.service}
                  detail={x.code + " · " + timeLabel(x.scheduled)}
                  value={
                    x.assignment === "offered"
                      ? "Offer"
                      : readable(x.assignment ?? x.status)
                  }
                />
              </button>
            ))}
            {!b && <Empty>New offers will appear here.</Empty>}
          </Panel>
          <Panel title="Member record">
            <Row
              title={w.name}
              detail={w.trade}
              value={<Pill value={w.verification} />}
            />
            <Row title="Completed jobs" value={w.jobs} />
            <Row title="Customer rating" value={w.rating + " / 5"} />
            <Actions>
              <Go to="/worker/passport">Open skill passport</Go>
              <Go to="/worker/earnings">Earnings and welfare</Go>
            </Actions>
          </Panel>
        </div>
        {b && (
          <Panel
            tone="dark"
            label={b.code + " / " + stage(b)}
            title={b.notes || b.service}
          >
            <Metric value={money(amounts(b).pay)} caption="take-home pay" />
            <p>
              Your pay includes {money(amounts(b).worker)} labour and{" "}
              {money(b.travel)} travel.
            </p>
            <Row title="Service area" value={b.address} />
            <Row title="Visit time" value={timeLabel(b.scheduled)} />
            <Actions>
              {b.assignment === "offered" && (
                <>
                  <Action
                    disabled={busy}
                    onClick={() => act("stage", { id: b.id, step: "accept" })}
                  >
                    Accept offer
                  </Action>
                  <Action
                    disabled={busy}
                    onClick={() => act("stage", { id: b.id, step: "decline" })}
                  >
                    Decline
                  </Action>
                </>
              )}
              {["accepted", "in_progress"].includes(b.assignment ?? "") && (
                <>
                  <Action
                    disabled={busy}
                    onClick={() =>
                      act("stage", {
                        id: b.id,
                        step:
                          b.status === "confirmed"
                            ? "travel"
                            : b.status === "in_progress"
                              ? "complete"
                              : b.arrived_at
                                ? "start"
                                : "arrive",
                      })
                    }
                  >
                    {b.status === "confirmed"
                      ? "Start travelling"
                      : b.status === "in_progress"
                        ? "Complete service"
                        : b.arrived_at
                          ? "Start service"
                          : "Mark arrival"}
                  </Action>
                  {b.status === "worker_on_the_way" && !b.arrived_at && (
                    <Signals b={b} act={act} busy={busy} />
                  )}
                </>
              )}
            </Actions>
            {["accepted", "in_progress", "completed"].includes(
              b.assignment ?? "",
            ) && <VisitThread b={b} act={act} busy={busy} />}{" "}
            {b.assignment === "offered" && (
              <small>Declining an offer carries no penalty.</small>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}
export function Earnings({ data, act, busy }: ViewProps) {
  const p = data.profile!,
    today = new Date().toISOString().slice(0, 10),
    o = p.opening_earnings,
    day = p.day_net + (o.asOf === today ? (o.day ?? 0) : 0),
    month =
      p.month_net +
      (o.asOf?.slice(0, 7) === today.slice(0, 7) ? (o.month ?? 0) : 0);
  return (
    <>
      <Title tag="Worker / Member benefits" title="Earnings and welfare" />
      <div className="cols">
        <div className="stack">
          <Panel tone="dark" label="Worker earnings">
            <Metric value={money(day)} caption="today" />
            <Row title="This month" value={money(month)} />
            <p>
              Completed work is credited when the customer settles the visit.
            </p>
          </Panel>
          <Panel title="Payment ledger">
            {data.ledger?.length ? (
              data.ledger.map((r, i) => (
                <Row
                  key={i}
                  title={r.description}
                  detail={timeLabel(r.created_at)}
                  value={(r.type === "debit" ? "−" : "+") + money(r.amount)}
                />
              ))
            ) : (
              <Empty>No new settlements recorded.</Empty>
            )}
          </Panel>
          <Panel title="Benefit coverage" id="benefits">
            <Row title="Welfare wallet" value={money(p.balance)} />
            <Row
              title="Health cover"
              value={money(p.benefits.healthInsuranceCover ?? 0)}
            />
            <Row
              title="Pension contribution"
              value={money(p.benefits.pensionFundContribution ?? 0)}
            />
            <Row
              title="Emergency relief"
              value={
                p.benefits.emergencyReliefEligible
                  ? "Eligible"
                  : "Subject to review"
              }
            />
          </Panel>
        </div>
        <div className="stack">
          <Panel title="Request welfare support" id="claim">
            <Form
              onSubmit={async (v, f) => {
                if (await act("claim", v)) f.reset();
              }}
            >
              <Field label="Benefit">
                <select name="type">
                  {[
                    "Health cover",
                    "Pension",
                    "Emergency relief",
                    "Training",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Amount requested (₹)">
                <input
                  name="amount"
                  type="number"
                  min="1"
                  max="1000000"
                  step=".01"
                  required
                />
              </Field>
              <Field label="Reason">
                <textarea name="reason" required maxLength={1500} />
              </Field>
              <Action primary type="submit" disabled={busy}>
                Submit benefit request
              </Action>
            </Form>
          </Panel>
          <Panel title="Your requests">
            {data.claims?.length ? (
              data.claims.map((c) => (
                <Row
                  key={c.id}
                  title={c.type}
                  detail={money(c.amount) + " · " + c.reason}
                  value={<Pill value={c.status} />}
                />
              ))
            ) : (
              <Empty>No benefit requests yet.</Empty>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
export function Credential({
  record,
  publicView = false,
}: {
  record: Passport;
  publicView?: boolean;
}) {
  const [shared, setShared] = useState("");
  useEffect(() => setShared(""), [record.passport]);
  const url = "/verify/" + encodeURIComponent(record.passport),
    verified = record.verification === "approved";
  return (
    <>
      <Title
        tag={
          publicView ? "HarisGrid / Public credential" : "Worker / Credentials"
        }
        title={publicView ? "Verified skill passport" : "Your skill passport"}
        sub="A portable record of society membership and verified trades."
      />
      <div className="cols">
        <div className="stack">
          <Panel label="Skill passport" title={record.name}>
            <Row
              icon="badge-check"
              title={record.trade + " · " + record.city}
              detail={record.society}
              value={<Pill value={record.verification} />}
            />
            {record.checks.map((c) => (
              <Row
                key={c.pillar}
                title={c.pillar[0].toUpperCase() + c.pillar.slice(1)}
                value={<Pill value={c.status} />}
              />
            ))}
            <Row
              title="Passport"
              detail={record.passport}
              value={
                record.valid_through
                  ? "Valid to " + dateLabel(record.valid_through)
                  : "Pending issue"
              }
            />
            <small>
              The public credential shows verification outcomes only.
            </small>
            {verified && (
              <Actions>
                {!publicView && <Go to={url}>Preview public view</Go>}
                <Action
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        window.location.origin + url,
                      );
                      setShared("Passport link copied.");
                    } catch {
                      setShared(window.location.origin + url);
                    }
                  }}
                >
                  Copy passport link
                </Action>
              </Actions>
            )}
            {shared && <small role="status">{shared}</small>}
          </Panel>
          <Panel title="Trade record">
            {record.skills.map((s, i) => (
              <Row key={i} title={s.name} detail={s.issuer} value="Verified" />
            ))}
            {!record.skills.length && (
              <Empty>Trade verification is pending.</Empty>
            )}
          </Panel>
        </div>
        <div className="stack">
          {verified && (
            <Panel label="Share passport" title="Verification QR">
              <Image
                unoptimized
                src={
                  "/api/passports/" +
                  encodeURIComponent(record.passport) +
                  "?qr=1"
                }
                width="176"
                height="176"
                alt={"QR code for " + record.name + "’s public skill passport"}
              />
              <small>
                Scan to open this passport. A phone needs network access to the
                server address.
              </small>
            </Panel>
          )}
          <Panel title="Training and work history">
            {record.training.map((t, i) => (
              <Row
                key={i}
                title={t.name}
                detail={t.provider}
                value={dateLabel(t.date)}
              />
            ))}
            <Row title="Completed jobs" value={record.jobs} />
            {record.feedback.map((r, i) => (
              <Row
                key={i}
                title={r.service || "Customer review"}
                detail={[r.comment, dateLabel(r.created_at)]
                  .filter(Boolean)
                  .join(" · ")}
                value={r.rating + " / 5"}
              />
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}
export function WorkerPassport(props: ViewProps) {
  return (
    <>
      <Credential record={props.data.credential!} />
      <Panel title="Training programmes">
        {props.data.training?.map((t) => (
          <Row
            key={t.id}
            title={t.title}
            detail={t.description}
            value={
              <Action
                disabled={props.busy || t.mine || t.enrolled >= t.capacity}
                onClick={() => props.act("enrol", { id: t.id })}
              >
                {t.mine ? "Enrolled" : "Enrol"}
              </Action>
            }
          />
        ))}
      </Panel>
    </>
  );
}
