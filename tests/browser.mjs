import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
const origin = process.env.HARISGRID_TEST_ORIGIN ?? "http://127.0.0.1:3100";
const browser = await chromium.launch({
  channel: process.env.HARISGRID_BROWSER ?? "chrome",
  headless: true,
});
const errors = [];
async function open(page, route, title) {
  await page.goto(origin + route, {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await page
    .getByRole("heading", { name: title, exact: true, level: 1 })
    .waitFor({ timeout: 60000 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "Horizontal overflow on " + route,
  );
  assert.equal(
    await page.locator("main .error").count(),
    0,
    "Visible error on " + route,
  );
}
async function shot(page, label) {
  const dir = process.env.HARISGRID_SCREENSHOTS;
  if (dir) {
    await mkdir(dir, { recursive: true });
    await page.screenshot({
      path: path.join(dir, label + ".png"),
      fullPage: true,
    });
  }
}
async function role(page, name, next, title) {
  await open(
    page,
    "/workspaces?role=" + name,
    "Open the " + name + " workspace",
  );
  await page
    .getByRole("button", { name: "Open " + name + " demo", exact: true })
    .click();
  await page.waitForURL(origin + next, { timeout: 55000 });
  await page
    .getByRole("heading", { level: 1, name: title, exact: true })
    .waitFor();
}
try {
  for (const width of [1280, 390]) {
    const ctx = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(35000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(origin, { timeout: 90000 });
    await page.getByRole("heading", { name: /Skilled hands/ }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(() =>
        document.fonts.check('700 18px "Space Grotesk"'),
      ),
    );
    assert.equal(await page.locator(".service-chips img").count(), 5);
    assert.ok(
      await page
        .locator(".service-chips img")
        .evaluateAll((imgs) =>
          imgs.every(
            (i) =>
              i.complete &&
              i.naturalWidth === 24 &&
              Math.round(i.getBoundingClientRect().width) === 24,
          ),
        ),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await shot(page, "home-" + width);
    await page
      .getByRole("link", { name: "Find a worker", exact: false })
      .last()
      .click();
    await page
      .getByRole("heading", { name: "Find a worker", exact: true })
      .waitFor();
    await page.getByLabel("Search workers").fill("Ramesh");
    await page.getByRole("heading", { name: "Ramesh Kumar Sharma" }).waitFor();
    await page.getByRole("link", { name: "View skill passport" }).click();
    await page
      .getByRole("heading", { name: "Verified skill passport" })
      .waitFor();
    await role(page, "customer", "/customer/dashboard", "Customer dashboard");
    await shot(page, "customer-" + width);
    await page.getByRole("link", { name: "Track this visit" }).click();
    await page.getByRole("heading", { level: 1, name: "On the way" }).waitFor();
    await page.getByText("View visit route", { exact: true }).click();
    await page
      .getByAltText("Illustrative route from the society hub to Indiranagar")
      .waitFor();
    await page.getByRole("link", { name: "View booking charges" }).click();
    await page
      .getByRole("heading", { level: 1, name: "Payment breakdown" })
      .waitFor();
    await role(page, "worker", "/worker/dashboard", "Worker dashboard");
    await shot(page, "worker-" + width);
    await page.getByRole("link", { name: "Review job offer" }).click();
    await page
      .getByRole("button", { name: "Accept offer", exact: true })
      .waitFor();
    await open(page, "/worker/earnings", "Earnings and welfare");
    await open(page, "/worker/passport", "Your skill passport");
    await role(page, "admin", "/admin/dashboard", "Admin dashboard");
    await shot(page, "admin-" + width);
    await page
      .getByRole("link", { name: "Employee verification", exact: true })
      .click();
    await page.getByLabel("Find an employee").fill("EMP-2026-085");
    await page
      .getByRole("heading", { name: "Sunita Devi", exact: true })
      .waitFor();
    await open(page, "/society/verification", "Verification desk");
    await open(page, "/society/allocation", "Job allocation");
    await open(page, "/society/geo-dispatch", "GeoDispatch");
    await page.getByText("1. Ravi Kumar", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Emergency", exact: true }).click();
    await page.getByRole("button", { name: "Send emergency offers" }).waitFor();
    await role(page, "federation", "/federation", "Cooperative overview");
    await open(page, "/federation/intelligence", "Workforce intelligence");
    await page.getByRole("button", { name: "Build a local forecast" }).click();
    await page
      .getByRole("button", { name: "Generate seven-day forecast" })
      .waitFor();
    await role(page, "enterprise", "/enterprise", "Maintenance desk");
    await page
      .getByRole("button", { name: "Configure a crew request" })
      .click();
    await page
      .getByLabel("Facility", { exact: true })
      .selectOption({ index: 1 });
    await page.getByRole("button", { name: "Submit crew request" }).waitFor();
    await ctx.close();
    console.log(
      "Passed landing, discovery, passport and five workspaces at " +
        width +
        " px.",
    );
  }
  if (process.env.HARISGRID_ISOLATED_JOURNEY === "true") {
    const { runBookingJourney } = await import("./booking-journey.mjs");
    await runBookingJourney(browser, origin);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
