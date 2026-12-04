import assert from "node:assert/strict";
export async function runBookingJourney(browser, origin) {
  const customer = await browser.newContext(),
    worker = await browser.newContext();
  try {
    const c = await customer.newPage(),
      w = await worker.newPage();
    c.setDefaultTimeout(25000);
    w.setDefaultTimeout(25000);
    await c.goto(origin + "/workspaces");
    await c.getByRole("button", { name: "Register", exact: true }).click();
    await c.getByLabel("Full name").fill("Browser Customer");
    await c
      .getByLabel("Email", { exact: true })
      .fill("journey@example.invalid");
    await c
      .getByLabel("Password", { exact: true })
      .fill("local-journey-password");
    await c
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    await c
      .getByRole("heading", { name: "Customer dashboard", exact: true })
      .waitFor();
    await c.getByRole("link", { name: "Electrical", exact: true }).click();
    await c.getByRole("button", { name: "Review electrical visit" }).click();
    await c.getByLabel("Service address").fill("Team workshop, Bengaluru");
    await c
      .getByLabel("Visit date and time")
      .fill(new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 16));
    await c.getByLabel("Work requested").fill("Inspect the workshop circuit");
    await c.getByRole("button", { name: "Confirm booking" }).click();
    await c
      .getByRole("heading", { name: "Awaiting worker consent", exact: true })
      .waitFor();
    const ref = await c.getByLabel("Choose a booking").inputValue();
    assert.ok(ref);
    await w.goto(origin + "/workspaces?role=worker");
    await w.getByRole("button", { name: "Open worker demo" }).click();
    await w
      .getByRole("heading", { name: "Worker dashboard", exact: true })
      .waitFor();
    await w.goto(origin + "/worker/home?id=" + ref);
    for (const label of [
      "Accept offer",
      "Start travelling",
      "Mark arrival",
      "Start service",
      "Complete service",
    ]) {
      await w.getByRole("button", { name: label, exact: true }).click();
    }
    await w
      .locator(".panel.dark .eyebrow")
      .filter({ hasText: /HG-\d+ \/ Completed/i })
      .waitFor();
    await c.reload();
    await c
      .getByRole("heading", { name: "Completed", exact: true, level: 1 })
      .waitFor();
    await c.getByRole("link", { name: "View booking charges" }).click();
    await c.getByRole("button", { name: "Pay ₹1,024 with UPI" }).click();
    await c
      .getByRole("heading", { name: "Your receipt", exact: true })
      .waitFor();
    await c.getByRole("button", { name: "Print or save receipt" }).waitFor();
    await w.goto(origin + "/worker/earnings");
    await w.getByText("+₹720", { exact: true }).waitFor();
    console.log(
      "Passed customer registration → booking → worker consent and completion → ₹1,024 receipt and ₹720 earnings in separate browser sessions.",
    );
  } finally {
    await customer.close();
    await worker.close();
  }
}
