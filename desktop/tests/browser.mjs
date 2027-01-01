// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { chromium, firefox, webkit } from "playwright";
import { startDesktop } from "../server.js";
import { decode } from "../storage.js";

const engine = process.env.PLAYWRIGHT_BROWSER || "chromium";
const type = { chromium, firefox, webkit }[engine];
assert.ok(type?.launch);

function wav() {
  const b = Buffer.alloc(1644, 128);
  b.write("RIFF");
  b.writeUInt32LE(b.length - 8, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24);
  b.writeUInt32LE(8000, 28);
  b.writeUInt16LE(1, 32);
  b.writeUInt16LE(8, 34);
  b.write("data", 36);
  b.writeUInt32LE(b.length - 44, 40);
  return b;
}

async function setup(t) {
  const directory = await fs.mkdtemp(join(tmpdir(), "Desktop Ӏ "));
  t.after(() => fs.rm(directory, { recursive: true, force: true, maxRetries: 3 }));
  const browser = await type.launch({
    executablePath: engine === "chromium" ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH : undefined
  });
  t.after(() => browser.close());
  const errors = [];
  async function launch() {
    const app = await startDesktop({ directory, grace: 1800 });
    t.after(() => app.stop());
    const context = await browser.newContext({ serviceWorkers: "block", acceptDownloads: true });
    const { origin, hash } = new URL(app.url);
    const paths = new Set(["/", "/study.js", "/study.css"]);
    const seen = new Set();
    await context.route("**/*", route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.protocol === "blob:" && url.origin === origin) return route.continue();
      if (url.origin !== origin || url.search || url.hash ||
          !(paths.has(url.pathname) && req.method() === "GET" || url.pathname === "/session" && req.method() === "POST")) {
        errors.push("unexpected network request " + url.pathname);
        return route.abort();
      }
      seen.add(url.pathname);
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    page.on("pageerror", e => errors.push(e.name));
    page.on("console", m => {
      if (m.type() === "error" && !m.text().includes("400")) errors.push(m.text().replace(/#[a-f0-9]{64}/g, "#…"));
    });
    // Avoid putting a bearer value in navigation logs. Simulate the launcher fragment once.
    await page.addInitScript(fragment => {
      if (location.protocol === "http:" && !sessionStorage.getItem("desktop-session")) {
        history.replaceState(null, "", "/" + fragment);
      }
    }, hash);
    await page.goto(origin + "/");
    await page.locator("#shell").waitFor();
    assert.equal(page.url(), origin + "/");
    assert.deepEqual(seen, new Set([...paths, "/session"]));
    return { page, server: app.server, context };
  }
  return { launch, errors, directory };
}

async function fits(page) {
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow at " + width);
  }
}

async function quit({ page, server }) {
  const closed = once(server, "close");
  await page.locator("#quit").click();
  await page.locator("#launch").waitFor();
  await closed;
  assert.equal(await page.evaluate(() => sessionStorage.getItem("desktop-session")), null);
}

test("Desktop activities, language, review, bookmarks and restart in " + engine, { timeout: 75000 }, async t => {
  const { launch, errors } = await setup(t);
  const first = await launch();
  const p = first.page;
  assert.equal(await p.locator("h1").textContent(), "Мои занятия");
  await fits(p);
  await p.locator(".hero button").click();
  await p.locator(".pin").click();
  await p.locator("#note").fill("Сравнить кӀ с I");
  await p.locator("[aria-controls=answer]").click();
  assert.match(await p.locator("#answer").textContent(), /U\+0410/);
  await fits(p);
  await p.locator("#content .controls .primary").click();
  await p.locator(".choice-list button").first().click();
  assert.match(await p.locator(".feedback").textContent(), /ещё раз/);
  await p.locator(".choice-list button").nth(1).click();
  await p.locator("#language").click();
  assert.match(await p.locator(".feedback").textContent(), /Correct/);
  await p.locator("#content .controls .secondary").click();
  assert.equal(await p.locator(".feedback").textContent(), "");
  await p.locator(".choice-list button").nth(1).click();
  await p.locator("#content .controls .primary").click();
  await p.locator(".alphabet button").first().click();
  assert.match(await p.locator(".feedback").textContent(), /U\+04C0/);
  await p.locator(".alphabet button").last().click();
  assert.match(await p.locator(".feedback").textContent(), /U\+0639/);
  await p.locator(".row .secondary").click();
  assert.match(await p.locator(".feedback").textContent(), /Correct/);
  await p.locator("[data-page=home]").click();
  assert.equal(await p.locator("progress").getAttribute("value"), "3");
  await p.getByText("Saved on this PC", { exact: true }).waitFor();
  await p.reload();
  await p.locator("#shell").waitFor();
  assert.equal(await p.locator("html").getAttribute("lang"), "en");
  await p.locator("[data-page=stars]").click();
  assert.equal(await p.locator(".card").count(), 1);
  await p.locator("[data-id=look]").click();
  assert.equal(await p.locator("#note").inputValue(), "Сравнить кӀ с I");
  await p.locator("#note").fill("Ӏ · ع · A");
  await quit(first);
  const second = await launch();
  await second.page.locator("[data-page=notes]").click();
  assert.equal(await second.page.locator(".free").textContent(), "Ӏ · ع · A");
  await second.page.locator("[data-page=stars]").click();
  assert.equal(await second.page.locator(".pin").getAttribute("aria-pressed"), "true");
  await quit(second);
  assert.deepEqual(errors, []);
});

const asJson = (data, name = "lesson.json") => ({ name, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)) });
async function download(page, selector) {
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator(selector).click()]);
  return JSON.parse(await fs.readFile(await file.path(), "utf8"));
}

test("review local files as data, play media, undo removal and restore in " + engine, { timeout: 75000 }, async t => {
  const { launch, errors, directory } = await setup(t);
  const app = await launch();
  const p = app.page;
  const choose = files => p.locator("input[type=file]").setInputFiles(files);
  await p.locator("[data-page=import]").click();
  const lesson = await download(p, "#content .controls .secondary");
  assert.equal(lesson.id, "lesson-ce-pair");
  lesson.text = "<strong>Ӏ</strong> & <script>text only</script>";
  const name = "Буква Ӏ.png";
  const picture = await p.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 24;
    canvas.getContext("2d").fillRect(5, 5, 14, 14);
    return canvas.toDataURL().split(",")[1];
  });
  lesson.files.push({ kind: "image", name, label: "Квадрат" }, { kind: "audio", name: "запись.wav", label: "Тишина" });
  const files = [asJson(lesson), { name, mimeType: "image/png", buffer: Buffer.from(picture, "base64") },
    { name: "запись.wav", mimeType: "audio/wav", buffer: wav() }];
  await choose(files.slice(0, 2));
  await p.locator("#error").waitFor();
  assert.equal(await p.locator("dialog").isVisible(), false);
  await choose(files);
  await p.locator("#cancel").click();
  await p.locator("[data-page=home]").click();
  assert.equal(await p.locator(".card").count(), 3);
  await p.locator("[data-page=import]").click();
  await choose(files);
  await p.locator("#accept").click();
  await p.locator("[data-id=lesson-ce-pair]").click();
  assert.equal(await p.locator(".free").textContent(), lesson.text);
  assert.equal(await p.locator(".exercise script, .exercise .free strong").count(), 0);
  await p.waitForFunction(() => document.querySelector("#media img")?.naturalWidth === 24);
  await p.waitForFunction(() => document.querySelector("#media audio")?.duration > 0);
  await p.locator("audio").evaluate(async el => { el.muted = true; await el.play(); el.pause(); });
  await p.locator(".choice-list button").last().click();
  await p.locator("#note").fill("Ӏ");
  await fits(p);
  await p.locator("[data-page=backup]").click();
  const backup = await download(p, ".panel .primary");
  assert.equal(decode(backup).progress.entries.at(-1).note, "Ӏ");
  await p.locator("[data-page=home]").click();
  await p.locator("[data-id=lesson-ce-pair]").click();
  await p.locator(".remove").click();
  await p.locator("#accept").click();
  await p.waitForFunction(() => document.querySelectorAll(".card").length === 3);
  assert.deepEqual(JSON.parse(await fs.readFile(join(directory, "before-restore.json"), "utf8")), backup);
  await p.locator("[data-page=backup]").click();
  await choose(asJson({ ...backup, sha256: "wrong" }, "copy.json"));
  await p.locator("#error").waitFor();
  assert.equal(await p.locator("dialog").isVisible(), false);
  await choose(asJson(backup, "copy.json"));
  await p.locator("#accept").click();
  await p.locator("[data-id=lesson-ce-pair]").click();
  assert.equal(await p.locator("#note").inputValue(), "Ӏ");
  await p.locator("[data-page=home]").click();
  await quit(app);
  assert.deepEqual(errors, []);
});
