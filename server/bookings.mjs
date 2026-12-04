import { recordMatches } from "./matching.mjs";
import { insert, one, many } from "./database.mjs";
import { uuid, str, num, choice, requireThat } from "./domain.mjs";
import {
  createBooking,
  bookingPrice,
  offer,
  history,
  updateStage,
  notify,
  audit,
} from "./records.mjs";
import { adminAccess, geoSearch } from "./reads.mjs";

export async function checkedBooking(tx, id) {
  const b = await one(tx, "SELECT * FROM bookings WHERE id=$1 FOR UPDATE", [
    uuid(id),
  ]);
  requireThat(b, "Booking not found.", 404);
  return b;
}
async function eligible(tx, worker, service) {
  return one(
    tx,
    `SELECT d.id,d.society_id,d.distance FROM worker_directory d WHERE d.id=$1 AND d.verification='approved' AND d.availability='available'
  AND NOT EXISTS (SELECT 1 FROM service_required_skills r WHERE r.service_id=$2 AND r.is_mandatory AND NOT EXISTS(SELECT 1 FROM worker_skills s WHERE s.worker_id=d.id AND s.skill_id=r.skill_id AND s.verification_status='approved'))`,
    [worker, service],
  );
}
export async function book(tx, u, i) {
  const service = await one(
    tx,
    "SELECT s.*,p.labour_charge::float AS base FROM services s JOIN service_prices p ON p.service_id=s.id WHERE s.id=$1 AND s.is_active AND p.valid_from<=current_date AND (p.valid_until IS NULL OR p.valid_until>=current_date) ORDER BY p.valid_from DESC LIMIT 1",
    [uuid(i.service)],
  );
  requireThat(service, "Service is unavailable.", 404);
  const worker = i.worker
    ? await eligible(tx, uuid(i.worker), service.id)
    : null;
  requireThat(
    !i.worker || worker,
    "This worker is unavailable for the selected service.",
    409,
  );
  const date = new Date(i.when);
  requireThat(
    Number.isFinite(date.getTime()) && date.getTime() >= Date.now() - 60000,
    "Choose a future visit time.",
  );
  const b = await createBooking(tx, {
    customer: u.id,
    service: service.id,
    society:
      worker?.society_id ??
      (
        await one(
          tx,
          "SELECT id FROM societies WHERE regional_summary->>'city'=$1 OR regional_summary->>'city'='Bengaluru' ORDER BY CASE WHEN regional_summary->>'city'=$1 THEN 0 ELSE 1 END LIMIT 1",
          [str(i.city, "city", 100)],
        )
      ).id,
    address: str(i.address, "service address", 255),
    city: str(i.city, "city", 100),
    when: date,
    note: str(i.notes ?? "", "visit notes", 1000, 0),
    urgency: choice(
      i.urgency ?? "normal",
      ["normal", "high", "emergency"],
      "urgency",
    ),
    base: service.base,
    location: i.location
      ? {
          lat: num(i.location.lat, -90, 90, "latitude"),
          lng: num(i.location.lng, -180, 180, "longitude"),
        }
      : undefined,
  });
  await updateStage(tx, b, "matching", u.id, "Finding qualified workers");
  const ranked = await recordMatches(tx, b);
  if (worker) {
    const match = ranked.find((r) => r.id === worker.id);
    requireThat(
      match,
      "This worker is unavailable during the requested visit time.",
      409,
    );
    await offer(tx, b, worker.id, u.id, match.distance);
  }
  await notify(
    tx,
    u.id,
    "Booking requested",
    b.booking_number + " has been sent to your cooperative.",
    b.id,
  );
  return { id: b.id, message: "Booking " + b.booking_number + " requested." };
}
export async function allocate(tx, u, i) {
  const b = await checkedBooking(tx, i.id);
  await adminAccess(tx, u, b.society_id);
  requireThat(
    ["requested", "matching", "offered"].includes(b.status),
    "The request has already moved on.",
    409,
  );
  if (i.operation === "escalate") {
    await tx.query("UPDATE bookings SET escalated=true WHERE id=$1", [b.id]);
    await audit(
      tx,
      u.id,
      "booking",
      b.id,
      "Escalated",
      str(i.reason ?? "Federation assistance requested", "reason"),
    );
    return { message: "Request sent to federation." };
  }
  const selected = uuid(i.worker);
  const worker = (await recordMatches(tx, b)).find((w) => w.id === selected);
  requireThat(worker, "Choose an eligible member of this society.", 409);
  requireThat(
    !(await one(
      tx,
      "SELECT 1 FROM booking_assignments WHERE booking_id=$1 AND assignment_status='offered'",
      [b.id],
    )),
    "An offer is already awaiting consent.",
    409,
  );
  await offer(tx, b, worker.id, u.id, worker.distance);
  await tx.query(
    "UPDATE booking_assignments SET match_score=$3 WHERE booking_id=$1 AND worker_id=$2",
    [b.id, worker.id, worker.score],
  );
  return { message: "Offer sent. Awaiting worker consent." };
}
export async function geoDispatch(tx, u, i) {
  const results = await geoSearch(tx, i);
  const mode = choice(i.mode, ["standard", "emergency"], "dispatch mode");
  const list = results.shortlist.slice(0, mode === "standard" ? 1 : 3);
  requireThat(list.length, "No eligible workers in this radius.", 409);
  const trade = {
    electrician: "Electrical",
    plumber: "Plumbing",
    caregiver: "Caregiving",
    carpenter: "Carpentry",
    cleaner: "Cleaning",
  }[i.skill];
  const srv = await one(
    tx,
    "SELECT s.id,p.labour_charge::float AS base FROM services s JOIN service_prices p ON p.service_id=s.id WHERE s.trade=$1",
    [trade],
  );
  const soc = (
    await one(tx, "SELECT society_id FROM worker_directory WHERE id=$1", [
      list[0].id,
    ])
  ).society_id;
  await adminAccess(tx, u, soc);
  // The operations desk is a service requester for dispatches it creates.
  await tx.query(
    "INSERT INTO customer_profiles(user_id,customer_type) VALUES($1,'community') ON CONFLICT DO NOTHING",
    [u.id],
  );
  const b = await createBooking(tx, {
    customer: u.id,
    service: srv.id,
    society: soc,
    address:
      "Phagwara pickup · " +
      Number(i.lat).toFixed(4) +
      ", " +
      Number(i.lng).toFixed(4),
    city: "Phagwara",
    base: srv.base,
    urgency: mode === "emergency" ? "emergency" : "normal",
    location: { lat: i.lat, lng: i.lng },
    note: trade + " dispatch",
    mode,
  });
  if (mode === "emergency") {
    const emergency = await one(
      tx,
      `INSERT INTO emergency_requests(request_number,customer_id,service_id,address_id,location,emergency_type,status) SELECT $1,$2,$3,id,location,$4,'alerting' FROM addresses WHERE id=$5 RETURNING id`,
      ["E-" + b.booking_number, u.id, srv.id, trade, b.service_address_id],
    );
    await tx.query("UPDATE bookings SET emergency_id=$2 WHERE id=$1", [
      b.id,
      emergency.id,
    ]);
    for (const w of list)
      await insert(tx, "emergency_alerts", {
        emergency_id: emergency.id,
        worker_id: w.id,
        distance_km: w.metres / 1000,
      });
  }
  for (const w of list) await offer(tx, b, w.id, u.id, w.metres / 1000);
  return {
    id: b.id,
    message:
      "Sent " +
      list.length +
      " dispatch offer" +
      (list.length === 1 ? "" : "s") +
      ".",
  };
}
export async function workerStage(tx, u, i) {
  const b = await checkedBooking(tx, i.id);
  const a = await one(
    tx,
    "SELECT * FROM booking_assignments WHERE booking_id=$1 AND worker_id=$2",
    [b.id, u.id],
  );
  requireThat(a, "This booking has not been offered to you.", 403);
  const step = choice(
    i.step,
    [
      "accept",
      "decline",
      "travel",
      "arrive",
      "start",
      "complete",
      "location",
      "stop_location",
    ],
    "booking action",
  );
  if (step === "accept" || step === "decline") {
    requireThat(
      b.status === "offered" && a.assignment_status === "offered",
      "This offer is no longer open.",
      409,
    );
    if (step === "decline") {
      await tx.query(
        "UPDATE booking_assignments SET assignment_status='rejected',responded_at=now() WHERE id=$1",
        [a.id],
      );
      if (b.emergency_id)
        await tx.query(
          "UPDATE emergency_alerts SET response='rejected',responded_at=now() WHERE emergency_id=$1 AND worker_id=$2",
          [b.emergency_id, u.id],
        );
      if (
        !(await one(
          tx,
          "SELECT id FROM booking_assignments WHERE booking_id=$1 AND assignment_status='offered'",
          [b.id],
        ))
      ) {
        await updateStage(
          tx,
          b,
          "matching",
          u.id,
          "Offer declined. Returned to the dispatch queue.",
        );
        if (b.emergency_id)
          await tx.query(
            "UPDATE emergency_requests SET status='open' WHERE id=$1",
            [b.emergency_id],
          );
      }
      return { message: "Offer declined." };
    }
    const w = await one(
      tx,
      "SELECT verification_status,availability_status FROM worker_profiles WHERE user_id=$1 FOR UPDATE",
      [u.id],
    );
    requireThat(
      w.verification_status === "approved" &&
        w.availability_status === "available",
      "Enable availability before accepting this job.",
      409,
    );
    const timeOff = await one(
      tx,
      "SELECT 1 FROM worker_time_off WHERE worker_id=$1 AND tstzrange(starts_at,ends_at) && tstzrange($2::timestamptz,$2::timestamptz+$3*interval '1 minute')",
      [u.id, b.requested_for, b.estimated_duration_minutes ?? 60],
    );
    requireThat(!timeOff, "This offer overlaps your time off.", 409);
    const overlap = await one(
      tx,
      `SELECT 1 FROM booking_assignments a JOIN bookings other ON other.id=a.booking_id WHERE a.worker_id=$1 AND a.assignment_status IN ('accepted','in_progress') AND other.id<>$2
      AND tstzrange(other.requested_for,other.requested_for+coalesce(other.estimated_duration_minutes,60)*interval '1 minute') && tstzrange($3::timestamptz,$3::timestamptz+$4*interval '1 minute')`,
      [u.id, b.id, b.requested_for, b.estimated_duration_minutes ?? 60],
    );
    requireThat(
      !overlap,
      "You already have an accepted visit during this time.",
      409,
    );
    await tx.query(
      "UPDATE booking_assignments SET assignment_status=CASE WHEN worker_id=$2 THEN 'accepted'::assignment_status ELSE 'withdrawn'::assignment_status END,responded_at=now() WHERE booking_id=$1 AND assignment_status='offered'",
      [b.id, u.id],
    );
    if (b.emergency_id) {
      await tx.query(
        "UPDATE emergency_requests SET status='accepted',accepted_at=now() WHERE id=$1",
        [b.emergency_id],
      );
      await tx.query(
        "UPDATE emergency_alerts SET response=CASE WHEN worker_id=$2 THEN 'accepted' ELSE coalesce(response,'no_response') END,responded_at=coalesce(responded_at,now()) WHERE emergency_id=$1",
        [b.emergency_id, u.id],
      );
    }
    await updateStage(tx, b, "confirmed", u.id, "Worker accepted the visit");
  } else {
    requireThat(
      ["accepted", "in_progress"].includes(a.assignment_status),
      "Only the assigned worker can update this visit.",
      403,
    );
    if (step === "stop_location") {
      await tx.query(
        "DELETE FROM dispatch_tracking WHERE booking_id=$1 AND worker_id=$2",
        [b.id, u.id],
      );
      return { message: "Location sharing stopped." };
    }
    if (step === "location") {
      requireThat(
        b.status === "worker_on_the_way" && !b.arrived_at,
        "Location sharing ends at arrival.",
        409,
      );
      await tx.query(
        "INSERT INTO dispatch_tracking(booking_id,worker_id,lat,lng) VALUES($1,$2,$3,$4) ON CONFLICT(booking_id) DO UPDATE SET lat=EXCLUDED.lat,lng=EXCLUDED.lng,last_seen=now()",
        [
          b.id,
          u.id,
          num(i.lat, -90, 90, "latitude"),
          num(i.lng, -180, 180, "longitude"),
        ],
      );
      return { message: "Location updated." };
    }
    const required = {
      travel: "confirmed",
      arrive: "worker_on_the_way",
      start: "worker_on_the_way",
      complete: "in_progress",
    };
    requireThat(
      b.status === required[step] &&
        (step !== "start" || b.arrived_at) &&
        (step !== "arrive" || !b.arrived_at),
      "Complete the preceding visit stage first.",
      409,
    );
    if (step === "arrive") {
      await tx.query("UPDATE bookings SET arrived_at=now() WHERE id=$1", [
        b.id,
      ]);
      await tx.query("DELETE FROM dispatch_tracking WHERE booking_id=$1", [
        b.id,
      ]);
      await history(tx, b.id, b.status, b.status, u.id, "Worker arrived");
    } else {
      const status = {
        travel: "worker_on_the_way",
        start: "in_progress",
        complete: "completed",
      }[step];
      await updateStage(
        tx,
        b,
        status,
        u.id,
        {
          travel: "On the way",
          start: "Service started",
          complete: "Service completed",
        }[step],
      );
      if (step === "start")
        await tx.query(
          "UPDATE booking_assignments SET assignment_status='in_progress',started_at=now() WHERE id=$1",
          [a.id],
        );
      if (step === "complete") {
        await tx.query(
          "UPDATE booking_assignments SET assignment_status='completed',completed_at=now() WHERE id=$1",
          [a.id],
        );
        await tx.query(
          "UPDATE bookings SET final_total=estimated_total WHERE id=$1",
          [b.id],
        );
        await tx.query(
          "UPDATE worker_profiles SET completed_jobs=completed_jobs+1 WHERE user_id=$1",
          [u.id],
        );
        if (b.emergency_id)
          await tx.query(
            "UPDATE emergency_requests SET status='resolved',resolved_at=now() WHERE id=$1",
            [b.emergency_id],
          );
      }
    }
  }
  await notify(
    tx,
    b.customer_id,
    "Visit updated",
    b.booking_number +
      " · " +
      (step === "arrive" ? "Worker arrived" : b.status.replaceAll("_", " ")),
    b.id,
  );
  return { message: "Visit updated." };
}
export async function settle(tx, u, i) {
  const b = await checkedBooking(tx, i.id);
  requireThat(
    b.customer_id === u.id,
    "This booking belongs to another customer.",
    403,
  );
  requireThat(
    b.status === "completed",
    "Payment opens after the worker completes the service.",
    409,
  );
  const paid = await one(
    tx,
    "SELECT status FROM payments WHERE booking_id=$1",
    [b.id],
  );
  if (paid) return { message: "This booking already has a payment record." };
  const method = choice(i.method, ["upi", "card", "wallet"], "payment method");
  const a = await one(
    tx,
    "SELECT worker_id,society_id FROM booking_assignments WHERE booking_id=$1 AND assignment_status='completed'",
    [b.id],
  );
  requireThat(a, "A completed assignment is required.", 409);
  const p = await bookingPrice(tx, b.id),
    payment = await insert(tx, "payments", {
      booking_id: b.id,
      payer_id: u.id,
      amount: p.total,
      method,
      status: "paid",
      provider: "local_simulator",
      provider_transaction_id: b.booking_number,
      paid_at: new Date(),
    });
  await insert(tx, "invoices", {
    booking_id: b.id,
    invoice_number: "INV-" + b.booking_number,
    customer_id: u.id,
    subtotal: p.base + p.travel,
    tax_amount: p.tax,
    total_amount: p.total,
  });
  await insert(tx, "transaction_splits", {
    payment_id: payment.id,
    worker_id: a.worker_id,
    society_id: a.society_id,
    worker_amount: p.worker,
    cooperative_amount: p.cooperative,
    welfare_amount: p.welfare,
    platform_amount: p.platform,
  });
  for (const [account, amount] of [
    ["worker_earnings", p.worker + p.travel],
    ["cooperative", p.cooperative],
    ["welfare", p.welfare],
    ["platform", p.platform],
  ])
    await insert(tx, "financial_ledger", {
      payment_id: payment.id,
      worker_id: a.worker_id,
      society_id: a.society_id,
      account_type: account,
      entry_type: "credit",
      amount,
      reference_type: "booking",
      reference_id: b.id,
      description: b.booking_number + " settlement",
    });
  const wallet = await one(
    tx,
    "UPDATE welfare_wallets SET current_balance=current_balance+$1 WHERE worker_id=$2 RETURNING id",
    [p.welfare, a.worker_id],
  );
  await insert(tx, "welfare_transactions", {
    wallet_id: wallet.id,
    booking_id: b.id,
    transaction_type: "contribution",
    amount: p.welfare,
    description: "Service contribution",
  });
  await history(
    tx,
    b.id,
    b.status,
    b.status,
    u.id,
    "Payment received · local simulation",
  );
  await notify(
    tx,
    a.worker_id,
    "Payment recorded",
    b.booking_number + " earnings and welfare credited.",
    b.id,
  );
  return { message: "Test payment recorded. Your receipt is ready." };
}
export async function refund(tx, u, i) {
  const b = await checkedBooking(tx, i.id);
  await adminAccess(tx, u, b.society_id);
  const payment = await one(
    tx,
    "SELECT * FROM payments WHERE booking_id=$1 AND status='paid' FOR UPDATE",
    [b.id],
  );
  requireThat(payment, "A settled payment is required.", 409);
  const split = await one(
    tx,
    "SELECT * FROM transaction_splits WHERE payment_id=$1",
    [payment.id],
  );
  const wallet = await one(
    tx,
    "UPDATE welfare_wallets SET current_balance=current_balance-$1 WHERE worker_id=$2 AND current_balance>=$1 RETURNING id",
    [split.welfare_amount, split.worker_id],
  );
  requireThat(
    wallet,
    "The welfare adjustment needs manual reconciliation.",
    409,
  );
  await insert(tx, "refunds", {
    payment_id: payment.id,
    amount: payment.amount,
    reason: str(i.reason, "refund reason", 500),
    status: "processed",
    processed_at: new Date(),
  });
  await tx.query("UPDATE payments SET status='refunded' WHERE id=$1", [
    payment.id,
  ]);
  for (const l of await many(
    tx,
    "SELECT * FROM financial_ledger WHERE payment_id=$1 AND entry_type='credit'",
    [payment.id],
  ))
    await insert(tx, "financial_ledger", {
      payment_id: payment.id,
      worker_id: l.worker_id,
      society_id: l.society_id,
      account_type: l.account_type,
      entry_type: "debit",
      amount: l.amount,
      reference_type: "refund",
      reference_id: b.id,
      description: b.booking_number + " refund",
    });
  await insert(tx, "welfare_transactions", {
    wallet_id: wallet.id,
    booking_id: b.id,
    transaction_type: "withdrawal",
    amount: split.welfare_amount,
    description: "Service refund",
  });
  await history(
    tx,
    b.id,
    b.status,
    b.status,
    u.id,
    "Payment refunded · local simulation",
  );
  await notify(tx, b.customer_id, "Payment refunded", b.booking_number, b.id);
  return { message: "Test payment refunded." };
}
