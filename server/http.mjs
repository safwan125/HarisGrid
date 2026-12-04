import { randomBytes } from "node:crypto";
import QRCode from "qrcode";
import { one, many, insert } from "./database.mjs";
import {
  digest,
  roles,
  str,
  choice,
  uuid,
  requireThat,
  passwordHash,
  passwordMatches,
  pillars,
  samples,
  Problem,
} from "./domain.mjs";
import { userRecord, audit } from "./records.mjs";
import {
  catalogue,
  passport,
  workspace,
  geoSearch,
  adminAccess,
} from "./reads.mjs";
import { visitRoute } from "./routing.mjs";
import { command } from "./operations.mjs";

const sessionSql =
  "SELECT u.id,concat_ws(' ',u.first_name,u.last_name) AS name,u.email,u.demo,r.code FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id ";
const publicUser = (row) => (row ? { ...row, role: roles[row.code] } : null);
const local = (a) =>
  ["127.0.0.1", "::1", "::ffff:127.0.0.1", "localhost"].includes(a);
async function body(req) {
  requireThat(
    req.headers["content-type"]?.split(";")[0] === "application/json",
    "Use a JSON request.",
    415,
  );
  const parts = [];
  let size = 0;
  for await (const p of req) {
    size += p.length;
    requireThat(size < 2850000, "This attachment is too large.", 413);
    parts.push(p);
  }
  let json;
  try {
    json = JSON.parse(Buffer.concat(parts).toString());
  } catch {
    throw new Problem(400, "Invalid request data.");
  }
  requireThat(
    json && typeof json === "object" && !Array.isArray(json),
    "Invalid request data.",
  );
  return json;
}
export function makeApi(db, { origin, demo = false }) {
  const limits = new Map();
  const secure = origin.startsWith("https:");
  const cookie = (v, age) =>
    "hg_session=" +
    v +
    "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" +
    age +
    (secure ? "; Secure" : "");
  const limiter = (key) => {
    const now = Date.now();
    if (limits.size > 2000)
      for (const [k, v] of limits) if (now > v.until) limits.delete(k);
    const v = limits.get(key);
    if (v && v.until > now) {
      requireThat(
        v.count < 25,
        "Too many attempts. Try again in a few minutes.",
        429,
      );
      v.count++;
    } else limits.set(key, { count: 1, until: now + 600000 });
  };
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const send = (data, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify(data));
    };
    try {
      const url = new URL(req.url, origin);
      const path = url.pathname,
        ip = req.socket.remoteAddress;
      const localDemo = demo && local(ip);
      const token =
        (req.headers.cookie ?? "")
          .split(";")
          .map((s) => s.trim())
          .find((s) => s.startsWith("hg_session="))
          ?.slice(11) ?? "";
      const active = async () =>
        publicUser(
          await one(
            db,
            sessionSql +
              "JOIN app_sessions a ON a.user_id=u.id WHERE a.token_hash=$1 AND a.expires_at>now() AND u.account_status='active'",
            [digest(token)],
          ),
        );
      const auth = async () => {
        const u = await active();
        requireThat(u, "Sign in to open this workspace.", 401);
        return u;
      };
      if (req.method === "GET") {
        if (path === "/api/health") {
          await db.query("SELECT 1");
          return send({ status: "ok" });
        }
        if (path === "/api/session") {
          const workers = localDemo
            ? await many(
                db,
                "SELECT d.id,d.name,d.code FROM worker_directory d JOIN users u ON u.id=d.id WHERE u.demo AND d.verification='approved' ORDER BY d.distance NULLS LAST,d.name",
              )
            : [];
          return send({ user: await active(), demo: localDemo, workers });
        }
        if (path === "/api/catalogue") return send(await catalogue(db));
        if (path === "/api/workspace")
          return send(
            await workspace(db, await auth(), url.searchParams.get("contract")),
          );
        if (path === "/api/geo") {
          const u = await auth();
          requireThat(u.role === "admin", "Dispatch access required.", 403);
          const first = await one(
            db,
            "SELECT society_id FROM worker_directory WHERE geo_skill IS NOT NULL LIMIT 1",
          );
          await adminAccess(db, u, first.society_id);
          return send(
            await geoSearch(db, Object.fromEntries(url.searchParams)),
          );
        }
        if (path.startsWith("/api/routes/"))
          return send(
            await visitRoute(db, await auth(), path.split("/").pop()),
          );
        if (path === "/api/planning") {
          const u = await auth();
          requireThat(
            u.role === "federation" || u.code === "platform_admin",
            "Planning access required.",
            403,
          );
          return send(samples.intelligence);
        }
        if (path.startsWith("/api/passports/")) {
          const code = decodeURIComponent(path.slice("/api/passports/".length));
          requireThat(code.length < 110, "Invalid passport reference.");
          const p = await passport(db, code);
          if (url.searchParams.has("qr")) {
            res.setHeader("Content-Type", "image/png");
            return res.end(
              await QRCode.toBuffer(
                origin + "/verify/" + encodeURIComponent(code),
                {
                  width: 232,
                  margin: 4,
                  color: { dark: "#242019", light: "#fffdf9" },
                },
              ),
            );
          }
          return send(p);
        }
        if (path.startsWith("/api/evidence/")) {
          const u = await auth();
          const f = await one(
            db,
            "SELECT f.*,coalesce(m.society_id,e.society_id) AS society_id FROM private_evidence f LEFT JOIN cooperative_memberships m ON m.user_id=f.owner_id LEFT JOIN employees e ON e.id=f.employee_id WHERE f.id=$1",
            [uuid(path.split("/").pop())],
          );
          requireThat(f, "Evidence not found.", 404);
          if (u.id !== f.owner_id) await adminAccess(db, u, f.society_id);
          res.writeHead(200, {
            "Content-Type": f.mime_type,
            "Content-Disposition": 'attachment; filename="' + f.file_name + '"',
          });
          return res.end(Buffer.from(f.contents));
        }
        throw new Problem(404, "Endpoint unavailable.");
      }
      requireThat(req.method === "POST", "Method unavailable.", 405);
      if (req.headers.origin) {
        const actual = new URL(req.headers.origin);
        const target = new URL(origin);
        const same =
          actual.origin === target.origin ||
          (local(actual.hostname) &&
            local(target.hostname) &&
            actual.protocol === target.protocol &&
            actual.port === target.port);
        requireThat(same, "Request origin does not match this app.", 403);
      }
      const i = await body(req);
      if (path === "/api/auth/logout") {
        await db.query("DELETE FROM app_sessions WHERE token_hash=$1", [
          digest(token),
        ]);
        res.setHeader("Set-Cookie", cookie("", 0));
        return send({ message: "Signed out." });
      }
      if (path.startsWith("/api/auth/")) {
        const mode = path.split("/").pop();
        if (mode !== "demo") limiter(ip + "|" + mode);
        const result = await db.transaction(async (tx) => {
          let id;
          if (mode === "demo") {
            requireThat(
              localDemo,
              "Demo access is disabled on this server.",
              403,
            );
            const r = choice(
              i.role,
              ["customer", "worker", "admin", "federation", "enterprise"],
              "workspace",
            );
            const row =
              r === "worker" && i.worker
                ? await one(
                    tx,
                    "SELECT u.id FROM users u JOIN worker_profiles w ON w.user_id=u.id WHERE u.demo AND u.id=$1",
                    [uuid(i.worker)],
                  )
                : await one(
                    tx,
                    "SELECT id FROM users WHERE demo AND email=$1",
                    [
                      (r === "worker" ? "wrk-ramesh-kumar" : r) +
                        "@demo.harisgrid.invalid",
                    ],
                  );
            requireThat(row, "Demo account unavailable.", 404);
            id = row.id;
          } else if (mode === "login" || mode === "register") {
            const email = str(i.email, "email", 254).toLowerCase(),
              password = str(
                i.password,
                "password",
                256,
                mode === "register" ? 10 : 1,
              );
            requireThat(
              /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
              "Enter a valid email.",
            );
            if (mode === "login") {
              const row = await one(
                tx,
                "SELECT id,password_hash FROM users WHERE email=$1 AND account_status='active' AND NOT demo",
                [email],
              );
              requireThat(
                row && (await passwordMatches(password, row.password_hash)),
                "Email or password is incorrect.",
                401,
              );
              id = row.id;
            } else {
              const role = choice(
                i.role ?? "customer",
                ["customer", "worker"],
                "account type",
              );
              const row = await userRecord(tx, {
                name: str(i.name, "name", 100),
                email,
                hash: await passwordHash(password),
                role,
              });
              id = row.id;
              if (role === "worker") {
                const skill = await one(
                  tx,
                  "SELECT id,name FROM skills WHERE name=$1",
                  [str(i.trade, "trade", 120)],
                );
                requireThat(skill, "Choose a trade from the catalogue.");
                const s = await one(
                  tx,
                  "SELECT id FROM societies WHERE regional_summary->>'city'=$1",
                  [str(i.city, "society city", 120)],
                );
                requireThat(s, "Choose a registered society.");
                const m = await insert(tx, "cooperative_memberships", {
                  user_id: id,
                  society_id: s.id,
                  membership_status: "pending",
                });
                await insert(tx, "worker_profiles", {
                  user_id: id,
                  membership_id: m.id,
                  worker_code: "HGW-" + id,
                  trade: skill.name,
                  city: i.city,
                  passport_code: "HG-" + id,
                  valid_through: new Date(Date.now() + 365 * 86400000)
                    .toISOString()
                    .slice(0, 10),
                });
                await insert(tx, "worker_skills", {
                  worker_id: id,
                  skill_id: skill.id,
                });
                await insert(tx, "welfare_wallets", { worker_id: id });
                for (const p of pillars)
                  await insert(tx, "worker_documents", {
                    worker_id: id,
                    document_type: p,
                    file_url: "pending",
                  });
                await audit(
                  tx,
                  id,
                  "membership",
                  id,
                  "Application submitted",
                  "Awaiting supporting evidence.",
                );
              }
            }
          } else throw new Problem(404, "Sign-in method unavailable.");
          const fresh = randomBytes(32).toString("hex");
          await tx.query(
            "DELETE FROM app_sessions WHERE token_hash=$1 OR expires_at<=now()",
            [digest(token)],
          );
          await tx.query(
            "INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",
            [digest(fresh), id],
          );
          await tx.query("UPDATE users SET last_login_at=now() WHERE id=$1", [
            id,
          ]);
          return {
            user: publicUser(await one(tx, sessionSql + "WHERE u.id=$1", [id])),
            fresh,
          };
        });
        res.setHeader("Set-Cookie", cookie(result.fresh, 604800));
        return send({ user: result.user });
      }
      if (path.startsWith("/api/actions/"))
        return send(
          await command(
            db,
            await auth(),
            path.split("/").pop(),
            i,
            req.headers["idempotency-key"],
          ),
        );
      throw new Problem(404, "Endpoint unavailable.");
    } catch (e) {
      if (e instanceof Problem) return send({ error: e.message }, e.status);
      if (e.code === "23505")
        return send(
          {
            error:
              "This record already exists. Refresh to see the latest state.",
          },
          409,
        );
      if (["23503", "23514", "22P02", "22007"].includes(e.code))
        return send(
          {
            error:
              "Some details are invalid. Check the selected record and try again.",
          },
          400,
        );
      console.error("HarisGrid API failure", e.code || e.name, e.message);
      return send(
        { error: "The request could not be completed. Try again." },
        500,
      );
    }
  };
}
