import { createServer } from "node:http";

import env from "@next/env";
import { openDatabase } from "./database.mjs";
import { makeApi } from "./http.mjs";
const dev = !process.argv.includes("--production");
process.env.NODE_ENV = dev ? "development" : "production";
const { default: next } = await import("next");
env.loadEnvConfig(process.cwd(), dev);
function option(...names) {
  const i = process.argv.findIndex((x) => names.includes(x));
  return i < 0 ? undefined : process.argv[i + 1];
}
const host =
  option("--hostname", "--host", "-H") ??
  process.env.HARISGRID_HOST ??
  "127.0.0.1";
const port = Number(option("--port", "-p") ?? process.env.PORT ?? 3000);
const loopback = ["127.0.0.1", "localhost", "::1"].includes(host);
if (!loopback && !process.env.HARISGRID_ORIGIN)
  throw Error(
    "Set HARISGRID_ORIGIN to the public origin before exposing the server.",
  );
const origin =
  process.env.HARISGRID_ORIGIN ??
  "http://" + (host === "::1" ? "[::1]" : host) + ":" + port;
const nextApp = next({ dev, hostname: host, port });
const store = await openDatabase();
const api = makeApi(store.db, {
  origin,
  demo:
    loopback &&
    ["127.0.0.1", "localhost", "[::1]"].includes(new URL(origin).hostname) &&
    process.env.HARISGRID_DEMO !== "false",
});
const discardOldSignals = () =>
  store.db.query(
    "DELETE FROM dispatch_tracking WHERE last_seen < now()-interval '24 hours'",
  );
await discardOldSignals();
const retention = setInterval(() => {
  discardOldSignals().catch((e) =>
    console.error("Location retention:", e.message),
  );
}, 3600000);
retention.unref();
await nextApp.prepare();
const handle = nextApp.getRequestHandler();
const server = createServer((req, res) =>
  req.url?.startsWith("/api/") ? api(req, res) : handle(req, res),
);
server.on("error", async (e) => {
  console.error(e.message);
  await store.close();
  process.exit(1);
});
server.listen(port, host, () => console.log("HarisGrid is ready at " + origin));
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  clearInterval(retention);
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  await nextApp.close();
  await store.close();
  process.exit(0);
}
// The isolated acceptance runner uses IPC to close the database cleanly on Windows.
if (process.send)
  process.on("message", (message) => {
    if (message === "close-test-server") void stop();
  });
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
