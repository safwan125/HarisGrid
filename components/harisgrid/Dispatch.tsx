"use client";
import { VisitRoute } from "./Visit";
import { useEffect, useState } from "react";
import {
  Action,
  Actions,
  Empty,
  Field,
  Go,
  Panel,
  Pill,
  Row,
  Title,
} from "./ui";
import { api, stage, timeLabel, type ViewProps } from "./model";
type Nearby = {
  id: string;
  code: string;
  name: string;
  skill: string;
  metres: number;
  lat: number;
  lng: number;
  reason: string;
  rating: number;
};
const center = { lat: 31.2585, lng: 75.7075 },
  vertical = 0.1,
  horizontal = 0.17;
export default function Dispatch({ data, act, busy }: ViewProps) {
  const [lat, setLat] = useState(String(center.lat)),
    [lng, setLng] = useState(String(center.lng)),
    [radius, setRadius] = useState(10),
    [skill, setSkill] = useState("electrician"),
    [mode, setMode] = useState("standard"),
    [result, setResult] = useState<{
      shortlist: Nearby[];
      inspected: Nearby[];
    } | null>(null),
    [error, setError] = useState(""),
    [selected, setSelected] = useState(""),
    [revision, setRevision] = useState(0);
  useEffect(() => {
    let live = true;
    setResult(null);
    setError("");
    const t = setTimeout(() => {
      api<{ shortlist: Nearby[]; inspected: Nearby[] }>(
        "/api/geo?" +
          new URLSearchParams({ lat, lng, radius: String(radius), skill }),
      )
        .then((v) => {
          if (live) setResult(v);
        })
        .catch((e) => {
          if (live) setError(e.message);
        });
    }, 180);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [lat, lng, radius, skill, revision, data.bookings]);
  const records = data.bookings.filter((b) => b.dispatch_mode),
    current = records.find((b) => b.id === selected) ?? records[0];
  const xy = (a: number, b: number) => ({
    left: ((b - center.lng) / horizontal + 0.5) * 100 + "%",
    top: (0.5 - (a - center.lat) / vertical) * 100 + "%",
  });
  function move(el: HTMLDivElement, x: number, y: number) {
    const r = el.getBoundingClientRect(),
      u = Math.max(0, Math.min(1, (x - r.left) / r.width)),
      v = Math.max(0, Math.min(1, (y - r.top) / r.height));
    setLat((center.lat + (0.5 - v) * vertical).toFixed(5));
    setLng((center.lng + (u - 0.5) * horizontal).toFixed(5));
  }
  return (
    <>
      <Title
        tag="Society / Phagwara"
        title="GeoDispatch"
        sub="Find verified, available workers within the service radius. Standard and emergency requests use the same eligibility checks."
      />
      <div className="cols">
        <div className="stack">
          <Panel title="Service request">
            <div
              className="schematic"
              style={{ touchAction: "pan-y" }}
              onPointerDown={(e) => {
                if (e.button === 0) {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  move(e.currentTarget, e.clientX, e.clientY);
                }
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  move(e.currentTarget, e.clientX, e.clientY);
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              aria-label="Schematic of Phagwara. Click or drag to place the service point."
            >
              {result?.shortlist.map((w, i) => (
                <span className="pin" key={w.id} style={xy(w.lat, w.lng)}>
                  {i + 1}
                </span>
              ))}
              <span
                className="pin"
                style={{
                  ...xy(Number(lat), Number(lng)),
                  background: "var(--green)",
                }}
              >
                Pickup
              </span>
            </div>
            <small>
              Click or drag the pickup point, or enter coordinates below. The
              map is schematic.
            </small>
            <div className="form-grid">
              <Field label="Latitude">
                <input
                  type="number"
                  step=".00001"
                  min="-90"
                  max="90"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                />
              </Field>
              <Field label="Longitude">
                <input
                  type="number"
                  step=".00001"
                  min="-180"
                  max="180"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                />
              </Field>
            </div>
            <Actions>
              <Action
                onClick={() => {
                  setLat(String(center.lat));
                  setLng(String(center.lng));
                }}
              >
                Use Phagwara centre
              </Action>
            </Actions>
            <Field label="Required skill">
              <select value={skill} onChange={(e) => setSkill(e.target.value)}>
                {[
                  "electrician",
                  "plumber",
                  "caregiver",
                  "cleaner",
                  "carpenter",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label={"Search radius · " + radius + " km"}>
              <input
                type="range"
                min="1"
                max="10"
                step=".5"
                value={radius}
                onChange={(e) => setRadius(+e.target.value)}
              />
            </Field>
          </Panel>
          <Panel title="Dispatch records">
            {records.length ? (
              <Field label="Dispatch request">
                <select
                  value={current?.id ?? ""}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  {records.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} · {b.dispatch_mode} · {stage(b)}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <Empty>No dispatches sent yet.</Empty>
            )}
            {current && (
              <>
                <Row
                  title={current.code}
                  detail={current.address}
                  value={<Pill value={current.status} />}
                />
                {current.offers.map((o) => (
                  <Row
                    key={o.id}
                    title={o.name}
                    value={<Pill value={o.status} />}
                  />
                ))}
                <p>
                  {current.arrived_at
                    ? "Worker arrived. Location sharing ended."
                    : current.signal
                      ? "Last known location " +
                        current.signal.lat.toFixed(4) +
                        ", " +
                        current.signal.lng.toFixed(4) +
                        " · " +
                        timeLabel(current.signal.seen)
                      : "The assigned worker can share their position while travelling."}
                </p>
                <VisitRoute b={current} />
                {data.user.demo && (
                  <Go to="/workspaces?role=worker">
                    Open a worker demo to respond
                  </Go>
                )}
              </>
            )}
          </Panel>
        </div>
        <div className="stack">
          <Panel tone="sand" title="Dispatch mode">
            <div className="tabs">
              {["standard", "emergency"].map((x) => (
                <button
                  key={x}
                  aria-pressed={mode === x}
                  onClick={() => setMode(x)}
                >
                  {x === "standard" ? "Standard" : "Emergency"}
                </button>
              ))}
            </div>
            <p>
              {mode === "standard"
                ? "Offer the visit to the nearest eligible worker."
                : "Notify up to three eligible workers. The first acceptance closes the other offers."}
            </p>
            <h3>Eligible workers</h3>
            {error ? (
              <p className="error" role="alert">
                {error}
              </p>
            ) : !result ? (
              <small role="status">Checking eligibility…</small>
            ) : result.shortlist.length ? (
              result.shortlist.map((w, i) => (
                <Row
                  key={w.id}
                  title={i + 1 + ". " + w.name}
                  detail={w.code + " · " + w.rating + " / 5"}
                  value={(w.metres / 1000).toFixed(2) + " km"}
                />
              ))
            ) : (
              <Empty>No eligible worker is inside this radius.</Empty>
            )}
            <Action
              primary
              disabled={busy || !result?.shortlist.length}
              onClick={async () => {
                const r = await act("dispatch", {
                  lat,
                  lng,
                  radius,
                  skill,
                  mode,
                });
                if (r?.id) {
                  setSelected(r.id);
                  setRevision((v) => v + 1);
                }
              }}
            >
              {mode === "standard"
                ? "Send nearest worker an offer"
                : "Send emergency offers"}
            </Action>
          </Panel>
          <Panel title="Eligibility checks">
            <details className="details">
              <summary>Inspect the workforce search</summary>
              {result?.inspected.map((w) => (
                <Row
                  key={w.code}
                  title={w.name}
                  detail={w.code + " · " + w.skill}
                  value={w.reason}
                />
              ))}
            </details>
          </Panel>
        </div>
      </div>
    </>
  );
}
