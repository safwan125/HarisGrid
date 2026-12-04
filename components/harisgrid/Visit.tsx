"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Action, Empty, Field, Form, Row } from "./ui";
import { api, timeLabel, type Act, type Booking } from "./model";
export function VisitThread({
  b,
  act,
  busy,
}: {
  b: Booking;
  act: Act;
  busy: boolean;
}) {
  return (
    <details className="details">
      <summary>Message the booking team</summary>
      <div className="stack">
        {b.messages?.map((m, i) => (
          <Row key={i} title={m.name} detail={m.body} value={timeLabel(m.at)} />
        ))}
        <Form
          onSubmit={async (v, f) => {
            if (await act("message", { id: b.id, ...v })) f.reset();
          }}
        >
          <Field
            label="Booking message"
            hint="Visible to the customer, assigned worker and society desk."
          >
            <textarea name="message" required maxLength={1200} />
          </Field>
          <Action type="submit" disabled={busy}>
            Send message
          </Action>
        </Form>
      </div>
    </details>
  );
}
type Route = {
  mode: string;
  metres?: number;
  minutes?: number;
  line?: number[][];
};
export function VisitRoute({ b }: { b: Booking }) {
  const [r, setR] = useState<Route | null>(null),
    [open, setOpen] = useState(false),
    [now, setNow] = useState(Date.now()),
    [issue, setIssue] = useState("");
  useEffect(() => {
    if (!open) return;
    let live = true;
    setIssue("");
    api<Route>("/api/routes/" + b.id)
      .then((x) => {
        if (live) setR(x);
      })
      .catch((e) => {
        if (live) setIssue(e.message);
      });
    const t = setInterval(() => setNow(Date.now()), 1500);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [open, b.id, b.signal?.seen, b.arrived_at, b.status]);
  let points = "";
  if (r?.line?.length) {
    const xs = r.line.map((p) => p[0]),
      ys = r.line.map((p) => p[1]),
      left = Math.min(...xs),
      top = Math.max(...ys),
      width = Math.max(0.00001, Math.max(...xs) - left),
      height = Math.max(0.00001, top - Math.min(...ys));
    points = r.line
      .map(
        ([x, y]) =>
          24 +
          ((x - left) / width) * 442 +
          "," +
          (22 + ((top - y) / height) * 224),
      )
      .join(" ");
  }
  return (
    <details
      className="details"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>View visit route</summary>
      <div className="stack">
        {issue ? (
          <p role="alert" className="error">
            {issue}
          </p>
        ) : r?.mode === "ended" ? (
          <p>Worker arrived. Location sharing has ended.</p>
        ) : r?.line ? (
          <>
            <svg
              viewBox="0 0 490 270"
              role="img"
              aria-label={
                r.mode === "road" ? "Road route" : "Straight-line route"
              }
              style={{
                width: "100%",
                background: "var(--sand)",
                borderRadius: 8,
              }}
            >
              <polyline
                points={points}
                fill="none"
                stroke="var(--copper)"
                strokeWidth="4"
                strokeDasharray={r.mode === "road" ? undefined : "8 5"}
              />
              {[points.split(" ")[0], points.split(" ").at(-1)!].map((p, i) => (
                <circle
                  key={i}
                  cx={p.split(",")[0]}
                  cy={p.split(",")[1]}
                  r="7"
                  fill={i ? "var(--green)" : "var(--cinnamon)"}
                />
              ))}
            </svg>
            <Row
              title={
                r.mode === "road" ? "Road route" : "Straight-line distance"
              }
              detail={
                r.mode === "road"
                  ? r.minutes + " min estimated travel"
                  : "Road ETA unavailable"
              }
              value={((r.metres ?? 0) / 1000).toFixed(2) + " km"}
            />
            {b.signal && (
              <small>
                {now - new Date(b.signal.seen).getTime() > 3500
                  ? "Last known position"
                  : "Position just updated"}{" "}
                · {timeLabel(b.signal.seen)}
              </small>
            )}
          </>
        ) : b.code === "HG-8819" ? (
          <>
            <Image
              unoptimized
              src="/icons/visit-route.svg"
              alt="Illustrative route from the society hub to Indiranagar"
              width="490"
              height="270"
              style={{ maxWidth: "100%", height: "auto" }}
            />
            <small>
              Sample route illustration. Live routing uses a shared worker
              position and a pickup point.
            </small>
          </>
        ) : (
          <Empty>
            {r
              ? "Waiting for a pickup point and a worker location."
              : "Checking the route…"}
          </Empty>
        )}
      </div>
    </details>
  );
}
