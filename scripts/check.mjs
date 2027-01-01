// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const inventory = readFileSync(join(root, "scripts/release-files.txt"), "utf8").trimEnd().split("\n");
const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0");
tracked.pop();
assert.deepEqual(inventory, tracked.sort(), "Review every tracked path and update scripts/release-files.txt");
for (const name of inventory) {
  const file = join(root, name);
  const text = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(file));
  assert.ok(text.endsWith("\n") && !text.endsWith("\n\n"), name + " needs one final newline");
  assert.doesNotMatch(text, /\r|\t| +$/m, name + " must use LF, spaces and no trailing whitespace");
  if (name.endsWith(".json")) JSON.parse(text);
  if (/\.m?js$/.test(name)) {
    if (name.startsWith("bin/")) assert.ok(text.startsWith("#!/usr/bin/env node\n"));
    assert.match(text.replace(/^#!\/usr\/bin\/env node\n/, ""), /^\/\/ SPDX-FileCopyrightText: 2026 ceniLuis1790\n\/\/ SPDX-License-Identifier: MIT\n/);
    execFileSync(process.execPath, ["--check", file]);
  }
  if (name.endsWith(".md")) {
    for (const [, href] of text.matchAll(/\]\(([^)# ]+)/g)) {
      if (href.startsWith("https://") || href.startsWith("http://")) continue;
      const target = relative(root, resolve(dirname(file), decodeURIComponent(href))).replaceAll("\\", "/");
      assert.ok(inventory.includes(target), name + " links to a missing file: " + href);
    }
  }
}
console.log("Reviewed path list, formatting, links, JSON and JS syntax:", inventory.length, "files");
