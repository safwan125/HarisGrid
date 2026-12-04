import { fork } from "node:child_process";
import { createServer } from "node:net";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const reservation = createServer();
reservation.listen(0, "127.0.0.1");
await once(reservation, "listening");
const port = reservation.address().port;
await new Promise((resolve) => reservation.close(resolve));
const directory = await mkdtemp(path.join(tmpdir(), "harisgrid-browser-"));
const origin = "http://127.0.0.1:" + port;
const app = fork("server/start.mjs", ["--production", "--port", String(port)], {
  execArgv: ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON"],
  env: {
    ...process.env,
    DATABASE_URL: "",
    HARISGRID_HOST: "127.0.0.1",
    HARISGRID_ORIGIN: origin,
    HARISGRID_DEMO: "true",
    HARISGRID_DATA: directory,
  },
  stdio: ["ignore", "pipe", "pipe", "ipc"],
});
app.stdout.on("data", (data) => process.stdout.write(data));
app.stderr.on("data", (data) => process.stderr.write(data));
const closed = once(app, "exit");
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (app.exitCode !== null)
      throw Error("The production server exited during startup.");
    try {
      ready = (
        await fetch(origin + "/api/health", {
          signal: AbortSignal.timeout(2000),
        })
      ).ok;
    } catch {}
    if (ready) break;
    await delay(1000);
  }
  if (!ready) throw Error("The isolated server did not become ready.");
  process.env.HARISGRID_TEST_ORIGIN = origin;
  process.env.HARISGRID_ISOLATED_JOURNEY = "true";
  await import("./browser.mjs");
} finally {
  if (app.exitCode === null && app.connected) app.send("close-test-server");
  const timer = setTimeout(() => app.kill(), 10000);
  await closed;
  clearTimeout(timer);
  if (
    path.dirname(path.resolve(directory)) === path.resolve(tmpdir()) &&
    path.basename(directory).startsWith("harisgrid-browser-")
  )
    await rm(directory, { recursive: true, force: true });
}
