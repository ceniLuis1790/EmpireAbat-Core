// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const test = require("node:test");
const { launch } = require("./launch.js");
const pkg = require("../package.json");

const root = path.resolve(__dirname, "..");
const expected = [
  "package.json", "README.md", "README.ru.md", "LICENSE", "SECURITY.md", "AUTHORS.md",
  "bin/empireabat-core.js", "src/server.js", "src/files.js", "examples/start.js",
  "examples/site/index.html", "examples/site/lesson.css", "examples/site/lesson.js",
  "examples/site/Буквы-Ӏ.json", "docs/API.md", "docs/INSTALL.md", "docs/INTEGRATION.md", "docs/LESSONS.md"
].sort();

test("inspect, install, run and remove the offline npm artifact in a clean consumer",
  { skip: process.platform !== "linux", timeout: 60000 }, async t => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), "core npm "));
    t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
    const env = {
      PATH: path.dirname(process.execPath) + ":/usr/bin:/bin",
      HOME: temp, LC_ALL: "C.UTF-8", npm_config_offline: "true",
      npm_config_ignore_scripts: "true", npm_config_audit: "false", npm_config_fund: "false"
    };
    const run = (cwd, command, args) => execFileSync(command, args, { cwd, env, encoding: "utf8" }).trim();
    run(root, process.execPath, ["scripts/release.mjs", temp]);
    const artifact = path.join(temp, pkg.name + "-" + pkg.version + ".tgz");
    const actual = run(temp, "tar", ["-tzf", artifact]).split("\n").sort();
    assert.deepEqual(actual, expected.map(file => "package/" + file));
    const cwd = path.join(temp, "consumer");
    fs.mkdirSync(cwd);
    fs.writeFileSync(path.join(cwd, "package.json"), '{"name":"example-consumer","private":true}');
    run(cwd, "npm", ["install", "--offline", "--ignore-scripts", artifact]);
    const installDir = path.join(cwd, "node_modules", pkg.name);
    for (const file of expected) {
      const installed = path.join(installDir, file);
      assert.ok(fs.lstatSync(installed).isFile());
      assert.deepEqual(fs.readFileSync(installed), fs.readFileSync(path.join(root, file)), file);
      if (file.endsWith(".md")) {
        const text = fs.readFileSync(installed, "utf8");
        for (const [, href] of text.matchAll(/\]\(([^)# ]+)/g)) {
          if (href.startsWith("https://")) continue;
          const linked = path.resolve(path.dirname(installed), decodeURIComponent(href));
          assert.ok(expected.includes(path.relative(installDir, linked)), file + " links outside npm: " + href);
        }
      }
    }
    assert.deepEqual(JSON.parse(run(cwd, process.execPath, ["-e",
      'console.log(JSON.stringify(Object.keys(require("empireabat-core")).sort()))'])),
    ["createStaticHandler", "createStaticServer", "listenLesson"]);
    const cli = path.join(cwd, "node_modules/.bin", pkg.name);
    assert.equal(run(cwd, cli, ["--version"]), pkg.version);
    assert.match(run(cwd, cli, ["--help"]), /--file/);
    const lesson = await launch(t, cli, ["--port", "0"], cwd);
    assert.match(await (await fetch(lesson.address)).text(), /Meet Unicode/);
    const data = await (await fetch(lesson.address + "Буквы-Ӏ.json")).json();
    assert.ok(data.some(item => item.letter === "Ӏ"));
    assert.ok(data.some(item => item.letter === "ع"));
    assert.equal((await fetch(lesson.address + "package.json")).status, 404);
    await lesson.stop();
    run(cwd, "npm", ["uninstall", "--offline", "--ignore-scripts", pkg.name]);
    assert.ok(!fs.existsSync(installDir));
    assert.ok(!fs.existsSync(cli));
  });
