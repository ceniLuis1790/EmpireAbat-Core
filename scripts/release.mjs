// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import { isUtf8 } from "node:buffer";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "linux") throw new Error("Build release archives on Linux");
const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.resolve(process.argv[2] || path.join(root, "dist"));
const manifest = "scripts/release-files.txt";

// The list is reviewed manually. Reject unexpected kinds of input even if
// accidentally added to it. Never walk the working tree or follow links.
function readInput(name) {
  const ordinary = name.split("/").every((part, i) =>
    (i === 0 && part === ".github") || /^[\p{L}\p{N}_][\p{L}\p{N}_. -]*$/u.test(part));
  const metadata = ["LICENSE", ".gitignore", ".gitattributes", ".editorconfig"];
  const windowsSource = /^desktop\/windows\/(?:build\.py|launcher\.(?:c|rc|manifest)|setup\.nsi)$/.test(name);
  const text = ordinary && (windowsSource || /\.(?:md|m?js|html|css|ya?ml|txt|json)$/.test(name));
  const excluded = /(?:^|[/. _-])(?:node_modules|dist|private|credentials|secrets?|c3p|c3proj|zip|gz|pem|key)(?:$|[/. _-])/i;
  if ((!text && !metadata.includes(name)) || name !== name.normalize("NFC") || excluded.test(name)) {
    throw new Error("Invalid release path");
  }
  const file = path.join(root, name);
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.nlink !== 1 || fs.realpathSync(file) !== file) {
    throw new Error("Expected a regular release file without symlinks");
  }
  const data = fs.readFileSync(file);
  // Only UTF-8 text is shipped. These checks complement the CI secret scan.
  const body = data.toString();
  const privateData = /"projectFormatVersion"\s*:|"(?:project|reports)"\s*:\s*\[/;
  const key = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/;
  if (!isUtf8(data) || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(body) || key.test(body) || privateData.test(body)) {
    throw new Error("Binary or sensitive release content");
  }
  return data;
}

const list = readInput(manifest);
const names = list.toString().replace(/\r?\n$/, "").split(/\r?\n/).sort();
if (new Set(names.map(s => s.toLowerCase())).size !== names.length) {
  throw new Error("Duplicate release path");
}
const files = new Map(names.map(name => [name, name === manifest ? list : readInput(name)]));
for (const name of [manifest, "LICENSE", "README.md", "CHANGELOG.md", "package.json",
  "package-lock.json", "examples/start.js", "examples/site/index.html", "src/server.js",
  "desktop/start.js", "desktop/windows/build.py", "desktop/tests/desktop.test.js", "desktop/tests/windows-smoke.mjs",
  "src/files.js", "bin/empireabat-core.js", "scripts/demo.mjs", "scripts/release.mjs",
  "tests/launch.js", "tests/cli.test.js", "tests/media.test.js", "tests/package.test.js",
  "tests/core.test.js", "tests/release.test.js", "tests/browser.mjs"]) {
  if (!files.has(name)) throw new Error("Missing required release file: " + name);
}
for (const directory of [".github/workflows/", "docs/"]) {
  if (!names.some(name => name.startsWith(directory))) throw new Error("Missing release files in " + directory);
}
const pkg = JSON.parse(files.get("package.json"));
const { version, license } = pkg;
if (!/^\d+\.\d+\.\d+$/.test(version) || license !== "MIT" || pkg.name !== "empireabat-core" ||
    pkg.dependencies || pkg.optionalDependencies || pkg.bundledDependencies || pkg.bundleDependencies ||
    Object.keys(pkg.scripts).some(key => /^(?:pre|post)?(?:install|pack|publish|publishOnly|prepare)$/.test(key))) {
  throw new Error("Invalid release metadata");
}
const npmFiles = ["package.json", "README.md", "LICENSE", ...pkg.files].sort();
if (npmFiles.some(name => !files.has(name) || !/^(?:src\/|bin\/|examples\/|docs\/|[^/]+$)/.test(name))) {
  throw new Error("Invalid npm input");
}
const base = "EmpireAbat-Core-" + version;
const members = names.map(name => base + "/" + name);
const tarball = pkg.name + "-" + version + ".tgz";
const archives = [base + ".tar.gz", base + ".zip", tarball];

// Build from the verified bytes in a fresh directory. Info-ZIP records local
// DOS time and file modes even when extra fields are disabled.
fs.mkdirSync(output, { recursive: true });
if (fs.realpathSync(output) !== output) throw new Error("Expected an output directory without symlinks");
const staging = fs.mkdtempSync(path.join(output, ".release-"));
try {
  for (const [name, data] of files) {
    const file = path.join(staging, base, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data, { flag: "wx" });
    fs.chmodSync(file, name === pkg.bin[pkg.name] ? 0o755 : 0o644);
    fs.utimesSync(file, 946684800, 946684800); // 2000-01-01 UTC
  }
  const env = { PATH: "/usr/bin:/bin", LC_ALL: "C.UTF-8", TZ: "UTC" };
  execFileSync("tar", ["--format=ustar", "--owner=0", "--group=0", "--numeric-owner",
    "--no-recursion", "-czf", archives[0], "--", ...members], { cwd: staging, env });
  execFileSync("zip", ["-X", "-UN=UTF8", "-q", "-9", archives[1], "--", ...members], { cwd: staging, env });

  // Pack the very same reviewed tree. Neither user npm settings nor lifecycle
  // scripts are needed to create this local tarball. No registry is contacted.
  const npmEnv = { ...env, HOME: staging, PATH: path.dirname(process.execPath) + ":" + env.PATH };
  const reports = JSON.parse(execFileSync("npm",
    ["pack", "--offline", "--ignore-scripts", "--json", "--pack-destination", staging],
    { cwd: path.join(staging, base), env: npmEnv, encoding: "utf8" }));
  const [report] = reports;
  if (reports.length !== 1 || report.filename !== tarball ||
      JSON.stringify(report.files.map(item => item.path).sort()) !== JSON.stringify(npmFiles)) {
    throw new Error("Unexpected npm contents");
  }

  const sums = archives.map(name => {
    const bytes = fs.readFileSync(path.join(staging, name));
    return createHash("sha256").update(bytes).digest("hex") + "  " + name + "\n";
  }).join("");
  fs.writeFileSync(path.join(staging, "SHA256SUMS"), sums);
  for (const name of [...archives, "SHA256SUMS"]) {
    fs.renameSync(path.join(staging, name), path.join(output, name));
  }
  process.stdout.write(sums);
} finally {
  fs.rmSync(staging, { recursive: true, force: true });
}
