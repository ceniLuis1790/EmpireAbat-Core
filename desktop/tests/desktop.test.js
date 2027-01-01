// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { once } = require("node:events");
const { openStore, encode, decode } = require("../storage.js");
const { startDesktop } = require("../server.js");
const { newState, validateState, addLesson, removeLesson, media, maxBackup } = require("../library.js");
const example = require("../example/lesson.json");

function temp(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "Уроки кӀ с пробелами "));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true, maxRetries: 3 }));
  return directory;
}

function record() {
  const lesson = structuredClone(example);
  const name = "КӀ моя буква.png";
  lesson.files.push({ kind: "image", name, label: "КӀ" });
  return { lesson, assets: [{ name, data: Buffer.from("89504e470d0a1a0a0000000d", "hex").toString("base64") }] };
}

test("lesson selection accepts exact Unicode filenames and no additional resources", () => {
  const input = record();
  const state = addLesson(newState(), input);
  assert.deepEqual(media(state, example.id, "image"), { mime: "image/png", data: input.assets[0].data });
  assert.throws(() => media(state, example.id, "video"), /files/);
  assert.throws(() => removeLesson(state, "look"), /invalid/);
  assert.throws(() => addLesson(state, input), /duplicate/);
  state.progress.last = state.progress.previous = example.id;
  assert.deepEqual(removeLesson(state, example.id), newState());
  for (const name of ["../a.png", "a\\b.png", "C:\\a.png", "a/Ӏ.png", "con.jpg", "a%2fb.png",
    "https://example.invalid/a.png", "a.svg", "a.js", "a.html", "a.png.exe", ".a.png", "a\u202eb.png", "и\u0306.png"]) {
    const next = record();
    next.lesson.files[0].name = next.assets[0].name = name;
    assert.throws(() => addLesson(newState(), next), RangeError);
  }
  for (const edit of [
    r => { r.lesson.html = "<p>"; }, r => { r.assets = []; }, r => { r.assets.push(...r.assets); },
    r => { r.lesson.correct = -1; }, r => { r.lesson.text = "a".repeat(4001); },
    r => { r.lesson.options[1] = r.lesson.options[0]; }, r => { r.lesson.id = "__proto__"; },
    r => { r.lesson.title = "\ud800"; }, r => { r.assets[0].name = "КI моя буква.png"; },
    r => { r.assets[0].data = "PGh0bWw+PC9odG1sPg=="; }, r => { r.assets[0].data += " "; },
    r => { r.lesson.files.push(...r.lesson.files); r.assets.push(...r.assets); },
    r => { r.lesson.files[0].kind = "video"; }, r => { r.assets[0].extra = "ignored?"; },
    r => { r.lesson.files[0].url = "https://example.invalid"; }
  ]) {
    const next = record();
    edit(next);
    assert.throws(() => addLesson(newState(), next), RangeError);
  }
});

test("library limits, state schema and backup integrity", () => {
  let state = newState("en");
  for (let i = 0; i < 10; i++) {
    state = addLesson(state, { lesson: { ...example, id: "lesson-" + i }, assets: [] });
  }
  assert.throws(() => addLesson(state, record()), /limit/);
  assert.deepEqual(decode(JSON.parse(encode(state))), state);
  const big = record();
  big.assets[0].data = "a".repeat(16 * 1024 * 1024 + 1);
  assert.throws(() => addLesson(newState(), big), /limit/);
  const changed = JSON.parse(encode(state));
  changed.state.progress.entries[0].note = "edited";
  assert.throws(() => decode(changed), /damaged/);
  for (const edit of [
    p => { p.entries[0].choice = 2; }, p => { p.entries[1].id = "look"; },
    p => { p.language = "unknown"; }, p => { p.last = "missing"; },
    p => { p.entries[1].note = "a".repeat(1001); }, p => { p.entries[0].starred = "yes"; },
    p => { p.entries.pop(); }, p => { p.extra = 1; }
  ]) {
    const next = structuredClone(state);
    edit(next.progress);
    assert.throws(() => validateState(next), RangeError);
    assert.throws(() => decode(JSON.parse(encode(next))), RangeError);
  }
});

test("single writer, restore snapshot, damaged copy recovery and refusal to reset silently", t => {
  const folder = temp(t);
  const file = name => path.join(folder, name + ".json");
  const read = name => decode(JSON.parse(fs.readFileSync(file(name), "utf8")));
  const store = openStore(folder, "ru");
  assert.throws(() => openStore(folder, "en"), /Another session/);
  const first = addLesson(newState(), record());
  first.progress.entries[1].note = "кӀ и Ӏ";
  store.save(first);
  const restored = newState("en");
  store.save(restored, true);
  assert.deepEqual(read("before-restore"), first);
  assert.deepEqual(read("previous"), first);
  assert.deepEqual(read("state"), restored);
  store.close();
  assert.throws(() => store.save(first), /Closed/);
  fs.writeFileSync(file("state"), "truncated");
  const next = openStore(folder, "ru");
  assert.equal(next.recovered, true);
  assert.deepEqual(next.state, first);
  const damaged = fs.readdirSync(folder).filter(name => name.startsWith("damaged-"));
  assert.equal(damaged.length, 1);
  assert.equal(fs.readFileSync(path.join(folder, damaged[0]), "utf8"), "truncated");
  next.save(first);
  next.close();
  for (const name of ["state", "previous", "before-restore"]) fs.writeFileSync(file(name), "bad");
  assert.throws(() => openStore(folder, "en"), /No readable/);
  assert.equal(fs.readFileSync(file("state"), "utf8"), "bad");
  assert.equal(fs.existsSync(path.join(folder, "session.lock")), false);
});

test("profile rejects links and a lost writer lock", t => {
  const folder = temp(t);
  const file = path.join(folder, "state.json");
  const other = path.join(folder, "other");
  fs.writeFileSync(other, "untouched");
  fs.linkSync(other, file);
  assert.throws(() => openStore(folder), /Unsafe/);
  fs.unlinkSync(file);
  const link = path.join(folder, "link");
  fs.symlinkSync(folder, link, process.platform === "win32" ? "junction" : "dir");
  assert.throws(() => openStore(link), /Invalid data/);
  fs.unlinkSync(link);
  const store = openStore(folder, "en");
  fs.writeFileSync(path.join(folder, "session.lock"), "1");
  assert.throws(() => store.save(newState()), /Closed/);
  store.close();
  assert.equal(fs.readFileSync(other, "utf8"), "untouched");
  assert.equal(fs.existsSync(file), false);
});

async function session(t, options = {}) {
  const directory = options.directory || temp(t);
  const app = await startDesktop({ directory, ...options });
  t.after(() => app.stop());
  const { port, hash, origin } = new URL(app.url);
  const tab = randomUUID();
  function send(input, extra = {}, resource = "/session", method = "POST") {
    const data = typeof input === "string" ? input : JSON.stringify(input);
    return new Promise((resolve, reject) => {
      const headers = { origin, "content-type": "application/json", "x-study-key": hash.slice(1),
        "x-study-tab": tab, "content-length": Buffer.byteLength(data), ...extra };
      const req = http.request({ host: "127.0.0.1", port, method, path: resource, headers, agent: false }, res => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", chunk => { body += chunk; });
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers,
          body: res.headers["content-type"] === "application/json" ? JSON.parse(body) : body }));
      });
      req.on("error", reject);
      req.end(data);
    });
  }
  return { ...app, directory, send, tab, origin };
}

test("Desktop serves three UI files on loopback and authenticates each state request", async t => {
  const { send, server } = await session(t);
  assert.equal(server.address().address, "127.0.0.1");
  for (const file of ["/", "/study.css", "/study.js"]) {
    const res = await send("", {}, file, "GET");
    assert.equal(res.status, 200);
    assert.match(res.headers["content-security-policy"], /media-src 'self' blob:/);
    assert.match(res.headers["content-security-policy"], /script-src 'self';/);
    assert.equal(res.headers["referrer-policy"], "no-referrer");
    assert.equal(res.headers["cache-control"], "no-store");
  }
  for (const name of ["../server.js", "..%2fserver.js", "%2e%2e/server.js", "%252e%252e%252fserver.js",
    "state.json", "session.lock", "before-restore.json", "example/lesson.json", "study.js%00", "session?key=x"]) {
    const res = await send("", {}, "/" + name, "GET");
    assert.ok([400, 404].includes(res.status), name);
    assert.equal(res.headers["access-control-allow-origin"], undefined);
  }
  for (const headers of [{ "x-study-key": "" }, { "x-study-tab": "bad" }, { origin: "null" },
    { origin: "http://localhost" }, { host: "other.invalid" }, { "content-type": "text/plain" },
    { "sec-fetch-site": "cross-site" }]) {
    const res = await send({ action: "open" }, headers);
    assert.equal(res.status, 403);
    assert.deepEqual(res.body, { error: "forbidden" });
    assert.equal(res.headers["access-control-allow-origin"], undefined);
  }
  for (const method of ["GET", "OPTIONS"]) assert.equal((await send("", {}, "/session", method)).status, 403);
  for (const invalid of ["{", "", "null", { action: "open", extra: true }]) {
    assert.equal((await send(invalid)).status, 400);
  }
  assert.equal((await send("{}", { "content-length": maxBackup + 1 })).status, 400);
  const opened = await send({ action: "open" });
  assert.equal(opened.status, 200);
  assert.equal((await send({ action: "unknown" })).status, 400);
  assert.equal(opened.headers["cache-control"], "no-store");
  assert.equal(opened.body.letters[0].letter, "Ӏ");
  assert.equal(opened.body.letters.length, 5);
});

test("out of order saves, tab changes and stale restores cannot overwrite a more recent edit", async t => {
  const { send } = await session(t);
  const view = (await send({ action: "open" })).body;
  const { progress, generation } = view;
  const save = { action: "save", progress, generation, sequence: 2 };
  progress.entries[1].note = "first";
  const backup = (await send({ action: "export" })).body;
  assert.equal((await send(save)).status, 200);
  progress.entries[1].note = "out of date";
  for (const sequence of [1, 2]) assert.equal((await send({ ...save, sequence })).status, 409);
  const restore = { mode: "restore", revision: 0, payload: backup };
  assert.equal((await send({ action: "commit", ...restore })).status, 409);
  const next = (await send({ action: "open" }, { "x-study-tab": randomUUID() })).body;
  assert.equal(next.progress.entries[1].note, "first");
  assert.equal((await send({ ...save, action: "close", sequence: 3 })).status, 409);
  assert.equal((await send({ action: "export" })).status, 409);
});

test("import review is read-only, undo works and old generations cannot change restored notes", async t => {
  const { send, directory } = await session(t);
  const { progress, generation } = (await send({ action: "open" })).body;
  const edit = { mode: "import", revision: 0, payload: record() };
  assert.equal((await send({ action: "inspect", ...edit })).body.count, 4);
  const backup = (await send({ action: "export" })).body;
  assert.equal(backup.state.lessons.length, 0);
  const imported = (await send({ action: "commit", ...edit })).body;
  assert.equal(imported.lessons[0].title, example.title);
  assert.equal(Object.hasOwn(imported.lessons[0], "assets"), false);
  assert.equal((await send({ action: "asset", kind: "image", id: example.id })).body.mime, "image/png");
  const restore = { mode: "restore", revision: imported.revision, payload: backup };
  assert.equal((await send({ action: "inspect", ...restore })).body.count, 3);
  assert.equal((await send({ action: "commit", ...restore })).body.lessons.length, 0);
  progress.entries[0].note = "stale";
  assert.equal((await send({ action: "save", sequence: 10, progress, generation })).status, 409);
  const undo = JSON.parse(fs.readFileSync(path.join(directory, "before-restore.json"), "utf8"));
  assert.equal(decode(undo).lessons.length, 1);
});

test("closing the tab saves the last characters, reload resumes and quit releases the directory", { timeout: 10000 }, async t => {
  const { send, server, directory } = await session(t, { grace: 1500 });
  const { progress, generation } = (await send({ action: "open" })).body;
  progress.entries[2].note = "Ӏ · ع";
  const finish = { action: "close", progress, generation, sequence: 1 };
  assert.equal((await send(finish)).status, 200);
  const next = (await send({ action: "open" }, { "x-study-tab": randomUUID() })).body;
  assert.deepEqual(next.progress, progress);
  await send({ action: "open" });
  const stopped = once(server, "close");
  assert.equal((await send({ ...finish, action: "quit" })).status, 200);
  await stopped;
  const store = openStore(directory);
  assert.deepEqual(store.state.progress, progress);
  store.close();
});

test("unused startup and lost heartbeat close the server without an external process", { timeout: 10000 }, async t => {
  const first = await session(t, { startup: 120 });
  await once(first.server, "close");
  const next = await session(t, { directory: first.directory, idle: 150 });
  const stopped = once(next.server, "close");
  assert.equal((await next.send({ action: "open" })).status, 200);
  await stopped;
  assert.equal(fs.existsSync(path.join(first.directory, "session.lock")), false);
});
