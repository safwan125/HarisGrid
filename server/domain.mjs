import {
  randomBytes,
  scrypt as derive,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
const scrypt = promisify(derive);
export const samples = JSON.parse(
  readFileSync(
    new URL("./fixtures/team-samples.json", import.meta.url),
    "utf8",
  ),
);
export const pillars = ["identity", "qualification", "background"];
export const roles = {
  customer: "customer",
  worker: "worker",
  platform_admin: "admin",
  society_admin: "admin",
  federation_admin: "federation",
  enterprise: "enterprise",
};
export class Problem extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function requireThat(ok, message, status = 400) {
  if (!ok) throw new Problem(status, message);
}
export function str(value, label, max = 500, min = 1) {
  requireThat(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.trim().length <= max,
    "Enter a valid " + label + ".",
  );
  return value.trim();
}
export function choice(value, options, label) {
  requireThat(options.includes(value), "Choose a valid " + label + ".");
  return value;
}
export function num(value, min, max, label, integer = false) {
  requireThat(
    (typeof value === "number" ||
      (typeof value === "string" && value.trim() !== "")) &&
      Number.isFinite(Number(value)) &&
      Number(value) >= min &&
      Number(value) <= max &&
      (!integer || Number.isInteger(Number(value))),
    "Enter a valid " + label + ".",
  );
  return Number(value);
}
export function uuid(value) {
  requireThat(
    typeof value === "string" &&
      /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value),
    "Invalid record reference.",
  );
  return value;
}
export async function passwordHash(value) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await scrypt(value, salt, 64)).toString("hex");
}
export async function passwordMatches(value, stored) {
  const [salt, hex] = stored.split(":");
  if (!hex) return false;
  return timingSafeEqual(
    await scrypt(value, salt, 64),
    Buffer.from(hex, "hex"),
  );
}
export const digest = (v) => createHash("sha256").update(v).digest("hex");
const round = (v) => Math.round(v * 100) / 100;
export function quote(base, travel = round(base / 10)) {
  const worker = round(base * 0.8),
    cooperative = round(base * 0.1),
    welfare = round(base * 0.06),
    platform = round(base - worker - cooperative - welfare),
    tax = round(base * 0.18);
  return {
    base,
    worker,
    cooperative,
    welfare,
    platform,
    travel,
    tax,
    total: round(base + travel + tax),
  };
}
export function forecast(service, region) {
  const m = samples.intelligence;
  choice(service, Object.keys(m.serviceBase), "service");
  choice(region, Object.keys(m.regionMult), "society");
  const days = m.dayFactors.map((v) =>
    Math.round(
      ((m.serviceBase[service] * m.regionMult[region] * v) / 7) *
        m.forecastMultiplier,
    ),
  );
  return {
    days,
    total: days.reduce((a, b) => a + b, 0),
    confidence: 82 + ((service.length + region.length) % 10),
  };
}
export function ranking(service, weights) {
  const m = samples.intelligence;
  choice(service, ["Plumbing", "Electrical", "Cleaning"], "trade");
  requireThat(
    Array.isArray(weights) && weights.length === 6,
    "Provide all six weights.",
  );
  const validated = weights.map((w) => num(w, 0, 100, "weight"));
  const sum = validated.reduce((a, b) => a + b, 0);
  requireThat(sum > 0, "At least one weight must be above zero.");
  return m.workers
    .filter((w) => w.eligible)
    .map((w) => {
      const factors = [
        w.skills[service],
        w.cert,
        w.distance,
        w.availability,
        w.experience,
        w.performance,
      ];
      return {
        name: w.name,
        factors,
        score: round(
          factors.reduce((v, f, i) => v + f * validated[i], 0) / sum,
        ),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function capacity(region) {
  const m = samples.intelligence;
  choice(region, Object.keys(m.capacity), "region");
  const rows = m.capacity[region].map((r) => ({
    ...r,
    gap: Math.max(0, r.demand - r.supply),
  }));
  return { rows, shortage: rows.reduce((v, r) => v + r.gap, 0) };
}
