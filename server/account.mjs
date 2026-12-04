import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import env from "@next/env";
import { openDatabase, one, insert } from "./database.mjs";
import { str, choice, passwordHash, requireThat } from "./domain.mjs";
import { userRecord } from "./records.mjs";
env.loadEnvConfig(process.cwd(), true);
const types = {
  admin: "platform_admin",
  society: "society_admin",
  federation: "federation_admin",
  enterprise: "enterprise",
};
const [role, emailInput, displayName] = process.argv.slice(2);
let store,
  rl,
  hidden = false;
try {
  choice(
    role,
    Object.keys(types),
    "role (admin, society, federation or enterprise)",
  );
  const email = str(emailInput, "email", 254).toLowerCase(),
    name = str(displayName, "display name", 100);
  requireThat(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    "Enter a valid email address.",
  );
  requireThat(
    process.stdin.isTTY,
    "Run this command in an interactive terminal.",
  );
  const output = new Writable({
    write(chunk, encoding, next) {
      if (!hidden) process.stdout.write(chunk, encoding);
      next();
    },
  });
  rl = createInterface({ input: process.stdin, output, terminal: true });
  process.stdout.write("New password (at least 10 characters, hidden): ");
  hidden = true;
  const password = await rl.question("");
  hidden = false;
  process.stdout.write("\n");
  requireThat(
    password.trim() === password &&
      password.length >= 10 &&
      password.length <= 256,
    "Use a password of 10–256 characters, without leading or trailing spaces.",
  );
  const hash = await passwordHash(password);
  let city, facility, address;
  if (role === "society" || role === "enterprise")
    city = str(
      await rl.question(
        "Society city (Bengaluru, Pune, Mumbai, Kochi or New Delhi): ",
      ),
      "city",
      90,
    );
  if (role === "enterprise") {
    facility = str(
      await rl.question("First facility name: "),
      "facility name",
      160,
    );
    address = str(
      await rl.question("Facility address: "),
      "facility address",
      255,
    );
  }
  store = await openDatabase();
  await store.db.transaction(async (tx) => {
    requireThat(
      !(await one(tx, "SELECT 1 FROM users WHERE email=$1", [email])),
      "This email already has an account.",
    );
    const u = await userRecord(tx, { name, email, hash, role: types[role] });
    const society = await one(
      tx,
      "SELECT id,federation_id FROM societies WHERE regional_summary->>'city'=$1",
      [city ?? "Bengaluru"],
    );
    requireThat(society, "Choose a registered society city.");
    if (role === "society")
      await insert(tx, "society_admins", {
        user_id: u.id,
        society_id: society.id,
      });
    if (role === "federation")
      await insert(tx, "federation_admins", {
        user_id: u.id,
        federation_id: society.federation_id,
      });
    if (role === "enterprise") {
      const contract = await insert(tx, "enterprise_contracts", {
        coordinator: u.id,
        client: name,
        tier: "Enterprise service agreement",
        covered: 1,
        starts: new Date().toISOString().slice(0, 10),
        ends: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
        billing: JSON.stringify({
          billedThisQuarter: 0,
          pendingInvoices: 0,
          welfareContributionAccrued: 0,
          complianceAuditPassed: false,
        }),
      });
      await insert(tx, "facilities", {
        contract_id: contract.id,
        name: facility,
        address,
        city,
        budget: 0,
        society_id: society.id,
      });
    }
  });
  console.log("Account created. Sign in from Workspaces.");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  hidden = false;
  rl?.close();
  await store?.close();
}
