// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import lesson from "../examples/start.js";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(project, "dist", "pages");
const names = ["index.html", "lesson.css", "lesson.js", "Буквы-Ӏ.json"];
assert.deepEqual(lesson.files, names, "Review the static demo inputs");
const files = names.map(name => {
  const file = path.join(lesson.root, name);
  const info = fs.lstatSync(file);
  assert.ok(info.isFile() && info.nlink === 1 && fs.realpathSync(file) === file);
  let text = fs.readFileSync(file, "utf8");
  if (name === "index.html") {
    assert.ok(text.includes('data-mode="local"') && text.includes('class="static-message" hidden'));
    text = text.replace('data-mode="local"', 'data-mode="static"')
      .replace('class="static-message" hidden', 'class="static-message"');
  }
  return [name, text];
});

// Do not upload a checkout or reuse a directory containing unrelated files.
for (const dir of [path.dirname(output), output]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  const info = fs.lstatSync(dir);
  assert.ok(info.isDirectory() && !info.isSymbolicLink(), "Expected an ordinary output directory");
}
for (const entry of fs.readdirSync(output, { withFileTypes: true })) {
  assert.ok(names.includes(entry.name) && entry.isFile(), "Unexpected entry in dist/pages");
}
for (const [name, text] of files) {
  const target = path.join(output, name);
  if (fs.existsSync(target)) assert.equal(fs.lstatSync(target).nlink, 1, "Linked output");
  fs.writeFileSync(target, text);
}
console.log("Prepared four static files in dist/pages. No hosting or server started.");
