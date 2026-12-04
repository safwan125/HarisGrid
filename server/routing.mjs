import { one } from "./database.mjs";
import { uuid, requireThat } from "./domain.mjs";
import { adminAccess } from "./reads.mjs";

export async function visitRoute(db, u, id) {
  const b = await one(
    db,
    `SELECT b.customer_id,b.society_id,b.status,b.arrived_at,a.worker_id,st_x(ad.location::geometry) AS dx,st_y(ad.location::geometry) AS dy,t.lng AS x,t.lat AS y,t.last_seen,
    ST_Distance(ad.location,ST_SetSRID(ST_MakePoint(t.lng,t.lat),4326)::geography,false) AS metres
    FROM bookings b JOIN addresses ad ON ad.id=b.service_address_id LEFT JOIN dispatch_tracking t ON t.booking_id=b.id
    LEFT JOIN booking_assignments a ON a.booking_id=b.id AND a.assignment_status IN ('accepted','in_progress','completed') WHERE b.id=$1`,
    [uuid(id)],
  );
  requireThat(b, "Visit not found.", 404);
  if (u.role === "admin") await adminAccess(db, u, b.society_id);
  else
    requireThat(
      u.id === b.customer_id || u.id === b.worker_id,
      "Choose a visit you participate in.",
      403,
    );
  if (b.arrived_at || ["completed", "cancelled"].includes(b.status))
    return { mode: "ended" };
  if (b.x == null || b.dx == null) return { mode: "waiting" };
  const fallback = {
    mode: "direct",
    metres: Math.round(b.metres),
    line: [
      [b.x, b.y],
      [b.dx, b.dy],
    ],
    seen: b.last_seen,
  };
  if (!process.env.HARISGRID_ROUTER_URL) return fallback;
  try {
    const base = new URL(process.env.HARISGRID_ROUTER_URL);
    const route = new URL(
      "route/v1/driving/" +
        b.x +
        "," +
        b.y +
        ";" +
        b.dx +
        "," +
        b.dy +
        "?overview=simplified&geometries=geojson",
      base.href.replace(/\/?$/, "/"),
    );
    const res = await fetch(route, {
      signal: AbortSignal.timeout(2500),
      redirect: "error",
    });
    if (!res.ok) return fallback;
    const result = (await res.json()).routes?.[0];
    if (
      !Array.isArray(result?.geometry?.coordinates) ||
      !Number.isFinite(result.duration) ||
      !Number.isFinite(result.distance)
    )
      return fallback;
    return {
      mode: "road",
      line: result.geometry.coordinates,
      metres: Math.round(result.distance),
      minutes: Math.max(1, Math.ceil(result.duration / 60)),
      seen: b.last_seen,
    };
  } catch {
    return fallback;
  }
}
