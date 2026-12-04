import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { openDatabase, one } from "../server/database.mjs";
import { makeApi } from "../server/http.mjs";
let store, server, origin, temp;
before(async () => {
  temp = await mkdtemp(path.join(os.tmpdir(), "harisgrid-test-"));
  store = await openDatabase({ url: "", dir: temp });
  server = createServer((req, res) => handler(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  const handler = makeApi(store.db, { origin, demo: true });
});
after(async () => {
  if (server) await new Promise((r) => server.close(r));
  await store?.close();
  if (
    temp &&
    path.dirname(path.resolve(temp)) === path.resolve(os.tmpdir()) &&
    path.basename(temp).startsWith("harisgrid-test-")
  )
    await rm(temp, { recursive: true, force: true });
});
async function req(
  route,
  { cookie, body, key, expected = 200, headers = {} } = {},
) {
  const res = await fetch(origin + "/api/" + route, {
    method: body ? "POST" : "GET",
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(body ? { "content-type": "application/json" } : {}),
      ...(key ? { "idempotency-key": key } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (res.headers.get("content-type") ?? "").includes(
    "application/json",
  )
    ? await res.json()
    : Buffer.from(await res.arrayBuffer());
  assert.equal(
    res.status,
    expected,
    route + " " + JSON.stringify(data).slice(0, 260),
  );
  return { data, cookie: res.headers.get("set-cookie")?.split(";")[0] };
}
const login = async (role, worker) =>
  (await req("auth/demo", { body: { role, worker } })).cookie;
const act = (cookie, name, body, expected = 200, key = randomUUID()) =>
  req("actions/" + name, { cookie, body, key, expected });
const state = async (cookie) => (await req("workspace", { cookie })).data;
test("schema, PostGIS, catalogue, five role-scoped dashboards and public credential", async () => {
  const sql = await one(
    store.db,
    "SELECT postgis_lib_version() AS version, to_regclass('workforce_allocation_recommendations') AS model",
  );
  assert.ok(sql.version);
  assert.ok(sql.model);
  await req("workspace", { expected: 401 });
  const { data: catalogue } = await req("catalogue");
  assert.equal(catalogue.services.length, 9);
  for (const role of [
    "customer",
    "worker",
    "admin",
    "federation",
    "enterprise",
  ]) {
    const s = await state(await login(role));
    assert.equal(s.user.role, role);
    if (role === "admin") assert.equal(s.employees.length, 3);
    else assert.equal(s.employees, undefined);
  }
  const { data: p } = await req("passports/KSP-BSS-2024-0982");
  assert.equal(p.name, "Ramesh Kumar Sharma");
  assert.equal(p.checks.length, 3);
  assert.ok(!JSON.stringify(p).includes("file_url"));
  const qr = await req("passports/KSP-BSS-2024-0982?qr=1");
  assert.equal(qr.data.subarray(1, 4).toString(), "PNG");
});
test("registration, real login, role boundary, offer, lifecycle, idempotent settlement, support and refund", async () => {
  const email = "priya.test@example.invalid",
    password = "ten-letters-in-a-row";
  const reg = await req("auth/register", {
    body: { email, password, name: "Test customer", role: "customer" },
  });
  const admin = await login("admin"),
    worker = await login("worker");
  const customer = (await req("auth/login", { body: { email, password } }))
    .cookie;
  assert.equal((await state(customer)).bookings.length, 0);
  await act(customer, "employee", { name: "Invalid" }, 403);
  await req("actions/availability", {
    cookie: worker,
    body: { available: false },
    key: randomUUID(),
    expected: 403,
    headers: { origin: "https://outside.invalid" },
  });
  const cat = (await req("catalogue")).data;
  const s = cat.services.find((x) => x.trade === "Electrical"),
    w = cat.workers.find((x) => x.name === "Ramesh Kumar Sharma");
  const { data: book } = await act(customer, "book", {
    service: s.id,
    address: "Team workspace",
    city: "Bengaluru",
    when: new Date(Date.now() + 10 * 86400000).toISOString(),
    notes: "Inspect main circuit",
  });
  const matches = (await state(admin)).matches[book.id];
  assert.ok(matches.some((m) => m.id === w.id && m.score > 0));
  await act(admin, "allocate", { id: book.id, worker: w.id });
  const recommendation = await one(
    store.db,
    "SELECT rec.rank_position,rec.certification_score::float AS certification FROM worker_match_recommendations rec JOIN matching_runs r ON r.id=rec.matching_run_id WHERE r.booking_id=$1 AND rec.worker_id=$2 LIMIT 1",
    [book.id, w.id],
  );
  assert.equal(recommendation.certification, 100);
  await act(worker, "stage", { id: book.id, step: "accept" });
  await act(customer, "pay", { id: book.id, method: "upi" }, 409);
  await act(customer, "message", {
    id: book.id,
    message: "Please use the side entrance.",
  });
  assert.equal(
    (await state(worker)).bookings.find((x) => x.id === book.id).messages[0]
      .body,
    "Please use the side entrance.",
  );
  await act(worker, "contact", { phone: "+910000000000" });
  assert.equal(
    (await state(customer)).bookings.find((x) => x.id === book.id).contact,
    "+910000000000",
  );
  const other = await login("customer");
  await act(other, "cancel", { id: book.id, reason: "Not my booking" }, 403);
  for (const step of ["travel", "location", "arrive", "start", "complete"]) {
    await act(worker, "stage", { id: book.id, step, lat: 12.97, lng: 77.64 });
  }
  await act(
    worker,
    "stage",
    { id: book.id, step: "location", lat: 12, lng: 77 },
    403,
  );
  const beforeWallet = (await state(worker)).profile.balance;
  const key = randomUUID();
  await Promise.all([
    act(customer, "pay", { id: book.id, method: "upi" }, 200, key),
    act(customer, "pay", { id: book.id, method: "upi" }, 200, key),
  ]);
  const paid = (await state(customer)).bookings[0];
  assert.equal(paid.total, 1024);
  assert.equal(paid.payment.status, "paid");
  assert.equal(paid.signal, null);
  assert.equal((await state(worker)).profile.balance, beforeWallet + 48);
  const l = await one(
    store.db,
    "SELECT count(*)::int AS n,sum(amount)::float AS total FROM financial_ledger WHERE reference_id=$1",
    [book.id],
  );
  assert.equal(l.n, 4);
  assert.equal(l.total, 880);
  await act(customer, "review", {
    id: book.id,
    rating: 5,
    comment: "Excellent work.",
  });
  await act(customer, "complaint", {
    id: book.id,
    category: "Payment",
    description: "Please check the invoice.",
  });
  const c = (await state(admin)).cases.find((x) => x.code === paid.code);
  await act(admin, "resolve", {
    id: c.id,
    note: "Reviewed with the customer.",
  });
  await act(admin, "refund", { id: book.id, reason: "Requested correction" });
  assert.equal((await state(customer)).bookings[0].payment.status, "refunded");
  assert.equal((await state(worker)).profile.balance, beforeWallet);
  await req("auth/logout", { cookie: reg.cookie, body: {} });
  await req("workspace", { cookie: reg.cookie, expected: 401 });
});
test("employee evidence, independent decisions, membership approval gate and welfare request", async () => {
  const admin = await login("admin"),
    worker = await login("worker");
  const { data: e } = await act(admin, "employee", {
    name: "New employee",
    trade: "Electrical",
    hub: "Central",
    years: 4,
  });
  await act(
    admin,
    "verify",
    {
      id: e.id,
      kind: "employee",
      op: "check",
      pillar: "identity",
      status: "approved",
    },
    409,
  );
  await act(admin, "evidence", {
    id: e.id,
    kind: "employee",
    pillar: "identity",
    name: "sample.pdf",
    contents: Buffer.from("%PDF-1.4\nDemo evidence").toString("base64"),
  });
  await act(admin, "verify", {
    id: e.id,
    kind: "employee",
    op: "check",
    pillar: "identity",
    status: "approved",
    note: "Reviewed sample",
  });
  const emp = (await state(admin)).employees.find((x) => x.id === e.id);
  assert.equal(emp.checks.filter((c) => c.status === "approved").length, 1);
  assert.ok(emp.audit.length >= 3);
  const file = emp.checks.find((x) => x.pillar === "identity").file.slice(5);
  await req(file, { cookie: worker, expected: 403 });
  assert.ok((await req(file, { cookie: admin })).data.length);
  const user = (
    await req("auth/register", {
      body: {
        email: "worker@crew.invalid",
        password: "a-long-passphrase",
        name: "New Worker",
        role: "worker",
        city: "Bengaluru",
        trade: "Solar",
      },
    })
  ).cookie;
  const application = (await state(user)).members[0];
  await act(
    admin,
    "verify",
    { kind: "membership", id: application.id, op: "approve" },
    409,
  );
  for (const p of ["identity", "qualification", "background"]) {
    await act(user, "evidence", {
      kind: "membership",
      id: application.id,
      pillar: p,
      name: p + ".pdf",
      contents: Buffer.from("%PDF-1.4 test").toString("base64"),
    });
    await act(admin, "verify", {
      id: application.id,
      kind: "membership",
      op: "check",
      pillar: p,
      status: "approved",
    });
  }
  await act(admin, "verify", {
    kind: "membership",
    id: application.id,
    op: "approve",
  });
  assert.equal((await state(user)).profile.verification, "approved");
  await act(worker, "claim", {
    type: "Emergency relief",
    amount: 500,
    reason: "Sample repair",
  });
  const c = (await state(admin)).claims.find(
    (x) => x.reason === "Sample repair",
  );
  await act(admin, "reviewClaim", { id: c.id, status: "approved" });
  assert.equal(
    (await state(worker)).claims.find((x) => x.id === c.id).status,
    "approved",
  );
});
test("GeoDispatch checks distance, eligibility, first consent and withdrawal", async () => {
  const admin = await login("admin"),
    input = {
      lat: 31.2585,
      lng: 75.7075,
      radius: 10,
      skill: "electrician",
      mode: "emergency",
    };
  const geo = (
    await req("geo?" + new URLSearchParams(input), { cookie: admin })
  ).data;
  assert.deepEqual(
    geo.shortlist.map((w) => w.code),
    ["W-101", "W-102", "W-113"],
  );
  assert.ok(Math.abs(geo.shortlist[0].metres - 677) < 2);
  const d = (await act(admin, "dispatch", input)).data;
  const a = await login("worker", geo.shortlist[1].id),
    b = await login("worker", geo.shortlist[0].id);
  await act(a, "stage", { id: d.id, step: "accept" });
  await act(b, "stage", { id: d.id, step: "accept" }, 409);
  const booking = (await state(admin)).bookings.find((x) => x.id === d.id);
  assert.equal(booking.offers.filter((x) => x.status === "accepted").length, 1);
  assert.equal(
    booking.offers.filter((x) => x.status === "withdrawn").length,
    2,
  );
  await act(a, "stage", { id: d.id, step: "travel" });
  await act(a, "stage", {
    id: d.id,
    step: "location",
    lat: 31.265,
    lng: 75.712,
  });
  const route = (await req("routes/" + d.id, { cookie: admin })).data;
  assert.equal(route.mode, "direct");
  assert.ok(route.metres > 0);
  await req("routes/" + d.id, { cookie: b, expected: 403 });
  await act(a, "stage", { id: d.id, step: "arrive" });
  assert.equal((await req("routes/" + d.id, { cookie: a })).data.mode, "ended");
});
test("forecast, custom weights, capacity, federated policies and enterprise campus selection", async () => {
  const fed = await login("federation"),
    ent = await login("enterprise"),
    admin = await login("admin");
  const f = (
    await act(fed, "plan", {
      kind: "forecast",
      service: "Plumbing",
      region: "Society A",
    })
  ).data.result;
  assert.deepEqual(f.days, [4, 5, 5, 6, 6, 6, 7]);
  assert.equal(f.confidence, 89);
  const match = (
    await act(fed, "plan", {
      kind: "matching",
      service: "Plumbing",
      weights: [30, 15, 15, 15, 10, 15],
    })
  ).data.result;
  assert.deepEqual(
    match.ranks.map((r) => r.score),
    [93.25, 88.05, 83.5],
  );
  await act(
    fed,
    "plan",
    { kind: "matching", service: "Electrical", weights: [0, 0, 0, 0, 0, 0] },
    400,
  );
  const cap = (
    await act(fed, "plan", { kind: "capacity", region: "Society A" })
  ).data.result;
  assert.equal(cap.shortage, 21);
  await act(fed, "plan", {
    kind: "feedback",
    worker: "Asha",
    rating: 4,
    outcome: "cancelled",
    note: "Customer rescheduled",
  });
  const policy = (await state(fed)).policies[0];
  await act(fed, "policy", { id: policy.id, status: "Ratified" });
  const fac = (await state(ent)).facilities.find((f) => f.city === "Pune"),
    input = {
      facility: fac.id,
      crew: 7,
      scheduled: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      recurrence: "Weekly",
      service: "Water treatment",
    };
  await act(ent, "crew", { ...input, crew: 13 }, 400);
  const t = (await act(ent, "crew", input)).data;
  const ticket = (await state(ent)).tickets.find((x) => x.id === t.id);
  assert.equal(ticket.city, "Pune");
  assert.equal(ticket.crew, 7);
  await act(admin, "ticket", { id: t.id });
  assert.equal(
    (await state(ent)).tickets.find((x) => x.id === t.id).status,
    "Scheduled",
  );
});
test("saved records and migrations survive a clean server and embedded database restart", async () => {
  await new Promise((r) => server.close(r));
  server = null;
  await store.close();
  store = await openDatabase({ url: "", dir: temp });
  const employee = await one(
    store.db,
    "SELECT name FROM employees WHERE name=$1",
    ["New employee"],
  );
  assert.equal(employee.name, "New employee");
  const { n } = await one(
    store.db,
    "SELECT count(*)::int AS n FROM harisgrid_migrations",
  );
  assert.ok(n >= 2);
});
