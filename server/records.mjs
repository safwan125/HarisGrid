import { one, many, insert } from "./database.mjs";
import { quote, requireThat } from "./domain.mjs";
export async function userRecord(
  tx,
  { name, email, hash, role, demo = false },
) {
  const [first, ...last] = name.trim().split(/\s+/);
  const u = await insert(tx, "users", {
    first_name: first,
    last_name: last.join(" ") || null,
    email,
    password_hash: hash,
    account_status: "active",
    demo,
  });
  await tx.query(
    "INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code=$2",
    [u.id, role],
  );
  if (role === "customer" || role === "enterprise")
    await insert(tx, "customer_profiles", {
      user_id: u.id,
      customer_type: role === "enterprise" ? "institution" : "individual",
    });
  return u;
}
export async function history(tx, id, oldStatus, status, actor, note) {
  await insert(tx, "booking_status_history", {
    booking_id: id,
    old_status: oldStatus,
    new_status: status,
    changed_by: actor,
    note,
  });
}
export async function audit(tx, actor, type, id, action, detail) {
  await insert(tx, "audit_logs", {
    actor_user_id: actor,
    action,
    entity_type: type,
    entity_id: id,
    new_values: JSON.stringify({ detail }),
  });
}
export async function notify(tx, user, title, body, id) {
  await insert(tx, "notifications", {
    user_id: user,
    title,
    body,
    status: "delivered",
    payload: JSON.stringify({ booking: id ?? null }),
  });
}
export async function createBooking(
  tx,
  {
    code,
    customer,
    service,
    society,
    address,
    city = "Bengaluru",
    when,
    note = "",
    urgency = "normal",
    base,
    travel,
    location,
    mode,
  },
) {
  const addr = await insert(tx, "addresses", {
    user_id: customer,
    label: "Service address",
    address_line1: address,
    city,
    state:
      {
        Phagwara: "Punjab",
        Bengaluru: "Karnataka",
        Pune: "Maharashtra",
        Mumbai: "Maharashtra",
        Kochi: "Kerala",
        "New Delhi": "Delhi",
      }[city] ?? "Unspecified",
  });
  if (location)
    await tx.query(
      "UPDATE addresses SET location=ST_SetSRID(ST_MakePoint($1,$2),4326)::geography WHERE id=$3",
      [location.lng, location.lat, addr.id],
    );
  const prices = quote(base, travel);
  const b = await insert(tx, "bookings", {
    booking_number:
      code ?? "HG-" + (await one(tx, "SELECT nextval('booking_codes') AS n")).n,
    customer_id: customer,
    service_id: service,
    society_id: society,
    service_address_id: addr.id,
    requested_for: when ?? new Date(),
    customer_notes: note,
    urgency,
    estimated_total: prices.total,
    estimated_duration_minutes: 60,
    dispatch_mode: mode ?? null,
  });
  for (const [description, item_type, amount] of [
    ["Service base", "labour", base],
    ["Travel allowance", "travel", prices.travel],
    ["Illustrative tax", "other", prices.tax],
  ]) {
    await insert(tx, "booking_line_items", {
      booking_id: b.id,
      description,
      item_type,
      unit_price: amount,
      line_total: amount,
    });
  }
  await history(
    tx,
    b.id,
    null,
    "requested",
    customer,
    "Booking request received",
  );
  return b;
}
export async function updateStage(tx, b, status, actor, note) {
  await tx.query(
    "UPDATE bookings SET status=$2::booking_status,updated_at=now(),completed_at=CASE WHEN $2::booking_status='completed' THEN now() ELSE completed_at END WHERE id=$1",
    [b.id, status],
  );
  await history(tx, b.id, b.status, status, actor, note);
  b.status = status;
}
export async function offer(tx, b, worker, actor, distance) {
  const p = await one(tx, "SELECT * FROM worker_directory WHERE id=$1", [
    worker,
  ]);
  requireThat(
    p && p.verification === "approved" && p.availability === "available",
    "This worker is unavailable or awaiting verification.",
    409,
  );
  const assigned = await one(
    tx,
    "INSERT INTO booking_assignments(booking_id,worker_id,society_id,distance_km) VALUES($1,$2,$3,$4) ON CONFLICT(booking_id,worker_id) DO UPDATE SET assignment_status='offered',offered_at=now(),responded_at=NULL WHERE booking_assignments.assignment_status IN ('withdrawn','expired') RETURNING id",
    [b.id, worker, p.society_id, distance ?? p.distance],
  );
  requireThat(
    assigned,
    "This worker has already responded to this offer.",
    409,
  );
  if (b.status !== "offered")
    await updateStage(tx, b, "offered", actor, "Offer sent for worker consent");
  await notify(
    tx,
    worker,
    "New job offer",
    "Review " + b.booking_number + " and decide whether to accept.",
    b.id,
  );
}
export async function bookingPrice(tx, id) {
  const lines = await many(
    tx,
    "SELECT item_type,line_total FROM booking_line_items WHERE booking_id=$1",
    [id],
  );
  return quote(
    Number(lines.find((l) => l.item_type === "labour").line_total),
    Number(lines.find((l) => l.item_type === "travel").line_total),
  );
}
