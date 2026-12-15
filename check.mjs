import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(5000);
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector(".record");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "desktop.png" });
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  for (const [tab, singular] of [
    ["Events", "event"],
    ["Collaborations", "collaboration"],
    ["Team", "member"],
  ]) {
    await click(tab);
    await p.locator(".primary").first().click();
    const fields = p.locator("dialog input");
    await fields.nth(0).fill("Test record");
    await fields.nth(1).fill(tab === "Events" ? "2027-01-01" : "Test");
    await fields.nth(2).fill("Delhi");
    await p.locator("dialog .primary").click();
    await p.reload();
    await click(tab);
    await click("Edit Test record");
    await fields.first().fill("Changed");
    await click("Save changes");
    await click("Delete Changed");
    await p.locator("dialog .primary").click();
    assert.equal(await p.locator(".record").filter({hasText:"Changed"}).count(), 0);
    console.log(tab, "passed");
  }
  await click("Events");
  await p.setViewportSize({ width: 375, height: 812 });
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 375);
  console.log("mobile passed");
} finally {
  await browser.close();
  server.httpServer.close();
}

