// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

// An ephemeral, clean Windows hosted runner only. Keep real profiles out of this test.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import http from "node:http";
import { chromium } from "playwright";
import { decode } from "../storage.js";

assert.equal(process.platform, "win32");
assert.equal(process.env.RUNNER_ENVIRONMENT, "github-hosted");
assert.ok(process.env.RUNNER_TEMP && process.env.LOCALAPPDATA && process.env.APPDATA && process.argv[2]);
const artifacts = resolve(process.argv[2]);
const base = "EmpireAbat-Core-Desktop-0.1.0-preview.1-win-x64";
const fullName = "EmpireAbat Core Desktop";
const folder = join(process.env.LOCALAPPDATA, "Programs", fullName);
const data = join(process.env.LOCALAPPDATA, fullName);
const shortcut = join(process.env.APPDATA, "Microsoft", "Windows", "Start Menu", "Programs", fullName + ".lnk");
const system = join(process.env.SystemRoot, "System32");
const childEnv = { ...process.env, PATH: system };
for (const key of Object.keys(childEnv)) {
  if (key !== "PATH" && key.toLowerCase() === "path") delete childEnv[key];
}
const options = { env: childEnv, timeout: 90000, windowsHide: true, stdio: "pipe" };
const temporary = mkdtempSync(join(process.env.RUNNER_TEMP, "Занятия кӀ с пробелами "));
const portable = join(temporary, base);
const setup = join(artifacts, base + "-Setup.exe");
const shell = (script, extra = {}) => execFileSync("pwsh.exe",
  ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", "$ErrorActionPreference='Stop'\n" + script],
  { timeout: 60000, env: { ...process.env, ...extra }, encoding: "utf8" }).trim();

function sums(root, manifest) {
  const lines = readFileSync(join(root, manifest), "utf8").trimEnd().split("\n");
  const names = new Set();
  for (const line of lines) {
    const [, sum, subpath] = line.match(/^([0-9a-f]{64})  ([\p{L}0-9_./-]+)$/u) || [];
    assert.ok(sum && subpath && !subpath.startsWith("/") && !subpath.includes("..") && !names.has(subpath));
    const hash = createHash("sha256").update(readFileSync(join(root, subpath))).digest("hex");
    assert.equal(hash, sum, subpath);
    names.add(subpath);
    if (manifest === "SHA256SUMS") console.log("::notice title=Desktop SHA-256::" + hash + "  " + subpath);
  }
  return names;
}

function verifyApp(root) {
  const names = sums(root, "FILES.sha256");
  for (const name of ["EmpireAbat.exe", "runtime/node.exe", "desktop/start.js",
    "examples/site/Буквы-Ӏ.json", "notices/Node.txt"]) assert.ok(names.has(name));
  const signature = shell([
    "$signature = Get-AuthenticodeSignature -LiteralPath $env:CHECK_TARGET",
    "if ($signature.SignerCertificate.Subject -notmatch 'OpenJS Foundation') { throw 'Unexpected signer' }",
    "$signature.Status.ToString()"
  ].join("\n"), { CHECK_TARGET: join(root, "runtime", "node.exe") });
  console.log("Bundled Node.js Authenticode (OpenJS Foundation)", signature);
  assert.equal(signature, "Valid");
  assert.equal(execFileSync(join(root, "runtime", "node.exe"), ["--version"],
    { ...options, encoding: "utf8" }).trim(), "v24.24.0");
}

async function until(condition, message) {
  for (let n = 0; n < 100; n++) {
    if (condition()) return;
    await delay(200);
  }
  assert.fail(message);
}

async function runLesson(root, browser, existing) {
  const child = spawn(join(root, "EmpireAbat.exe"), ["--test"], {
    ...options, cwd: temporary, env: { ...childEnv, NODE_OPTIONS: "--invalid-option-must-be-filtered" }
  });
  const result = once(child, "exit");
  const context = await browser.newContext({ serviceWorkers: "block" });
  try {
    let output = "";
    child.stdout.on("data", chunk => { output += chunk; });
    await until(() => output.includes("\n") || child.exitCode !== null, "Launcher failed to start");
    assert.ok(/^http:\/\/127\.0\.0\.1:\d{1,5}\/#[a-f0-9]{64}$/.test(output.trim()), "Missing private startup message");
    const { origin, hash, port } = new URL(output);
    assert.notEqual(port, "4173");
    const errors = [];
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === origin && ["/", "/study.css", "/study.js", "/session"].includes(url.pathname) && !url.search) {
        return route.continue();
      }
      errors.push("off-device or unlisted request");
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => { if (!r.ok()) errors.push(r.status()); });
    await page.addInitScript(fragment => history.replaceState(null, "", "/" + fragment), hash);
    await page.goto(origin);
    await page.locator("#shell").waitFor();
    assert.equal(await page.locator(".card").count(), 3);
    await page.locator("[data-id=look]").click();
    if (existing) {
      assert.equal(await page.locator("#note").inputValue(), "Ӏ · ع");
      assert.equal(await page.locator(".pin").getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("#answer").isVisible(), true);
      await page.locator("[data-page=home]").click();
      assert.equal(await page.locator("progress").getAttribute("value"), "3");
    } else {
      await page.locator("[aria-controls=answer]").click();
      await page.locator("#note").fill("Ӏ · ع");
      await page.locator(".pin").click();
      await page.locator(".exercise .controls .primary").click();
      await page.locator(".choice-list button").nth(1).click();
      await page.locator(".exercise .controls .primary").click();
      await page.locator(".alphabet button").first().click();
      assert.match(await page.locator(".feedback").textContent(), /U\+04C0/);
    }
    await page.locator("#quit").click();
    await page.locator("#launch").waitFor();
    const [exit] = await result;
    assert.equal(exit, 0);
    assert.deepEqual(errors, []);
    assert.ok(!existsSync(join(data, "session.lock")));
    assert.equal(decode(JSON.parse(readFileSync(join(data, "state.json"), "utf8"))).progress.entries[0].note, "Ӏ · ع");
    await assert.rejects(fetch(origin, { signal: AbortSignal.timeout(3000) }));
  } finally {
    await context.close();
    if (child.exitCode === null) child.kill();
  }
}

assert.equal(spawnSync(join(system, "where.exe"), ["node.exe"], options).status, 1, "Node must be absent on child PATH");
for (const f of [folder, data, shortcut]) assert.ok(!existsSync(f), "Expected a clean runner profile");
assert.deepEqual(sums(artifacts, "SHA256SUMS"), new Set(["-Setup.exe", "-Portable.exe", "-Portable.zip"].map(s => base + s)));
const caption = shell("(Get-CimInstance Win32_OperatingSystem).Caption");
assert.match(caption, /Windows Server 2025/);
console.log("::notice title=Desktop runner::" + caption.replace(/[^ A-Za-z0-9.-]/g, ""));
shell("Expand-Archive -LiteralPath $env:ZIP_FILE -DestinationPath $env:DEPLOY_DIR",
  { ZIP_FILE: join(artifacts, base + "-Portable.zip"), DEPLOY_DIR: temporary });
verifyApp(portable);
const busy = http.createServer((req, res) => res.writeHead(503).end());
busy.listen(4173, "127.0.0.1");
await once(busy, "listening");
const browser = await chromium.launch({ channel: "msedge" });
try {
  execFileSync(setup, ["/S"], options);
  assert.ok(existsSync(shortcut));
  verifyApp(folder);
  assert.equal(spawnSync(setup, ["/S"], options).status, 2, "Existing files must be kept");
  console.log("Install, shortcut, checksums and refusal to overwrite passed");
  await runLesson(folder, browser, false);
  await runLesson(folder, browser, true);
  console.log("All activities in Edge, occupied port, local requests, note, bookmark, restart and exit passed");
  writeFileSync(join(folder, "retain-me.txt"), "test", { flag: "wx" });
  execFileSync(join(folder, "Uninstall.exe"), ["/S"], options);
  await until(() => !existsSync(join(folder, "Uninstall.exe")) && !existsSync(shortcut), "Uninstall did not finish");
  assert.deepEqual(readdirSync(folder), ["retain-me.txt"]);
  assert.ok(existsSync(join(data, "state.json")));
  console.log("Uninstall kept progress and unrelated file");
  execFileSync(join(artifacts, base + "-Portable.exe"), ["/CHECK"], options);
  await runLesson(portable, browser, true);
  const lingering = shell([
    "$targets = @($env:INSTALL_TEST, $env:ZIP_TEST)",
    "@(Get-Process -Name node,EmpireAbat -ErrorAction SilentlyContinue | Where-Object {",
    "  $p = $_.Path",
    "  $p -and ($targets | Where-Object { $p.StartsWith($_, [StringComparison]::OrdinalIgnoreCase) })",
    "}).Count"
  ].join("\n"), { INSTALL_TEST: folder, ZIP_TEST: portable });
  assert.equal(lingering, "0");
  console.log("Portable startup, ZIP from a Unicode path, same saved data and process cleanup passed");
} finally {
  busy.close();
  await browser.close();
}
