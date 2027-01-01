// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { launch } = require("./launch.js");

const cli = path.resolve(__dirname, "../bin/empireabat-core.js");
const node = process.execPath;
const run = (...args) => execFileSync(node, [cli, ...args], { encoding: "utf8", timeout: 10000 });

function reject(args, expected) {
  const result = spawnSync(node, [cli, ...args], { encoding: "utf8", timeout: 6000 });
  assert.equal(result.status, 1, args.join(" "));
  assert.equal(result.stdout, "");
  assert.match(result.stderr, expected);
  assert.doesNotMatch(result.stderr, /at\s+\S+\s+\(|(?:https?:\/\/|node:internal)/);
}

test("help and version work without starting a server", () => {
  assert.match(run("--help"), /--root DIR --file index.html/);
  assert.match(run("-h"), /127\.0\.0\.1/);
  assert.equal(run("--version").trim(), require("../package.json").version);
  assert.equal(run("-v"), run("--version"));
});

test("reject invalid ports, options and incomplete file lists", () => {
  for (const value of ["65536", "1.5", "1e2", "0x10", "", "-1"]) {
    reject(["--port=" + value], /port/);
  }
  for (const args of [
    ["--host", "0.0.0.0"], ["folder"], ["--port", "1", "--port", "2"],
    ["--root", "."], ["--file", "index.html"], ["--root", ".", "--file", "README.md"],
    ["--root", ".", "--file", "index.html", "--file", "../outside.txt"],
    ["--root", ".", "--file", "index.html", "--file", ".env"]
  ]) reject(args, /--help/);
});

test("serve the bundled activity from another working directory and report a busy port", async t => {
  const lesson = await launch(t, node, [cli], os.tmpdir());
  const home = await fetch(lesson.address);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /lesson\.js/);
  assert.equal((await fetch(lesson.address + "package.json")).status, 404);
  reject(["--port", new URL(lesson.address).port], /Port in use/);
  await lesson.stop();
});

test("serve only the selected multilingual files and close on interrupt", async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "core cli "));
  const name = "урок Ӏ عربي A.json";
  await fs.writeFile(path.join(root, "index.html"), "Hello");
  await fs.writeFile(path.join(root, name), JSON.stringify({ value: "Ӏ العربية Русский English" }));
  await fs.writeFile(path.join(root, "notes.txt"), "not part of this lesson");
  const args = ["--root", root, "--file", "index.html"];
  const lesson = await launch(t, node, [cli, ...args, "--file", name, "--port", "0"], os.tmpdir());
  t.after(() => fs.rm(root, { force: true, recursive: true }));
  assert.equal(await (await fetch(lesson.address)).text(), "Hello");
  assert.deepEqual(await (await fetch(lesson.address + encodeURIComponent(name))).json(),
    { value: "Ӏ العربية Русский English" });
  assert.equal((await fetch(lesson.address + "notes.txt")).status, 404);
  await lesson.stop(process.platform === "win32" ? "SIGTERM" : "SIGINT");
  const again = await launch(t, node, [cli, ...args, "--port", new URL(lesson.address).port], root);
  assert.equal((await fetch(again.address + encodeURIComponent(name))).status, 404);
  await again.stop();
  reject([...args, "--file", "missing.txt"], /not found/);
  await fs.link(path.join(root, "notes.txt"), path.join(root, "alias.txt"));
  reject([...args, "--file", "alias.txt"], /unlinked/);
});
