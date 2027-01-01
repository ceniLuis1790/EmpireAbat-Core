// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const script = "scripts/release.mjs";
const manifest = "scripts/release-files.txt";
const linux = { skip: process.platform !== "linux" };
const env = { PATH: "/usr/bin:/bin", LC_ALL: "C.UTF-8" };

function workspace(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "core-release-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("both archives install offline and reproduce from their own contents", linux, t => {
  const temp = workspace(t);
  const out = path.join(temp, "original");
  execFileSync(process.execPath, [script, out], { cwd: root, env });
  const base = "EmpireAbat-Core-" + require("../package.json").version;
  const names = fs.readFileSync(path.join(root, manifest), "utf8").trimEnd().split(/\r?\n/).sort();
  const members = names.map(name => base + "/" + name);
  const archives = [base + ".tar.gz", base + ".zip", "empireabat-core-" + require("../package.json").version + ".tgz"];
  const outputs = [...archives, "SHA256SUMS"].sort();
  assert.deepEqual(fs.readdirSync(out).sort(), outputs);
  const sums = archives.map(name => {
    const data = fs.readFileSync(path.join(out, name));
    return createHash("sha256").update(data).digest("hex") + "  " + name + "\n";
  }).join("");
  assert.equal(fs.readFileSync(path.join(out, "SHA256SUMS"), "utf8"), sums);

  // Check bit 11 in both ZIP headers. Decoding the listing with a UTF-8
  // locale alone could mask a broken archive on Windows.
  const zip = fs.readFileSync(path.join(out, archives[1]));
  const filename = Buffer.from(base + "/examples/site/Буквы-Ӏ.json");
  const central = zip.lastIndexOf(filename) - 46;
  assert.ok(central >= 0);
  assert.equal(zip.readUInt32LE(central), 0x02014b50);
  const local = zip.readUInt32LE(central + 42);
  assert.equal(zip.readUInt32LE(local), 0x04034b50);
  assert.ok(zip.readUInt16LE(central + 8) & 0x800);
  assert.ok(zip.readUInt16LE(local + 6) & 0x800);
  assert.deepEqual(zip.subarray(local + 30, local + 30 + filename.length), filename);

  for (const [tool, flags, name] of [["tar", ["-tzf", "-xzf"], archives[0]], ["unzip", ["-Z1", "-q"], archives[1]]]) {
    const dir = path.join(temp, tool);
    fs.mkdirSync(dir);
    const archive = path.join(out, name);
    const listed = execFileSync(tool, [flags[0], archive], { env, encoding: "utf8" });
    assert.deepEqual(listed.trimEnd().split("\n"), members);
    execFileSync(tool, [flags[1], archive], { cwd: dir, env });
    const cwd = path.join(dir, base);
    for (const file of names) {
      const copy = path.join(cwd, file);
      assert.equal(fs.lstatSync(copy).isFile(), true, file);
      assert.deepEqual(fs.readFileSync(copy), fs.readFileSync(path.join(root, file)), file);
    }
    assert.ok(!fs.existsSync(path.join(cwd, "node_modules")));
    assert.ok(!fs.existsSync(path.join(cwd, ".git")));
    // Exercise the standalone server and CLI in each extraction without dependencies.
    execFileSync(process.execPath, ["--test", "tests/core.test.js", "tests/cli.test.js", "tests/media.test.js"],
      { cwd, env });
    assert.ok(fs.statSync(path.join(cwd, "bin/empireabat-core.js")).mode & 0o100);
    fs.writeFileSync(path.join(cwd, "unlisted.txt"), "not for release");
    fs.chmodSync(path.join(cwd, "LICENSE"), 0o600);
    fs.utimesSync(path.join(cwd, "LICENSE"), 0, 0);
    execFileSync(process.execPath, [script], { cwd, env: { ...env, TZ: "Pacific/Honolulu" } });
    for (const file of outputs) {
      assert.deepEqual(fs.readFileSync(path.join(cwd, "dist", file)), fs.readFileSync(path.join(out, file)), file);
    }
  }
});

test("reject unsafe entries and sensitive bytes before producing archives", linux, t => {
  const cwd = workspace(t);
  fs.mkdirSync(path.join(cwd, "scripts"));
  fs.copyFileSync(path.join(root, script), path.join(cwd, script));
  fs.writeFileSync(path.join(cwd, "notes.txt"), "ordinary text");
  fs.writeFileSync(path.join(cwd, "binary.txt"), Buffer.from([80, 75, 3, 4]));
  fs.writeFileSync(path.join(cwd, "data.json"), JSON.stringify({ reports: [] }));
  fs.writeFileSync(path.join(cwd, "bad.txt"), ["-----BEGIN ", "PRIVATE ", "KEY-----"].join(""));
  fs.linkSync(path.join(cwd, "notes.txt"), path.join(cwd, "hardlink.txt"));
  fs.symlinkSync("notes.txt", path.join(cwd, "link.txt"));
  fs.symlinkSync("scripts", path.join(cwd, "alias"));
  for (const [entry, message] of [
    ["../outside.md", /Invalid release path/],
    [".env", /Invalid release path/],
    ["private/report.json", /Invalid release path/],
    ["source.c3p", /Invalid release path/],
    ["source.zip", /Invalid release path/],
    ["notes.txt\nnotes.txt", /Duplicate release path/],
    ["binary.txt", /sensitive release content/],
    ["data.json", /sensitive release content/],
    ["bad.txt", /sensitive release content/],
    ["hardlink.txt", /without symlinks/],
    ["link.txt", /without symlinks/],
    ["alias/release.mjs", /without symlinks/]
  ]) {
    fs.writeFileSync(path.join(cwd, manifest), entry + "\n");
    const result = spawnSync(process.execPath, [script], { cwd, env, encoding: "utf8" });
    assert.equal(result.status, 1, entry);
    assert.match(result.stderr, message);
    assert.ok(!fs.existsSync(path.join(cwd, "dist")));
  }
});
