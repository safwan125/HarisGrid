import { mkdir, open, readFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { postgis } from "@electric-sql/pglite-postgis";
import pg from "pg";
import { seed, preservePassportRecords } from "./seed.mjs";

export const many = async (db, sql, args = []) =>
  (await db.query(sql, args)).rows;
export const one = async (db, sql, args = []) => (await many(db, sql, args))[0];
export async function insert(db, table, fields) {
  // Callers supply known table and column names. All values use query parameters.
  const names = Object.keys(fields);
  return one(
    db,
    "INSERT INTO " +
      table +
      " (" +
      names.join(",") +
      ") VALUES (" +
      names.map((_, i) => "$" + (i + 1)).join(",") +
      ") RETURNING *",
    Object.values(fields),
  );
}
async function claimDirectory(dir) {
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, "harisgrid-owner.lock");
  let handle;
  try {
    handle = await open(file, "wx");
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const pid = Number(await readFile(file, "utf8"));
    if (!Number.isSafeInteger(pid) || pid <= 0)
      throw Error("The database is opening in another process.");
    try {
      process.kill(pid, 0);
    } catch (probe) {
      if (probe.code === "ESRCH") {
        await unlink(file);
        return claimDirectory(dir);
      }
    }
    throw Error(
      "The HarisGrid database is already open. Use the running server or a separate HARISGRID_DATA directory.",
    );
  }
  await handle.writeFile(String(process.pid));
  await handle.close();
  return () => unlink(file);
}
export async function openDatabase(options = {}) {
  const url = options.url ?? process.env.DATABASE_URL;
  let db, release;
  if (url) {
    const pool = new pg.Pool({ connectionString: url });
    db = {
      query: (s, p) => pool.query(s, p),
      close: () => pool.end(),
      transaction: async (fn) => {
        const c = await pool.connect();
        try {
          await c.query("BEGIN");
          const result = await fn(c);
          await c.query("COMMIT");
          return result;
        } catch (e) {
          await c.query("ROLLBACK");
          throw e;
        } finally {
          c.release();
        }
      },
    };
  } else {
    const dir = options.dir ?? process.env.HARISGRID_DATA ?? ".harisgrid";
    if (dir !== "memory://") release = await claimDirectory(path.resolve(dir));
    try {
      db = new PGlite({
        dataDir:
          dir === "memory://"
            ? undefined
            : path.join(path.resolve(dir), "postgres"),
        extensions: { pgcrypto, postgis },
      });
      await db.waitReady;
    } catch (e) {
      await release?.();
      throw e;
    }
  }
  try {
    await db.transaction(async (tx) => {
      if (url) await tx.query("SELECT pg_advisory_xact_lock(20481602)");
      const run = (s) => (tx.exec ? tx.exec(s) : tx.query(s));
      await run(
        "CREATE TABLE IF NOT EXISTS harisgrid_migrations(name text PRIMARY KEY, applied_at timestamptz DEFAULT now())",
      );
      for (const name of (await readdir("database/migrations"))
        .filter((n) => n.endsWith(".sql"))
        .sort()) {
        if (
          await one(tx, "SELECT name FROM harisgrid_migrations WHERE name=$1", [
            name,
          ])
        )
          continue;
        await run(
          await readFile(path.join("database/migrations", name), "utf8"),
        );
        await tx.query("INSERT INTO harisgrid_migrations(name) VALUES ($1)", [
          name,
        ]);
      }
      if (
        !(await one(
          tx,
          "SELECT id FROM platform_settings WHERE setting_key='sample_catalogue_v1'",
        ))
      ) {
        await seed(tx);
        await tx.query(
          "INSERT INTO platform_settings(setting_key,setting_value) VALUES ('sample_catalogue_v1','true')",
        );
      }
      if (
        !(await one(
          tx,
          "SELECT 1 FROM platform_settings WHERE setting_key='passport_history_v1'",
        ))
      ) {
        await preservePassportRecords(tx);
        await tx.query(
          "INSERT INTO platform_settings(setting_key,setting_value) VALUES ('passport_history_v1','true')",
        );
      }
    });
  } catch (e) {
    await db.close();
    await release?.();
    throw e;
  }
  return {
    db,
    close: async () => {
      await db.close();
      await release?.();
    },
  };
}
