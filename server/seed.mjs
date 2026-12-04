import { randomBytes } from "node:crypto";
import { MOCK_WORKERS } from "../data/workers.ts";
import { MOCK_SERVICES } from "../data/services.ts";
import {
  MOCK_SOCIETIES,
  MOCK_POLICY_PROPOSALS,
  MOCK_SKILL_GAPS,
} from "../data/societies.ts";
import {
  MOCK_UNASSIGNED_REQUESTS,
  MOCK_VERIFICATION_APPLICATIONS,
} from "../data/requests.ts";
import { MOCK_ENTERPRISE_DATA } from "../data/enterprise.ts";
import { samples, passwordHash, pillars } from "./domain.mjs";
import { one, insert } from "./database.mjs";
import {
  userRecord,
  createBooking,
  updateStage,
  offer,
  audit,
  history,
} from "./records.mjs";

export async function preservePassportRecords(tx) {
  for (const w of MOCK_WORKERS) {
    const row = await one(
      tx,
      "SELECT user_id FROM worker_profiles WHERE worker_code=$1",
      [w.id],
    );
    if (!row) continue;
    await tx.query(
      "UPDATE worker_profiles SET previous_review_count=$2,previous_rating=$3 WHERE user_id=$1",
      [row.user_id, w.totalReviews, w.rating],
    );
    for (const item of w.passport.recentServiceHistory)
      await insert(tx, "passport_work_history", {
        worker_id: row.user_id,
        source_code: item.id,
        service: item.serviceName,
        feedback: item.customerFeedback,
        rating: item.rating,
        completed_on: item.completedDate,
      });
  }
  const source = samples.employees.find((e) => e.society.includes("Mysuru"));
  if (source) {
    const fed = await one(
      tx,
      "SELECT id FROM federations ORDER BY created_at LIMIT 1",
    );
    const society = await one(
      tx,
      "INSERT INTO societies(federation_id,name,status) VALUES($1,$2,'active') ON CONFLICT(federation_id,name) DO UPDATE SET name=excluded.name RETURNING id",
      [fed.id, source.society],
    );
    await tx.query("UPDATE employees SET society_id=$1 WHERE code=$2", [
      society.id,
      source.code,
    ]);
  }
}
export async function seed(tx) {
  const hash = await passwordHash(randomBytes(32).toString("hex"));
  const demoUser = (name, key, role) =>
    userRecord(tx, {
      name,
      email: key + "@demo.harisgrid.invalid",
      hash,
      role,
      demo: true,
    });
  const fed = await insert(tx, "federations", {
    name: "HarisGrid Cooperative Federation",
    status: "active",
  });
  const coop = {};
  for (const s of MOCK_SOCIETIES) {
    coop[s.id] = await insert(tx, "societies", {
      federation_id: fed.id,
      name: s.name,
      registration_number: s.registrationNumber,
      status: "active",
      regional_summary: JSON.stringify({
        city: s.city,
        members: s.totalMembers,
        active: s.activeWorkers,
        welfare: s.totalWelfareFund,
        rating: s.averageSatisfaction,
        dispatches: s.dispatchesThisMonth,
      }),
    });
  }
  const central = coop[MOCK_SOCIETIES[0].id].id;
  const geoSoc = await insert(tx, "societies", {
    federation_id: fed.id,
    name: "Phagwara dispatch cooperative",
    status: "active",
  });
  const customer = await demoUser("Priya Nair", "customer", "customer"),
    admin = await demoUser("Cooperative Office", "admin", "platform_admin");
  const federation = await demoUser(
      "Federation Council",
      "federation",
      "federation_admin",
    ),
    enterprise = await demoUser("Manipal Health", "enterprise", "enterprise");
  await insert(tx, "society_admins", {
    society_id: central,
    user_id: admin.id,
  });
  await insert(tx, "federation_admins", {
    federation_id: fed.id,
    user_id: federation.id,
  });
  const services = {},
    skills = {};
  const trades = [
    "Electrical",
    "Plumbing",
    "Solar",
    "Cooling",
    "Cleaning",
    "Carpentry",
    "Appliances",
    "Painting",
    "Caregiving",
  ];
  for (const [i, s] of [
    ...MOCK_SERVICES,
    {
      id: "srv-caregiving",
      name: "Home caregiver",
      basePrice: 450,
      shortDescription: "In-home care and practical support.",
    },
  ].entries()) {
    const c = await insert(tx, "service_categories", {
      name: trades[i],
      sort_order: i,
    });
    const slug = s.id.replace("srv-", "");
    const srv = await insert(tx, "services", {
      category_id: c.id,
      slug,
      trade: trades[i],
      name: s.name,
      description: s.shortDescription,
      starting_rate: s.basePrice,
      is_emergency_eligible: true,
      estimated_duration_minutes: 60,
    });
    const sk = await insert(tx, "skills", { name: trades[i] });
    skills[trades[i]] = sk;
    await insert(tx, "service_required_skills", {
      service_id: srv.id,
      skill_id: sk.id,
    });
    await insert(tx, "service_prices", {
      service_id: srv.id,
      labour_charge: [800, 650, 1200, 900, 1299, 650, 700, 1100, 650][i],
    });
    services[trades[i]] = srv;
  }
  const workers = {};
  async function makeWorker(spec) {
    const u = await demoUser(spec.name, spec.key, "worker");
    const member = await insert(tx, "cooperative_memberships", {
      society_id: spec.society,
      user_id: u.id,
      membership_status: spec.application ? "pending" : "active",
      review_state: spec.application ? "in_review" : "approved",
    });
    await insert(tx, "worker_profiles", {
      user_id: u.id,
      membership_id: member.id,
      worker_code: spec.key,
      trade: spec.trade,
      years_experience: spec.years ?? 3,
      verification_status: spec.verified ? "approved" : "pending",
      availability_status: spec.available ? "available" : "unavailable",
      average_rating: spec.rating ?? 0,
      completed_jobs: spec.jobs ?? 0,
      city: spec.city,
      locality: spec.locality ?? spec.city,
      hourly_rate: spec.rate ?? 450,
      sample_distance: spec.distance ?? null,
      passport_code: spec.passport ?? "HG-" + spec.key.toUpperCase(),
      valid_through: "2027-12-31",
      geo_skill: spec.geo ?? null,
      benefits: JSON.stringify(spec.benefits ?? {}),
      opening_earnings: JSON.stringify(spec.earnings ?? {}),
    });
    if (spec.lat != null)
      await tx.query(
        "UPDATE worker_profiles SET current_location=ST_SetSRID(ST_MakePoint($1,$2),4326)::geography WHERE user_id=$3",
        [spec.lng, spec.lat, u.id],
      );
    await insert(tx, "worker_skills", {
      worker_id: u.id,
      skill_id: skills[spec.skill].id,
      verification_status: spec.verified ? "approved" : "pending",
      proficiency_level: "advanced",
    });
    await insert(tx, "welfare_wallets", {
      worker_id: u.id,
      current_balance: spec.benefits?.currentBalance ?? 0,
    });
    for (const pillar of pillars) {
      await insert(tx, "worker_documents", {
        worker_id: u.id,
        document_type: pillar,
        label:
          spec.evidence?.[pillar] ??
          {
            identity: "Society identity attestation",
            qualification: "Trade certificate",
            background: "Background clearance",
          }[pillar],
        file_url: "sample:attestation",
        verification_status:
          spec.checks?.[pillar] ?? (spec.verified ? "approved" : "pending"),
      });
    }
    workers[spec.key] = u;
    return u;
  }
  for (const [i, w] of MOCK_WORKERS.entries()) {
    const skill = ["Electrical", "Solar", "Plumbing", "Cooling", "Electrical"][
      i
    ];
    const u = await makeWorker({
      key: w.id,
      name: w.name,
      trade: w.primarySkill,
      skill,
      society: coop[w.cooperativeSocietyId].id,
      verified: w.verification.overallStatus === "verified",
      available: w.isAvailable,
      city: w.city,
      locality: w.locality,
      rate: w.hourlyRate,
      distance: w.distanceKm,
      years: w.experienceYears,
      rating: w.rating,
      jobs: w.completedJobsCount,
      passport: w.passport.passportId,
      benefits: w.welfare,
      earnings: {
        day: w.earningsToday,
        month: w.earningsThisMonth,
        asOf: new Date().toISOString().slice(0, 10),
      },
      lat: [12.981, 12.992, 19.076, 12.965, 18.52][i],
      lng: [77.642, 77.65, 72.877, 77.63, 73.85][i],
    });
    await tx.query(
      "UPDATE worker_profiles SET valid_through=$2 WHERE user_id=$1",
      [u.id, w.passport.validThrough],
    );
    for (const s of w.passport.skills)
      await insert(tx, "certifications", {
        worker_id: u.id,
        issuing_authority: s.accreditedBy,
        certificate_name: s.name,
        issue_date: s.certifiedDate,
        verification_status:
          w.verification.qualification.status === "verified"
            ? "approved"
            : "pending",
      });
    for (const t of w.passport.trainingHistory)
      await insert(tx, "worker_training_records", {
        worker_id: u.id,
        course_title: t.courseName,
        provider: t.institute,
        completed_on: t.completionDate,
        verification_status: "approved",
      });
  }
  const geoTrades = {
    electrician: "Electrical",
    plumber: "Plumbing",
    caregiver: "Caregiving",
    cleaner: "Cleaning",
    carpenter: "Carpentry",
  };
  for (const g of samples.geoWorkers) {
    await makeWorker({
      key: g.code,
      name: g.name,
      trade: geoTrades[g.skill],
      skill: geoTrades[g.skill],
      geo: g.skill,
      society: geoSoc.id,
      verified: g.verified,
      available: g.available,
      city: "Phagwara",
      lat: g.lat,
      lng: g.lng,
      rating: g.rating,
    });
  }
  for (const [i, a] of MOCK_VERIFICATION_APPLICATIONS.entries()) {
    const checks = Object.fromEntries(
      pillars.map((k) => [
        k,
        a[k + "Status"] === "verified" ? "approved" : "pending",
      ]),
    );
    const u = await makeWorker({
      key: a.workerId,
      name: a.workerName,
      trade: a.trade,
      skill: ["Cooling", "Solar", "Plumbing"][i],
      society: central,
      application: true,
      verified: false,
      available: false,
      city: "Bengaluru",
      years: a.experienceYears,
      checks,
      evidence: Object.fromEntries(
        pillars.map((k) => [k, a.documents[k].type]),
      ),
    });
    for (const n of a.auditNotes)
      await audit(tx, admin.id, "membership", u.id, "Review note", n);
  }
  for (const e of samples.employees) {
    const emp = await insert(tx, "employees", {
      code: e.code,
      name: e.name,
      trade: e.trade,
      hub: e.hub,
      years: e.years,
      society_id: central,
      applied: e.appliedDate,
    });
    for (const p of pillars)
      await insert(tx, "employee_checks", {
        employee_id: emp.id,
        pillar: p,
        status: e.checks[p] === "verified" ? "approved" : "pending",
        evidence: e.evidence[p],
      });
    await audit(
      tx,
      admin.id,
      "employee",
      emp.id,
      "Intake recorded",
      "Employee record opened for review.",
    );
  }
  for (const s of ["Health cover", "Pension", "Emergency relief", "Training"])
    await insert(tx, "welfare_funds", {
      federation_id: fed.id,
      name: s,
      contribution_value: 6,
    });
  const now = Date.now(),
    when = (h) => new Date(now + h * 3600000).toISOString();
  const ramesh = workers[MOCK_WORKERS[0].id].id,
    sunita = workers[MOCK_WORKERS[1].id].id;
  for (const [code, trade, base, worker, status, hours] of [
    ["HG-8819", "Electrical", 800, ramesh, "worker_on_the_way", 0],
    ["HG-8820", "Solar", 1200, sunita, "completed", -24],
    ["HG-8821", "Electrical", 800, ramesh, "offered", 3],
  ]) {
    const b = await createBooking(tx, {
      code,
      customer: customer.id,
      service: services[trade].id,
      society: central,
      address: "12th Main, Indiranagar",
      when: when(hours),
      note:
        trade === "Electrical"
          ? "Diagnose a tripping circuit"
          : "Rooftop solar inspection",
      base,
    });
    await updateStage(tx, b, "matching", admin.id, "Finding verified workers");
    await offer(tx, b, worker, admin.id, trade === "Solar" ? 2.8 : 1.4);
    if (status !== "offered") {
      await tx.query(
        "UPDATE booking_assignments SET assignment_status=$2,responded_at=now() WHERE booking_id=$1",
        [b.id, status === "completed" ? "completed" : "accepted"],
      );
      await updateStage(tx, b, "confirmed", worker, "Worker accepted");
      await updateStage(tx, b, "worker_on_the_way", worker, "On the way");
      if (status === "completed") {
        await tx.query("UPDATE bookings SET arrived_at=now() WHERE id=$1", [
          b.id,
        ]);
        await history(tx, b.id, b.status, b.status, worker, "Worker arrived");
        await updateStage(tx, b, "in_progress", worker, "Service started");
        await updateStage(tx, b, "completed", worker, "Service completed");
      }
    }
  }
  for (const [i, r] of MOCK_UNASSIGNED_REQUESTS.entries()) {
    const u = await demoUser(r.customerName, "request-" + i, "customer");
    const b = await createBooking(tx, {
      code: r.bookingCode,
      customer: u.id,
      service: services[i === 1 ? "Solar" : "Electrical"].id,
      society: central,
      address: r.locality,
      when: when(5 + i * 2),
      note: r.serviceCategory,
      base: r.suggestedFee,
      urgency: r.urgency === "Emergency" ? "emergency" : "normal",
    });
    if (i === 2)
      await tx.query("UPDATE bookings SET escalated=true WHERE id=$1", [b.id]);
  }
  for (const p of MOCK_POLICY_PROPOSALS)
    await insert(tx, "policies", {
      title: p.title,
      category: p.category,
      description: p.description,
      impact: p.impactSummary,
      proposed_by: p.proposedBy,
      status: p.status,
    });
  for (const g of MOCK_SKILL_GAPS)
    await insert(tx, "training_programs", {
      federation_id: fed.id,
      title: g.recommendedTraining,
      description:
        g.trade + " · " + g.shortagePercentage + "% shortage · " + g.urgency,
      capacity: 30,
    });
  const ent = MOCK_ENTERPRISE_DATA[0],
    fac = {};
  const contract = await insert(tx, "enterprise_contracts", {
    coordinator: enterprise.id,
    client: ent.clientName,
    tier: ent.contractTier,
    covered: ent.totalFacilitiesCovered,
    starts: ent.validFrom,
    ends: ent.validThrough,
    billing: JSON.stringify(ent.billingSummary),
  });
  for (const f of ent.facilities)
    fac[f.id] = await insert(tx, "facilities", {
      contract_id: contract.id,
      name: f.name,
      city: f.city,
      address: f.address,
      budget: f.monthlyServiceBudget,
      society_id:
        Object.values(coop).find((c) => c.name === f.assignedSupervisingSociety)
          ?.id ?? central,
    });
  for (const t of ent.activeTickets)
    await insert(tx, "crew_requests", {
      code: t.ticketCode,
      facility_id: fac[t.facilityId].id,
      service: t.serviceType,
      crew: t.assignedWorkersCount,
      recurrence: t.recurrence,
      scheduled: t.scheduledDate,
      status: t.status,
      cost: t.totalCost,
      sla: t.slaCompliance,
    });
}
