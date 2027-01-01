// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { chromium, firefox, webkit } from "playwright";
import lesson from "../examples/start.js";
import { listenLesson } from "../src/server.js";

const engine = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = { chromium, firefox, webkit }[engine];
assert.ok(browserType?.launch, "Select chromium, firefox or webkit");

test("local lesson in " + engine, { timeout: 60_000 }, async t => {
  const server = await listenLesson({ ...lesson, port: 0 });
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await browserType.launch({
    executablePath: engine === "chromium" ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH : undefined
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

  await t.test("switch languages without losing answers and keep controls reachable", async () => {
    await button("Arabic letter ain").tap();
    assert.equal(await page.locator("#point").textContent(), "U+0639");
    await button("Show answer").press("Enter");
    const switcher = page.locator("#language");
    assert.ok((await switcher.getAttribute("aria-label")).startsWith((await switcher.innerText()).trim()));
    await button("RU — переключить на русский").click();
    assert.ok((await switcher.getAttribute("aria-label")).startsWith((await switcher.innerText()).trim()));
    assert.equal(await page.locator("html").getAttribute("lang"), "ru");
    assert.equal(await button("Арабская буква айн").getAttribute("aria-pressed"), "true");
    assert.equal(await button("Скрыть ответ").getAttribute("aria-expanded"), "true");
    assert.match(await page.locator("#feedback").textContent(), /Верно/);
    for (const width of [320, 390, 710, 711, 880, 881, 1050, 1051, 1280]) {
      await page.setViewportSize({ width, height: 720 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width));
      const small = await page.locator("button:visible").evaluateAll(nodes =>
        nodes.filter(node => node.offsetWidth < 44 || node.offsetHeight < 44).map(node => node.outerHTML));
      assert.deepEqual(small, [], "touch target below 44px at " + width);
    }
    await button("EN — Switch to English").press("Enter");
    assert.equal(await button("Hide answer").getAttribute("aria-expanded"), "true");
    assert.equal(await page.locator(".static-message").isVisible(), false);
  });

  await t.test("recover locally after invalid character data", async () => {
    await page.route(dataURL, route => route.fulfill({ json: [] }), { times: 1 });
    await page.reload();
    await button("Try again").press("Enter");
    await button("Cyrillic letter palochka").waitFor();
    assert.equal(await page.locator("#point").textContent(), "U+04C0");
    assert.equal(await page.locator("#letters button:focus").count(), 1);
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

const live = process.argv.includes("--verify-pages");
test(live ? "published Pages in " + engine : "static Pages directory works under a subpath without any Node backend", async t => {
  execFileSync(process.execPath, ["scripts/demo.mjs"]);
  const directory = new URL("../dist/pages/", import.meta.url);
  assert.deepEqual((await fs.readdir(directory)).sort(), [...lesson.files].sort());
  const browser = await browserType.launch({
    executablePath: engine === "chromium" ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH : undefined
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 375, height: 760 } });
  page.setDefaultTimeout(5000);
  const base = live ? "https://ceniluis1790.github.io/EmpireAbat-Core/" : "https://example.invalid/EmpireAbat-Core/";
  const served = new Set();
  const unexpected = [];
  page.on("pageerror", e => unexpected.push(e.message));
  page.on("console", message => {
    if (message.type() === "error") unexpected.push(message.text());
  });
  // Offline by default. Live mode requests only the four public demo files.
  // Never run a remote script that differs from the reviewed local build.
  await page.route("**/*", async route => {
    const url = route.request().url();
    const file = decodeURIComponent(url.slice(base.length)) || "index.html";
    if (!url.startsWith(base) || !lesson.files.includes(file) || route.request().method() !== "GET") {
      unexpected.push(url);
      return route.abort();
    }
    served.add(file);
    const body = await fs.readFile(new URL(file, directory));
    if (live) {
      const response = await route.fetch({ maxRedirects: 0, timeout: 15000 });
      const received = await response.body();
      console.log(file, response.status(), createHash("sha256").update(received).digest("hex"));
      if (response.status() !== 200 || !received.equals(body)) {
        unexpected.push("Unverified public copy of " + file);
        return route.abort();
      }
      return route.fulfill({ response });
    }
    const type = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json" };
    await route.fulfill({
      body,
      contentType: type[file.split(".").pop()] + "; charset=utf-8"
    });
  });
  await page.goto(base);
  await page.getByRole("button", { name: "Arabic letter ain" }).click();
  assert.match(await page.locator(".static-message").innerText(), /static preview/);
  assert.equal(await page.locator(".static-message").isVisible(), true);
  await page.locator("#reveal").click();
  assert.ok(await page.locator("#answer").isVisible());
  await page.locator("[data-correct]").click();
  assert.match(await page.locator("#feedback").innerText(), /Correct/);
  await page.locator("#language").click();
  assert.match(await page.locator(".static-message").innerText(), /статическая/);
  assert.equal(await page.locator("#point").innerText(), "U+0639");
  assert.match(await page.locator("#mission").innerText(), /чеченск/);
  await page.locator("#compare-link").click();
  assert.equal(await page.locator("#point").innerText(), "U+04C0");
  await page.locator("#letters button").nth(1).click();
  assert.equal(await page.locator("#point").innerText(), "U+0049");
  assert.match(await page.locator("#start > div > pre code").innerText(), /4173/);
  assert.equal(await page.locator("#npm-link").getAttribute("href"), "https://www.npmjs.com/package/empireabat-core");
  await page.locator("#start summary").click();
  assert.match(await page.locator("#start details").innerText(), /empireabat-core@0\.2\.0/);
  for (const width of [320, 390, 710, 711, 880, 1050, 1051, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.deepEqual(served, new Set(lesson.files));
  assert.deepEqual(unexpected, []);
});
