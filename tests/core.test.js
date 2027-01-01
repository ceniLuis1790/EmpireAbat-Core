// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { once } = require("node:events");
const { createStaticServer, listenLesson } = require("..");

const card = "урок/Ӏ — № 1.json";
const url = "/" + card.split("/").map(encodeURIComponent).join("/");
const lesson = JSON.stringify({ letter: "Ӏ", answer: "А" });

async function tree(t) {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(), "core-test-"));
  const root = path.join(parent, "public");
  t.after(() => fs.rm(parent, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, "урок"), { recursive: true });
  await fs.writeFile(path.join(root, card), lesson);
  await fs.writeFile(path.join(root, "index.html"), "<h1>Карточки</h1>");
  await fs.writeFile(path.join(root, "notes.txt"), "unlisted");
  await fs.writeFile(path.join(parent, "outside.txt"), "outside the lesson");
  return root;
}

async function start(t, files = ["index.html", card], options = {}) {
  const root = await tree(t);
  const server = await listenLesson({ root, files, ...options });
  t.after(() => new Promise(resolve => server.close(resolve)));
  return { root, server, get: (name, opts) => request(server, name, opts) };
}

// Send the unmodified request target to our own test server.
async function request(server, target, options = {}) {
  const req = http.request({
    hostname: "127.0.0.1", port: server.address().port, path: target, agent: false, ...options
  });
  const result = once(req, "response");
  req.end();
  const [res] = await result;
  const chunks = [];
  for await (const chunk of res) chunks.push(chunk);
  return { status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() };
}

test("serve a frozen allowlist and map / to index.html", async t => {
  const files = ["index.html", card];
  const { get, server } = await start(t, files);
  files.push("notes.txt");
  assert.equal(server.address().address, "127.0.0.1");
  const home = await get("/");
  assert.equal(home.body, "<h1>Карточки</h1>");
  assert.equal(home.headers["content-type"], "text/html; charset=utf-8");
  assert.equal((await get("/index.html")).body, home.body);
  assert.equal((await get("/notes.txt")).status, 404);
  assert.equal((await get("/INDEX.html")).status, 404);
});

test("serve a Unicode file with Cyrillic palochka and spaces, counting bytes", async t => {
  const { get } = await start(t);
  const result = await get(url + "?example=2");
  assert.equal(result.status, 200);
  assert.equal(result.body, lesson);
  assert.equal(result.headers["content-type"], "application/json");
  const head = await get(url, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(head.headers["content-length"], String(Buffer.byteLength(lesson)));
  assert.equal(head.body, "");
  assert.equal((await get(url.replace(encodeURIComponent("Ӏ"), "I"))).status, 404);
});

test("reject ambiguous manifest paths, unsupported extensions and invalid headers", () => {
  const invalid = ["", "/tmp/file", "../file", "cards//file", ".env", "cards/.config", "x\\file",
    "x:file", "a?b", "foo#bar", "a\0b", "NUL.txt", "foo./test.txt", "trailing ", "a\ud800"];
  for (const name of invalid) {
    assert.throws(() => createStaticServer({ root: ".", files: [[name, "text/plain"]] }), /Invalid manifest/);
  }
  for (const files of [["unknown.doc"], ["a.js", "a.js"], [["a", "text/plain\nbad"]], "a.js"]) {
    assert.throws(() => createStaticServer({ root: ".", files }));
  }
  assert.throws(() => createStaticServer({ root: ".", files: [], scriptHashes: ["*"] }), /Invalid inline/);
});

test("reject traversal, encoded separators, malformed input and a second decoding pass", async t => {
  const { get } = await start(t, ["index.html", card, "outside.txt"]);
  for (const name of ["/../outside.txt", "/%2E%2e/outside.txt", "//index.html", "/..%5Coutside.txt",
    "/%2findex.html", "/%00", "/%ff", "/a%", "/%E0%A4%A", "/.env", "/C:/outside.txt", "/./index.html"]) {
    assert.equal((await get(name)).status, 400, name);
  }
  for (const name of ["/%252e%252e/outside.txt", "/outside.txt", "/%2569ndex.html", "/notes.txt?index.html"]) {
    const result = await get(name);
    assert.equal(result.status, 404, name);
    assert.equal(result.body, "Not Found");
  }
});

test("deny symlinks to files", async t => {
  const { get, root } = await start(t, ["alias.txt"]);
  await fs.symlink(path.join(root, "..", "outside.txt"), path.join(root, "alias.txt"), "file");
  assert.equal((await get("/alias.txt")).status, 404);
});

test("deny directory links and a substituted lesson root", async t => {
  const { get, root } = await start(t, ["folder/outside.txt", "index.html"]);
  const parent = path.dirname(root);
  const dirType = process.platform === "win32" ? "junction" : "dir";
  await fs.symlink(parent, path.join(root, "folder"), dirType);
  assert.equal((await get("/folder/outside.txt")).status, 404);
  await fs.unlink(path.join(root, "folder"));
  await fs.rename(root, root + "-moved");
  await fs.symlink(root + "-moved", root, dirType);
  assert.equal((await get("/index.html")).status, 404);
});

test("reject directories and hard links even when explicitly named", async t => {
  const { get, root } = await start(t, [["урок", "text/plain"], "alias.txt"]);
  await fs.link(path.join(path.dirname(root), "outside.txt"), path.join(root, "alias.txt"));
  assert.equal((await get("/alias.txt")).status, 404);
  assert.equal((await get("/" + encodeURIComponent("урок"))).status, 404);
});

test("reject writes and cross-origin host names, including on allowed assets", async t => {
  const { get } = await start(t);
  for (const method of ["POST", "PUT", "DELETE", "OPTIONS"]) {
    const result = await get("/", { method });
    assert.equal(result.status, 405);
    assert.equal(result.headers.allow, "GET, HEAD");
  }
  assert.equal((await get("/", { headers: { Host: "example.invalid" } })).status, 403);
  assert.equal((await get("/", { headers: { Host: "127.0.0.1:0" } })).status, 403);
  assert.equal((await get("/")).body, "<h1>Карточки</h1>");
});

test("keep HTML out of errors, restrict scripts, devices and third-party access", async t => {
  const { get } = await start(t);
  const bad = await get("/" + encodeURIComponent("<script>alert(1)</script>"));
  assert.equal(bad.status, 400);
  assert.equal(bad.body, "Bad Request");
  assert.equal(bad.headers["content-type"], "text/plain; charset=utf-8");
  for (const { headers } of [bad, await get("/?value=%3Cimg%3E"), await get("/missing")]) {
    const policy = headers["content-security-policy"].split("; ");
    for (const rule of ["default-src 'none'", "script-src 'self'", "frame-ancestors 'none'",
      "base-uri 'none'", "form-action 'none'", "connect-src 'self'"]) assert.ok(policy.includes(rule));
    assert.equal(headers["x-content-type-options"], "nosniff");
    assert.equal(headers["referrer-policy"], "no-referrer");
    assert.equal(headers["permissions-policy"], "camera=(), microphone=(), geolocation=()");
    assert.equal(headers["cross-origin-resource-policy"], "same-origin");
    assert.equal(headers["access-control-allow-origin"], undefined);
    assert.equal(headers["set-cookie"], undefined);
    assert.equal(headers["cache-control"], "no-store");
  }
});

test("retain RC1 Map, type resolver and unstarted http.Server API on loopback", async t => {
  const root = await tree(t);
  const files = new Map([[card, "text/plain"]]);
  const server = createStaticServer({
    root, files, resolveType: (type, data) => data.toString() === lesson ? "application/json" : type
  });
  assert.ok(server instanceof http.Server);
  assert.equal(server.listening, false);
  assert.throws(() => server.listen(0, "0.0.0.0"), /loopback/);
  assert.throws(() => server.listen(-1), /port/);
  await assert.rejects(listenLesson({ root, files, host: "0.0.0.0" }), /loopback/);
  files.clear();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  assert.equal((await request(server, url)).headers["content-type"], "application/json");
  assert.equal((await request(server, "/")).status, 404);
  await assert.rejects(listenLesson({ root, files: [], port: server.address().port }), { code: "EADDRINUSE" });
});

test("serve the bundled example assets with their intended MIME types", async t => {
  const lesson = require("../examples/start.js");
  const server = await listenLesson(lesson);
  t.after(() => server.close());
  for (const file of lesson.files) {
    const result = await request(server, "/" + encodeURIComponent(file));
    assert.equal(result.status, 200);
    const type = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json" };
    assert.equal(result.headers["content-type"].split(";")[0], type[path.extname(file)]);
    assert.ok(result.body.length > 0);
  }
});

test("composed handler keeps the file list and loopback checks with opt-in local media", async t => {
  const { createStaticHandler } = require("..");
  const opts = { root: await tree(t), files: ["index.html"] };
  assert.throws(() => createStaticHandler({ ...opts, localMediaBlobs: "yes" }), TypeError);
  const lesson = createStaticHandler({ ...opts, localMediaBlobs: true });
  const server = http.createServer((req, res) => {
    if (req.url === "/health") return res.end("up");
    return lesson(req, res);
  });
  t.after(() => server.close());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  assert.equal((await request(server, "/health")).body.toString(), "up");
  assert.equal((await request(server, "/notes.txt")).status, 404);
  const result = await request(server, "/");
  assert.equal(result.status, 200);
  assert.match(result.headers["content-security-policy"], /media-src 'self' blob:/);
  assert.match(result.headers["content-security-policy"], /script-src 'self';/);
  const regular = await start(t);
  assert.doesNotMatch((await regular.get("/")).headers["content-security-policy"], /blob:/);
  for (const address of ["localAddress", "remoteAddress"]) {
    const socket = { localAddress: "127.0.0.1", remoteAddress: "127.0.0.1", [address]: "192.0.2.10" };
    let code;
    await lesson({ socket }, { setHeader() {}, writeHead(n) { code = n; }, end() {} });
    assert.equal(code, 403);
  }
});
