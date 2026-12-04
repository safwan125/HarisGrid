import { insert, many, one } from "./database.mjs";
import {
  requireThat,
  str,
  num,
  choice,
  uuid,
  pillars,
  samples,
  capacity,
  forecast,
  ranking,
} from "./domain.mjs";
import {
  checkedBooking,
  book,
  allocate,
  geoDispatch,
  workerStage,
  settle,
  refund,
} from "./bookings.mjs";
import { adminAccess } from "./reads.mjs";
import { notify, audit, updateStage } from "./records.mjs";
const answer = (message) => ({ message });
const entity = async (tx, type, id) => {
  const row = await one(
    tx,
    type === "employee"
      ? "SELECT id,society_id FROM employees WHERE id=$1 FOR UPDATE"
      : "SELECT m.id,m.user_id,m.society_id,m.review_state FROM cooperative_memberships m WHERE user_id=$1 FOR UPDATE",
    [uuid(id)],
  );
  requireThat(row, "Record not found.", 404);
  return row;
};
async function registerEmployee(tx, u, i) {
  const society =
    (await one(
      tx,
      "SELECT society_id FROM society_admins WHERE user_id=$1 LIMIT 1",
      [u.id],
    )) ??
    (await one(
      tx,
      "SELECT id AS society_id FROM societies WHERE regional_summary->>'city'='Bengaluru'",
    ));
  await adminAccess(tx, u, society.society_id);
  const n = (await one(tx, "SELECT nextval('employee_codes') AS n")).n;
  const emp = await insert(tx, "employees", {
    name: str(i.name, "name", 150),
    trade: str(i.trade, "role or trade", 150),
    hub: str(i.hub || "Central hub", "hub", 150),
    years: num(i.years ?? 0, 0, 65, "years of experience", true),
    society_id: society.society_id,
    code: "EMP-" + new Date().getFullYear() + "-" + n,
  });
  for (const pillar of pillars)
    await insert(tx, "employee_checks", { employee_id: emp.id, pillar });
  await audit(
    tx,
    u.id,
    "employee",
    emp.id,
    "Intake recorded",
    "Employee record opened for review.",
  );
  return { id: emp.id, message: "Employee added to the verification queue." };
}
async function verify(tx, u, i) {
  const kind = choice(i.kind, ["employee", "membership"], "record type"),
    rec = await entity(tx, kind, i.id);
  await adminAccess(tx, u, rec.society_id);
  const op = choice(
    i.op,
    ["note", "check", "approve", "reject", "information"],
    "decision",
  );
  const reason = str(
    i.note ?? "",
    "review note",
    1000,
    op === "check" || op === "approve" ? 0 : 1,
  );
  if (kind === "membership" && rec.review_state === "approved" && op !== "note")
    requireThat(false, "Membership has already been approved.", 409);
  if (op === "check") {
    const p = choice(i.pillar, pillars, "check"),
      result = choice(i.status, ["approved", "rejected", "pending"], "outcome");
    const table = kind === "employee" ? "employee_checks" : "worker_documents";
    const found = await one(
      tx,
      kind === "employee"
        ? "SELECT evidence AS label FROM employee_checks WHERE employee_id=$1 AND pillar=$2"
        : "SELECT label FROM worker_documents WHERE worker_id=$1 AND document_type=$2",
      [i.id, p],
    );
    requireThat(
      result !== "approved" || found?.label,
      "Add evidence before approving this check.",
      409,
    );
    if (table === "employee_checks")
      await tx.query(
        "UPDATE employee_checks SET status=$3 WHERE employee_id=$1 AND pillar=$2",
        [i.id, p, result],
      );
    else
      await tx.query(
        "UPDATE worker_documents SET verification_status=$3,verified_by=$4,verified_at=now(),rejection_reason=$5 WHERE worker_id=$1 AND document_type=$2",
        [i.id, p, result, u.id, reason || null],
      );
    await audit(
      tx,
      u.id,
      kind,
      i.id,
      p + " · " + result,
      reason || "Evidence reviewed.",
    );
  } else if (op === "note") {
    await audit(tx, u.id, kind, i.id, "Review note", reason);
  } else {
    requireThat(kind === "membership", "Select an individual employee check.");
    if (op === "approve") {
      const verified = await one(
        tx,
        "SELECT count(*)::int AS n FROM worker_documents WHERE worker_id=$1 AND verification_status='approved' AND document_type=ANY($2::text[])",
        [i.id, pillars],
      );
      requireThat(
        verified.n === 3,
        "Complete all three checks before approving membership.",
        409,
      );
      await tx.query(
        "UPDATE worker_profiles SET verification_status='approved' WHERE user_id=$1",
        [i.id],
      );
      await tx.query(
        "UPDATE worker_skills SET verification_status='approved',verified_at=now(),verified_by=$2 WHERE worker_id=$1",
        [i.id, u.id],
      );
    }
    const state = {
      approve: "approved",
      reject: "rejected",
      information: "needs_information",
    }[op];
    await tx.query(
      "UPDATE cooperative_memberships SET review_state=$2,membership_status=$3 WHERE id=$1",
      [rec.id, state, op === "approve" ? "active" : "pending"],
    );
    await audit(
      tx,
      u.id,
      kind,
      i.id,
      "Membership " + state,
      reason || "All three checks approved.",
    );
    await notify(tx, i.id, "Membership update", state.replaceAll("_", " "));
  }
  return answer("Review saved to the audit history.");
}
async function evidence(tx, u, i) {
  const kind = choice(i.kind, ["employee", "membership"], "record type"),
    p = choice(i.pillar, pillars, "check"),
    rec = await entity(tx, kind, i.id);
  if (u.role === "worker") {
    requireThat(
      kind === "membership" && i.id === u.id,
      "Choose your own membership record.",
      403,
    );
  } else await adminAccess(tx, u, rec.society_id);
  requireThat(
    kind === "employee" || rec.review_state !== "approved",
    "This membership decision is final.",
    409,
  );
  requireThat(
    typeof i.contents === "string" && i.contents.length <= 2796204,
    "Choose an attachment under 2 MB.",
  );
  const bytes = Buffer.from(i.contents, "base64");
  const mime =
    bytes.subarray(0, 5).toString() === "%PDF-"
      ? "application/pdf"
      : bytes
            .subarray(0, 8)
            .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        ? "image/png"
        : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
          ? "image/jpeg"
          : null;
  requireThat(
    mime && bytes.length > 0 && bytes.length <= 2097152,
    "Upload a PDF, PNG or JPEG under 2 MB.",
  );
  const name = str(i.name, "file name", 160).replace(/[^a-zA-Z0-9._ -]/g, "_");
  const f = await insert(tx, "private_evidence", {
    [kind === "employee" ? "employee_id" : "owner_id"]: i.id,
    pillar: p,
    file_name: name,
    mime_type: mime,
    contents: bytes,
  });
  if (kind === "employee")
    await tx.query(
      "UPDATE employee_checks SET evidence=$3,status='pending' WHERE employee_id=$1 AND pillar=$2",
      [i.id, p, name],
    );
  else
    await tx.query(
      "UPDATE worker_documents SET label=$3,file_url=$4,verification_status='pending' WHERE worker_id=$1 AND document_type=$2",
      [i.id, p, name, "/api/evidence/" + f.id],
    );
  await audit(tx, u.id, kind, i.id, "Evidence received", p + " · " + name);
  return answer("Evidence received for review.");
}
async function claim(tx, u, i) {
  const type = choice(
    i.type,
    ["Health cover", "Pension", "Emergency relief", "Training"],
    "benefit",
  );
  const amt = num(i.amount, 1, 1000000, "claim amount");
  const fund = await one(tx, "SELECT id FROM welfare_funds WHERE name=$1", [
    type,
  ]);
  await insert(tx, "welfare_benefit_requests", {
    worker_id: u.id,
    fund_id: fund.id,
    benefit_type: type,
    requested_amount: amt,
    reason: str(i.reason, "reason", 1500),
  });
  return answer("Benefit request submitted.");
}
async function reviewClaim(tx, u, i) {
  const c = await one(
    tx,
    "SELECT r.*,d.society_id FROM welfare_benefit_requests r JOIN worker_directory d ON d.id=r.worker_id WHERE r.id=$1 FOR UPDATE OF r",
    [uuid(i.id)],
  );
  requireThat(
    c && c.status === "pending",
    "This claim is no longer pending.",
    409,
  );
  await adminAccess(tx, u, c.society_id);
  const status = choice(i.status, ["approved", "rejected"], "decision");
  await tx.query(
    "UPDATE welfare_benefit_requests SET status=$2,approved_amount=$3,reviewed_by=$4,reviewed_at=now() WHERE id=$1",
    [c.id, status, status === "approved" ? c.requested_amount : 0, u.id],
  );
  if (status === "approved") {
    const wallet = await one(
      tx,
      "UPDATE welfare_wallets SET current_balance=current_balance+$1 WHERE worker_id=$2 RETURNING id",
      [c.requested_amount, c.worker_id],
    );
    await insert(tx, "welfare_transactions", {
      wallet_id: wallet.id,
      fund_id: c.fund_id,
      transaction_type: "benefit_credit",
      amount: c.requested_amount,
      description: c.benefit_type + " benefit",
    });
  }
  await notify(tx, c.worker_id, "Benefit request " + status, c.benefit_type);
  return answer("Benefit decision saved.");
}
async function planning(tx, u, i) {
  const kind = choice(
    i.kind,
    ["forecast", "matching", "capacity", "feedback"],
    "planning tool",
  );
  let result, inputs;
  if (kind === "forecast") {
    result = forecast(i.service, i.region);
    inputs = { service: i.service, region: i.region };
    await tx.query(
      "INSERT INTO demand_forecasts(area_name,forecast_period_start,forecast_period_end,predicted_demand,confidence_score,model_version) VALUES($1,current_date,current_date+6,$2,$3,'scenario-v1')",
      [i.region + " · " + i.service, result.total, result.confidence],
    );
  } else if (kind === "matching") {
    result = { ranks: ranking(i.service, i.weights) };
    inputs = {
      service: i.service,
      weights: i.weights,
      urgency: choice(
        i.urgency ?? "normal",
        ["normal", "high", "emergency"],
        "urgency",
      ),
    };
  } else if (kind === "capacity") {
    result = capacity(i.region);
    inputs = { region: i.region };
    for (const row of result.rows) {
      await tx.query(
        "INSERT INTO skill_gap_reports(skill_id,available_workers,forecast_demand,shortage_count,recommended_training_seats,analysis_period_start,analysis_period_end) SELECT id,$2,$3,$4,$4,current_date,current_date+6 FROM skills WHERE name=$1",
        [row.skill, row.supply, row.demand, row.gap],
      );
    }
  } else {
    inputs = {
      worker: choice(
        i.worker,
        samples.intelligence.workers.map((w) => w.name),
        "worker",
      ),
      rating: num(i.rating, 2, 5, "rating", true),
      outcome: choice(i.outcome, ["completed", "cancelled"], "outcome"),
      note: str(i.note ?? "", "context", 1000, 0),
    };
    result = {
      summary:
        i.outcome === "cancelled"
          ? "Cancellation recorded for contextual review."
          : "Feedback recorded for the planning scenario.",
    };
  }
  const r = await insert(tx, "planning_records", {
    actor: u.id,
    kind,
    inputs: JSON.stringify(inputs),
    result: JSON.stringify(result),
  });
  return { id: r.id, result, message: "Scenario saved." };
}
async function submitCrew(tx, u, i) {
  const f = await one(
    tx,
    "SELECT f.id,c.coordinator FROM facilities f JOIN enterprise_contracts c ON c.id=f.contract_id WHERE f.id=$1",
    [uuid(i.facility)],
  );
  requireThat(
    f && (f.coordinator === u.id || u.code === "platform_admin"),
    "Choose a facility in your contract.",
    403,
  );
  const scheduled = str(i.scheduled, "scheduled date", 40);
  requireThat(
    /^\d{4}-\d{2}-\d{2}$/.test(scheduled) &&
      new Date(scheduled + "T23:59:59Z").getTime() >= Date.now(),
    "Choose today or a future date.",
  );
  const n = (await one(tx, "SELECT nextval('booking_codes') AS n")).n;
  const row = await insert(tx, "crew_requests", {
    code: "ENT-" + n,
    facility_id: f.id,
    service: choice(
      i.service,
      [
        "Electrical maintenance",
        "Cooling and HVAC",
        "Water treatment",
        "Solar inspection",
      ],
      "service",
    ),
    crew: num(i.crew, 1, 12, "crew size", true),
    recurrence: choice(
      i.recurrence,
      ["One time", "Weekly", "Biweekly", "Monthly"],
      "recurrence",
    ),
    scheduled,
    notes: str(i.notes ?? "", "instructions", 1200, 0),
  });
  return { id: row.id, message: "Crew request " + row.code + " submitted." };
}
const permissions = {
  book: [["customer"], book],
  allocate: [["admin"], allocate],
  dispatch: [["admin"], geoDispatch],
  stage: [["worker"], workerStage],
  pay: [["customer"], settle],
  refund: [["admin"], refund],
  employee: [["admin"], registerEmployee],
  verify: [["admin"], verify],
  evidence: [["admin", "worker"], evidence],
  claim: [["worker"], claim],
  reviewClaim: [["admin"], reviewClaim],
  plan: [["admin", "federation"], planning],
  crew: [["enterprise", "admin"], submitCrew],
  availability: [
    ["worker"],
    async (tx, u, i) => {
      requireThat(
        typeof i.available === "boolean",
        "Select an availability status.",
      );
      await tx.query(
        "UPDATE worker_profiles SET availability_status=$2 WHERE user_id=$1",
        [u.id, i.available ? "available" : "unavailable"],
      );
      return answer(i.available ? "Accepting offers." : "New offers paused.");
    },
  ],
  contact: [
    ["worker"],
    async (tx, u, i) => {
      const phone = str(i.phone ?? "", "booking contact number", 20, 0);
      requireThat(
        !phone || /^\+?[0-9][0-9 -]{6,17}[0-9]$/.test(phone),
        "Enter a valid phone number.",
      );
      await tx.query(
        "UPDATE worker_profiles SET booking_contact=$2 WHERE user_id=$1",
        [u.id, phone || null],
      );
      return answer(
        phone ? "Booking contact saved." : "Booking contact removed.",
      );
    },
  ],
  message: [
    ["worker", "customer", "admin"],
    async (tx, u, i) => {
      const b = await checkedBooking(tx, i.id);
      const a = await one(
        tx,
        "SELECT worker_id FROM booking_assignments WHERE booking_id=$1 AND assignment_status IN ('accepted','in_progress','completed')",
        [b.id],
      );
      if (u.role === "admin") await adminAccess(tx, u, b.society_id);
      else
        requireThat(
          b.customer_id === u.id || a?.worker_id === u.id,
          "Choose a visit you participate in.",
          403,
        );
      const message = str(i.message, "message", 1200);
      await insert(tx, "booking_messages", {
        booking_id: b.id,
        sender_id: u.id,
        message,
      });
      for (const id of [b.customer_id, a?.worker_id].filter(
        (id) => id && id !== u.id,
      ))
        await notify(
          tx,
          id,
          "Booking message",
          b.booking_number + " · " + message,
          b.id,
        );
      if (!a && u.role === "customer")
        for (const admin of await many(
          tx,
          "SELECT user_id FROM society_admins WHERE society_id=$1",
          [b.society_id],
        ))
          await notify(
            tx,
            admin.user_id,
            "Booking message",
            b.booking_number + " · " + message,
            b.id,
          );
      return answer("Booking message sent.");
    },
  ],
  cancel: [
    ["customer"],
    async (tx, u, i) => {
      const b = await checkedBooking(tx, i.id);
      requireThat(
        b.customer_id === u.id,
        "This booking belongs to another account.",
        403,
      );
      requireThat(
        ["requested", "matching", "offered", "confirmed"].includes(b.status),
        "This visit can no longer be cancelled online.",
        409,
      );
      const reason = str(i.reason, "cancellation reason");
      await updateStage(tx, b, "cancelled", u.id, reason);
      await tx.query(
        "UPDATE bookings SET cancelled_at=now(),cancellation_reason=$2 WHERE id=$1",
        [b.id, reason],
      );
      for (const w of await many(
        tx,
        "UPDATE booking_assignments SET assignment_status='cancelled' WHERE booking_id=$1 AND assignment_status IN ('offered','accepted') RETURNING worker_id",
        [b.id],
      ))
        await notify(
          tx,
          w.worker_id,
          "Visit cancelled",
          b.booking_number,
          b.id,
        );
      return answer("Booking cancelled.");
    },
  ],
  complaint: [
    ["customer", "worker"],
    async (tx, u, i) => {
      const b = await checkedBooking(tx, i.id);
      const allowed =
        b.customer_id === u.id ||
        (await one(
          tx,
          "SELECT 1 FROM booking_assignments WHERE booking_id=$1 AND worker_id=$2",
          [b.id, u.id],
        ));
      requireThat(allowed, "Choose your own booking.", 403);
      await insert(tx, "complaints", {
        booking_id: b.id,
        raised_by: u.id,
        society_id: b.society_id,
        category: choice(
          i.category,
          ["Booking", "Payment", "Service quality", "Safety"],
          "category",
        ),
        description: str(i.description, "case description", 2000),
      });
      return answer("Support case opened.");
    },
  ],
  resolve: [
    ["admin"],
    async (tx, u, i) => {
      const c = await one(
        tx,
        "SELECT * FROM complaints WHERE id=$1 FOR UPDATE",
        [uuid(i.id)],
      );
      requireThat(c, "Case unavailable.", 404);
      await adminAccess(tx, u, c.society_id);
      requireThat(
        c.status === "open" || c.status === "under_review",
        "Case is already closed.",
        409,
      );
      const resolution = str(i.note, "resolution");
      await tx.query(
        "UPDATE complaints SET status='resolved',resolution=$2,resolved_at=now(),assigned_to=$3 WHERE id=$1",
        [c.id, resolution, u.id],
      );
      await notify(tx, c.raised_by, "Case resolved", resolution, c.booking_id);
      return answer("Resolution sent to the requester.");
    },
  ],
  review: [
    ["customer"],
    async (tx, u, i) => {
      const b = await checkedBooking(tx, i.id);
      requireThat(
        b.customer_id === u.id && b.status === "completed",
        "Only your completed visits may be reviewed.",
        403,
      );
      const a = await one(
        tx,
        "SELECT worker_id FROM booking_assignments WHERE booking_id=$1 AND assignment_status='completed'",
        [b.id],
      );
      await tx.query(
        "SELECT user_id FROM worker_profiles WHERE user_id=$1 FOR UPDATE",
        [a.worker_id],
      );
      await insert(tx, "reviews", {
        booking_id: b.id,
        customer_id: u.id,
        worker_id: a.worker_id,
        rating: num(i.rating, 1, 5, "rating", true),
        comment: str(i.comment ?? "", "feedback", 800, 0),
      });
      await tx.query(
        "UPDATE worker_profiles w SET average_rating=(w.previous_rating*w.previous_review_count+r.total)/(w.previous_review_count+r.n) FROM (SELECT sum(rating) AS total,count(*) AS n FROM reviews WHERE worker_id=$1) r WHERE w.user_id=$1",
        [a.worker_id],
      );
      return answer("Review added to the service record.");
    },
  ],
  enrol: [
    ["worker"],
    async (tx, u, i) => {
      const p = await one(
        tx,
        "SELECT * FROM training_programs WHERE id=$1 AND is_active FOR UPDATE",
        [uuid(i.id)],
      );
      requireThat(p, "Program unavailable.", 404);
      const count = await one(
        tx,
        "SELECT count(*)::int AS n FROM training_enrollments WHERE program_id=$1",
        [p.id],
      );
      requireThat(
        !p.capacity || count.n < p.capacity,
        "This program is full.",
        409,
      );
      await insert(tx, "training_enrollments", {
        program_id: p.id,
        worker_id: u.id,
      });
      return answer("Your training place is reserved.");
    },
  ],
  policy: [
    ["federation", "admin"],
    async (tx, u, i) => {
      const status = choice(
        i.status,
        ["Ratified", "Returned for revision"],
        "policy decision",
      );
      const r = await one(
        tx,
        "UPDATE policies SET status=$2,reviewed_by=$3 WHERE id=$1 AND status NOT IN ('Ratified','Returned for revision') RETURNING id",
        [uuid(i.id), status, u.id],
      );
      requireThat(r, "This proposal has already been decided.", 409);
      await audit(
        tx,
        u.id,
        "policy",
        r.id,
        status,
        str(i.note ?? "", "decision note", 800, 0),
      );
      return answer("Policy decision recorded.");
    },
  ],
  ticket: [
    ["admin"],
    async (tx, u, i) => {
      const row = await one(
        tx,
        "SELECT t.*,f.society_id FROM crew_requests t JOIN facilities f ON f.id=t.facility_id WHERE t.id=$1 FOR UPDATE OF t",
        [uuid(i.id)],
      );
      requireThat(row, "Ticket unavailable.", 404);
      await adminAccess(tx, u, row.society_id);
      const next = {
        "In review": "Scheduled",
        "Pending Approval": "Scheduled",
        Scheduled: "In progress",
        "In progress": "Completed",
        "In-Progress": "Completed",
      }[row.status];
      requireThat(next, "Ticket is already closed.", 409);
      await tx.query(
        "UPDATE crew_requests SET status=$2,sla='On track' WHERE id=$1",
        [row.id, next],
      );
      return answer("Ticket moved to " + next + ".");
    },
  ],
  notices: [
    ["customer", "worker", "admin", "enterprise", "federation"],
    async (tx, u) => {
      await tx.query(
        "UPDATE notifications SET status='read',read_at=now() WHERE user_id=$1 AND status<>'read'",
        [u.id],
      );
      return answer("Notifications marked as read.");
    },
  ],
};
export async function command(db, u, action, input, key) {
  const allowed = Object.hasOwn(permissions, action)
    ? permissions[action]
    : null;
  requireThat(
    allowed && allowed[0].includes(u.role),
    "Your workspace cannot perform this action.",
    403,
  );
  if (["policy", "plan", "crew"].includes(action) && u.role === "admin")
    requireThat(
      u.code === "platform_admin",
      "Federation access required.",
      403,
    );
  uuid(key);
  return db.transaction(async (tx) => {
    const created = await one(
      tx,
      "INSERT INTO command_receipts(user_id,request_id,action) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING request_id",
      [u.id, key, action],
    );
    if (!created) {
      const prev = await one(
        tx,
        "SELECT action,result FROM command_receipts WHERE user_id=$1 AND request_id=$2",
        [u.id, key],
      );
      requireThat(
        prev.action === action,
        "Request identifier already used.",
        409,
      );
      return prev.result;
    }
    const result = await allowed[1](tx, u, input);
    await tx.query(
      "UPDATE command_receipts SET result=$3 WHERE user_id=$1 AND request_id=$2",
      [u.id, key, JSON.stringify(result)],
    );
    return result;
  });
}
