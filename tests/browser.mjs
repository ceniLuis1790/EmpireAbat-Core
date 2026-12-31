// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import lesson from "../examples/start.js";
import { listenLesson } from "../src/server.js";

test("local lesson in Chromium", { timeout: 60_000 }, async t => {
  const server = await listenLesson({ ...lesson, port: 0 });
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ hasTouch: true, serviceWorkers: "block" });
  const errors = [];
  const paths = new Set(["/", "/lesson.js", "/lesson.css", "/Буквы-Ӏ.json"]);
  const seen = new Set();

  // Reject unexpected requests before they leave the browser.
  await context.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = decodeURIComponent(url.pathname);
    if (url.origin !== origin || !paths.has(path) || url.search || request.method() !== "GET") {
      errors.push(`Unexpected request: ${request.url()}`);
      return route.abort();
    }
    seen.add(path);
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (["error", "warning"].includes(message.type())) errors.push(message.text());
  });
  page.on("requestfailed", request => errors.push(request.url()));
  page.on("response", response => {
    if (!response.ok()) errors.push(`${response.status()} ${response.url()}`);
  });
  const button = name => page.getByRole("button", { name, exact: true });
  const dataURL = new URL("/Буквы-Ӏ.json", origin).href;
  const response = page.waitForResponse(dataURL);
  const document = await page.goto(origin);
  const policy = document.headers()["content-security-policy"];
  assert.match(policy, /(?:^|;\s*)script-src 'self'(?:;|$)/);
  assert.match(policy, /(?:^|;\s*)frame-ancestors 'none'(?:;|$)/);
  const characters = await (await response).json();
  await button("Cyrillic letter palochka").waitFor();
  assert.deepEqual(seen, paths);
  assert.equal(await page.getByRole("region").count(), 3);

  await t.test("reveal and hide the answer using the keyboard", async () => {
    const answer = page.locator("#answer");
    assert.equal(await answer.isVisible(), false);
    await button("Show answer").press("Enter");
    assert.equal(await answer.isVisible(), true);
    assert.match(await answer.textContent(), /U\+0041[\s\S]*U\+0410/);
    await button("Hide answer").press("Space");
    assert.equal(await answer.isVisible(), false);
    assert.equal(await button("Show answer").getAttribute("aria-expanded"), "false");
  });

  await t.test("correct an incorrect choice with touch input", async () => {
    await page.setViewportSize({ width: 360, height: 800 });
    const feedback = page.locator("#quiz").getByRole("status");
    await button("A font").tap();
    assert.match(await feedback.textContent(), /Try again/);
    await button("A code point").tap();
    assert.match(await feedback.textContent(), /Correct!/);
    assert.equal(await button("A font").getAttribute("aria-pressed"), "false");
    assert.equal(await button("A code point").getAttribute("aria-pressed"), "true");
  });

  await t.test("render distinct Latin and Cyrillic code points", async () => {
    for (const [name, code] of [
      ["Latin capital letter A", "U+0041"],
      ["Cyrillic capital letter A", "U+0410"],
      ["Latin capital letter I", "U+0049"],
      ["Cyrillic letter palochka", "U+04C0"]
    ]) {
      await button(name).tap();
      assert.equal(await page.locator("#point").textContent(), code);
      assert.equal(await page.locator("#name").textContent(), name);
    }
    for (const width of [320, 844, 1280]) {
      await page.setViewportSize({ width, height: 720 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  });

  await t.test("display HTML and script in lesson data as literal text", async () => {
    const text = '<b id="probe">Ӏ</b><script>window.lessonProbe = true</script>';
    // Replace only the example data response, leaving the server files unchanged.
    await page.route(dataURL, route => route.fulfill({ json: [{ ...characters[0], note: text }] }));
    await page.reload();
    await button("Cyrillic letter palochka").waitFor();
    assert.equal(await page.locator("#note").textContent(), text);
    assert.equal(await page.locator("#lab script, #probe").count(), 0);
    assert.equal(await page.evaluate(() => window.lessonProbe), undefined);
  });

  assert.deepEqual(errors, []);
  assert.deepEqual(await context.cookies(), []);
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
});
