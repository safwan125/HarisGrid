import { candidates } from "./matching.mjs";
import { many, one } from "./database.mjs";
import { requireThat, choice, num, uuid } from "./domain.mjs";

export async function catalogue(db) {
  const services = await many(
    db,
    `SELECT s.id,s.slug,s.trade,s.name,s.description,s.starting_rate AS rate,p.labour_charge::float AS base
    FROM services s JOIN service_categories c ON c.id=s.category_id JOIN LATERAL (SELECT labour_charge FROM service_prices WHERE service_id=s.id AND valid_from<=current_date AND (valid_until IS NULL OR valid_until>=current_date) ORDER BY valid_from DESC LIMIT 1) p ON true WHERE s.is_active ORDER BY c.sort_order`,
  );
  const workers = await many(
    db,
    `SELECT id,name,code,trade,city,locality,rate,distance,rating,jobs,years,verification,availability,passport,society,geo_skill,
    (SELECT k.name FROM worker_skills ws JOIN skills k ON k.id=ws.skill_id WHERE ws.worker_id=d.id LIMIT 1) AS skill
    FROM worker_directory d WHERE verification='approved' OR (geo_skill IS NULL AND EXISTS (SELECT 1 FROM cooperative_memberships m WHERE m.user_id=d.id AND m.membership_status='active')) ORDER BY distance NULLS LAST,name`,
  );
  return { services, workers };
}
export async function passport(db, code, allowOwner = null) {
  const w = await one(
    db,
    `SELECT id,name,trade,city,society,years,rating,jobs,passport,valid_through,verification FROM worker_directory
    WHERE passport=$1 AND (verification='approved' OR id=$2)`,
    [code, allowOwner],
  );
  requireThat(w, "This passport is unavailable.", 404);
  return {
    ...w,
    checks: await many(
      db,
      "SELECT document_type AS pillar,verification_status AS status FROM worker_documents WHERE worker_id=$1 ORDER BY uploaded_at",
      [w.id],
    ),
    skills: await many(
      db,
      "SELECT certificate_name AS name,issuing_authority AS issuer,issue_date::text AS date FROM certifications WHERE worker_id=$1 AND verification_status='approved' UNION ALL SELECT s.name,'Cooperative verification',NULL FROM worker_skills w JOIN skills s ON s.id=w.skill_id WHERE w.worker_id=$1 AND w.verification_status='approved'",
      [w.id],
    ),
    training: await many(
      db,
      "SELECT course_title AS name,provider,completed_on::text AS date FROM worker_training_records WHERE worker_id=$1 AND verification_status='approved'",
      [w.id],
    ),
    feedback: await many(
      db,
      "SELECT r.rating,r.comment,r.created_at,s.name AS service FROM reviews r JOIN bookings b ON b.id=r.booking_id JOIN services s ON s.id=b.service_id WHERE r.worker_id=$1 UNION ALL SELECT rating,feedback,completed_on::timestamptz,service FROM passport_work_history WHERE worker_id=$1 ORDER BY created_at DESC LIMIT 8",
      [w.id],
    ),
  };
}
export async function geoSearch(db, input) {
  const lat = num(input.lat, -90, 90, "latitude"),
    lng = num(input.lng, -180, 180, "longitude"),
    radius = num(input.radius, 1, 10, "radius");
  requireThat(
    Number.isInteger(radius * 2),
    "Choose a radius in half-kilometre steps.",
  );
  const skill = choice(
    input.skill,
    ["electrician", "plumber", "caregiver", "cleaner", "carpenter"],
    "skill",
  );
  const rows = await many(
    db,
    `SELECT d.id,d.code,d.name,d.geo_skill AS skill,d.verification,d.availability,d.rating,d.lat,d.lng,
    round(ST_Distance(w.current_location,ST_SetSRID(ST_MakePoint($1,$2),4326)::geography,false))::int AS metres
    FROM worker_directory d JOIN worker_profiles w ON w.user_id=d.id WHERE d.geo_skill IS NOT NULL ORDER BY metres,d.code`,
    [lng, lat],
  );
  const inspected = rows.map((r) => ({
    ...r,
    reason:
      r.verification !== "approved"
        ? "Unverified"
        : r.availability !== "available"
          ? "Unavailable"
          : r.skill !== skill
            ? "Other skill"
            : r.metres > radius * 1000
              ? "Outside radius"
              : "Eligible",
  }));
  return {
    inspected,
    shortlist: inspected.filter((r) => r.reason === "Eligible").slice(0, 3),
  };
}
export async function adminAccess(db, user, society) {
  if (user.code === "platform_admin") return;
  requireThat(
    user.code === "society_admin" &&
      (await one(
        db,
        "SELECT 1 FROM society_admins WHERE user_id=$1 AND society_id=$2",
        [user.id, society],
      )),
    "This record belongs to another society.",
    403,
  );
}
export async function bookingRows(db, u) {
  let where = "b.customer_id=$1",
    args = [u.id];
  if (u.role === "worker")
    where =
      "EXISTS (SELECT 1 FROM booking_assignments mine WHERE mine.booking_id=b.id AND mine.worker_id=$1)";
  if (u.role === "admin" || u.role === "federation") {
    if (u.code === "society_admin")
      where =
        "b.society_id IN (SELECT society_id FROM society_admins WHERE user_id=$1)";
    else if (u.role === "federation") {
      where =
        "b.escalated AND b.society_id IN (SELECT s.id FROM societies s JOIN federation_admins fa ON fa.federation_id=s.federation_id WHERE fa.user_id=$1)";
    } else {
      where = "true";
      args = [];
    }
  }
  const workerScope = u.role === "worker" ? "AND a.worker_id=$1" : "";
  return many(
    db,
    `SELECT b.id,b.booking_number AS code,b.status,b.society_id,b.service_id,b.urgency,b.customer_notes AS notes,b.requested_for AS scheduled,b.arrived_at,b.created_at,
    b.escalated,b.dispatch_mode,b.estimated_total::float AS total,s.trade,s.name AS service,co.name AS society,
    addr.city,` +
      (u.role === "worker"
        ? "CASE WHEN assigned.assignment_status IN ('accepted','in_progress','completed') THEN addr.address_line1 ELSE addr.city END"
        : "addr.address_line1") +
      ` AS address,
    assigned.worker_id,assigned.name AS worker,assigned.passport,assigned.assignment_status AS assignment,assigned.distance_km::float AS distance,
    (SELECT line_total::float FROM booking_line_items WHERE booking_id=b.id AND item_type='labour' LIMIT 1) AS base,
    (SELECT line_total::float FROM booking_line_items WHERE booking_id=b.id AND item_type='travel' LIMIT 1) AS travel,
    (SELECT coalesce(jsonb_agg(jsonb_build_object('status',h.new_status,'note',h.note,'at',h.changed_at) ORDER BY h.id),'[]') FROM booking_status_history h WHERE h.booking_id=b.id) AS history,
    (SELECT coalesce(jsonb_agg(jsonb_build_object('id',a.worker_id,'name',d.name,'status',a.assignment_status)),'[]') FROM booking_assignments a JOIN worker_directory d ON d.id=a.worker_id WHERE a.booking_id=b.id ` +
      workerScope +
      `) AS offers,
    (SELECT jsonb_build_object('status',p.status,'method',p.method,'code',i.invoice_number,'at',p.paid_at) FROM payments p JOIN invoices i ON i.booking_id=p.booking_id WHERE p.booking_id=b.id LIMIT 1) AS payment,
    (SELECT jsonb_build_object('rating',rating,'comment',comment) FROM reviews WHERE booking_id=b.id) AS review,
    (SELECT jsonb_build_object('lat',lat,'lng',lng,'seen',last_seen) FROM dispatch_tracking WHERE booking_id=b.id AND ` +
      (u.role === "worker"
        ? "assigned.assignment_status IN ('accepted','in_progress')"
        : "true") +
      `) AS signal,
    CASE WHEN assigned.assignment_status IN ('accepted','in_progress') THEN (SELECT booking_contact FROM worker_profiles WHERE user_id=assigned.worker_id) END AS contact,
    co.contact_phone AS society_phone,
    (SELECT jsonb_build_object('lat',ST_Y(addr.location::geometry),'lng',ST_X(addr.location::geometry)) WHERE addr.location IS NOT NULL) AS pickup,
    (SELECT coalesce(jsonb_agg(jsonb_build_object('name',concat_ws(' ',sender.first_name,sender.last_name),'body',msg.message,'at',msg.created_at) ORDER BY msg.created_at),'[]') FROM booking_messages msg JOIN users sender ON sender.id=msg.sender_id WHERE msg.booking_id=b.id AND ` +
      (u.role === "worker"
        ? "assigned.assignment_status IN ('accepted','in_progress','completed')"
        : "true") +
      `) AS messages
    FROM bookings b JOIN services s ON s.id=b.service_id JOIN addresses addr ON addr.id=b.service_address_id LEFT JOIN societies co ON co.id=b.society_id
    LEFT JOIN LATERAL (SELECT a.*,d.name,d.passport FROM booking_assignments a JOIN worker_directory d ON d.id=a.worker_id WHERE a.booking_id=b.id ` +
      workerScope +
      ` ORDER BY CASE WHEN a.assignment_status IN ('accepted','in_progress','completed') THEN 0 WHEN a.assignment_status='offered' THEN 1 ELSE 2 END,a.offered_at LIMIT 1) assigned ON true
    WHERE ` +
      where +
      " ORDER BY b.created_at DESC,b.booking_number",
    args,
  );
}
async function membershipRows(db, u) {
  const filter =
    u.role === "worker"
      ? "w.id=$1"
      : u.code === "society_admin"
        ? "w.society_id IN (SELECT society_id FROM society_admins WHERE user_id=$1)"
        : "true";
  return many(
    db,
    `SELECT w.id,w.name,w.trade,w.years,w.society,w.society_id,m.review_state AS state,
   (SELECT jsonb_agg(jsonb_build_object('pillar',document_type,'status',verification_status,'evidence',label,'file',CASE WHEN file_url LIKE '/api/evidence/%' THEN file_url END) ORDER BY uploaded_at) FROM worker_documents WHERE worker_id=w.id) AS checks,
   (SELECT coalesce(jsonb_agg(jsonb_build_object('action',action,'note',new_values->>'detail','at',created_at) ORDER BY id DESC),'[]') FROM audit_logs WHERE entity_type='membership' AND entity_id=w.id) AS audit
   FROM worker_directory w JOIN cooperative_memberships m ON m.user_id=w.id WHERE (m.review_state<>'approved' OR EXISTS(SELECT 1 FROM audit_logs WHERE entity_type='membership' AND entity_id=w.id)) AND ` +
      filter +
      " ORDER BY m.joined_on DESC,w.name",
    filter === "true" ? [] : [u.id],
  );
}
async function employeeRows(db, u) {
  return many(
    db,
    `SELECT e.id,e.code,e.name,e.trade,e.hub,e.years,e.applied::text,e.society_id,
    (SELECT jsonb_agg(jsonb_build_object('pillar',c.pillar,'status',c.status,'evidence',c.evidence,'file',(SELECT '/api/evidence/'||f.id FROM private_evidence f WHERE f.employee_id=e.id AND f.pillar=c.pillar ORDER BY f.uploaded_at DESC,f.id DESC LIMIT 1)) ORDER BY CASE c.pillar WHEN 'identity' THEN 1 WHEN 'qualification' THEN 2 ELSE 3 END) FROM employee_checks c WHERE c.employee_id=e.id) AS checks,
    (SELECT coalesce(jsonb_agg(jsonb_build_object('action',action,'note',new_values->>'detail','at',created_at) ORDER BY id DESC),'[]') FROM audit_logs WHERE entity_type='employee' AND entity_id=e.id) AS audit
    FROM employees e WHERE $2='platform_admin' OR e.society_id IN (SELECT society_id FROM society_admins WHERE user_id=$1) ORDER BY e.code`,
    [u.id, u.code],
  );
}
export async function workspace(db, u, contractId = null) {
  const out = {
    user: u,
    bookings: await bookingRows(db, u),
    notices: await many(
      db,
      "SELECT id,title,body,status,created_at,payload FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50",
      [u.id],
    ),
  };
  const { workers, services } = await catalogue(db);
  Object.assign(out, { workers, services });
  if (["customer", "worker", "admin"].includes(u.role)) {
    const filter =
      u.code === "platform_admin"
        ? "true"
        : u.code === "society_admin"
          ? "c.society_id IN (SELECT society_id FROM society_admins WHERE user_id=$1)"
          : "c.raised_by=$1";
    out.cases = await many(
      db,
      "SELECT c.id,c.category,c.description,c.status,c.resolution,c.created_at,b.booking_number AS code FROM complaints c LEFT JOIN bookings b ON b.id=c.booking_id WHERE " +
        filter +
        " ORDER BY c.created_at DESC",
      filter === "true" ? [] : [u.id],
    );
  }
  if (u.role === "worker" || u.role === "admin") {
    out.members = await membershipRows(db, u);
    const f =
      u.role === "worker"
        ? "r.worker_id=$1"
        : u.code === "society_admin"
          ? "d.society_id IN (SELECT society_id FROM society_admins WHERE user_id=$1)"
          : "true";
    out.claims = await many(
      db,
      "SELECT r.id,d.name,r.benefit_type AS type,r.requested_amount::float AS amount,r.reason,r.status FROM welfare_benefit_requests r JOIN worker_directory d ON d.id=r.worker_id WHERE " +
        f +
        " ORDER BY r.created_at DESC",
      f === "true" ? [] : [u.id],
    );
  }
  if (u.role === "worker") {
    out.profile = await one(
      db,
      `SELECT d.*,w.booking_contact,w.benefits,w.opening_earnings,ww.current_balance::float AS balance,
    (SELECT coalesce(sum(CASE WHEN entry_type='credit' THEN amount ELSE -amount END),0)::float FROM financial_ledger WHERE account_type='worker_earnings' AND worker_id=$1 AND created_at::date=current_date) AS day_net,
    (SELECT coalesce(sum(CASE WHEN entry_type='credit' THEN amount ELSE -amount END),0)::float FROM financial_ledger WHERE account_type='worker_earnings' AND worker_id=$1 AND date_trunc('month',created_at)=date_trunc('month',now())) AS month_net
    FROM worker_directory d JOIN worker_profiles w ON w.user_id=d.id JOIN welfare_wallets ww ON ww.worker_id=d.id WHERE d.id=$1`,
      [u.id],
    );
    out.credential = await passport(db, out.profile.passport, u.id);
    out.ledger = await many(
      db,
      "SELECT entry_type AS type,amount::float,description,created_at FROM financial_ledger WHERE worker_id=$1 AND account_type='worker_earnings' ORDER BY created_at DESC",
      [u.id],
    );
  }
  if (u.role === "admin") {
    out.employees = await employeeRows(db, u);
    out.matches = await candidates(
      db,
      out.bookings
        .filter((b) => ["matching", "requested"].includes(b.status))
        .map((b) => b.id),
    );
  }
  if (["federation", "admin", "worker"].includes(u.role)) {
    out.training = await many(
      db,
      "SELECT t.id,t.title,t.description,t.capacity,(SELECT count(*)::int FROM training_enrollments e WHERE e.program_id=t.id) AS enrolled,EXISTS(SELECT 1 FROM training_enrollments e WHERE e.program_id=t.id AND e.worker_id=$1) AS mine FROM training_programs t WHERE t.is_active ORDER BY title",
      [u.id],
    );
  }
  if (u.role === "federation" || u.code === "platform_admin") {
    out.societies = await many(
      db,
      "SELECT id,name,regional_summary AS metrics FROM societies WHERE regional_summary ? 'members' ORDER BY (regional_summary->>'members')::int DESC",
    );
    out.policies = await many(
      db,
      "SELECT id,title,category,description,impact,proposed_by,status FROM policies ORDER BY title",
    );
    out.plans = await many(
      db,
      "SELECT id,kind,inputs,result,created_at FROM planning_records ORDER BY created_at DESC LIMIT 80",
    );
  }
  if (u.role === "enterprise" || u.code === "platform_admin") {
    out.contracts = await many(
      db,
      "SELECT id,client FROM enterprise_contracts WHERE coordinator=$1 OR $2 ORDER BY client",
      [u.id, u.code === "platform_admin"],
    );
    const id = contractId ? uuid(contractId) : out.contracts[0]?.id;
    if (id)
      requireThat(
        out.contracts.some((c) => c.id === id),
        "Contract unavailable.",
        403,
      );
    out.contract = id
      ? await one(db, "SELECT * FROM enterprise_contracts WHERE id=$1", [id])
      : null;
    if (out.contract) {
      out.facilities = await many(
        db,
        "SELECT id,name,city,address,budget FROM facilities WHERE contract_id=$1 ORDER BY name",
        [out.contract.id],
      );
      out.tickets = await many(
        db,
        "SELECT t.*,f.name AS facility,f.city FROM crew_requests t JOIN facilities f ON f.id=t.facility_id WHERE f.contract_id=$1 ORDER BY t.created_at DESC,t.code",
        [out.contract.id],
      );
    }
  }
  return out;
}
