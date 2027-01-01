// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createStaticServer, listenLesson } = require("..");

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "core-media-"));
  const files = ["sound.m4a", "video.mp4", "audio.opus", "clip.ogv", "字幕.vtt", "empty.mp3", "index.html"];
  for (const file of files) {
    await fs.writeFile(path.join(root, file), file === "empty.mp3" ? "" : "0123456789");
  }
  const server = await listenLesson({ root, files });
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await fs.rm(root, { recursive: true, force: true });
  });
  const port = server.address().port;
  return { port, get: (name, headers = {}, method = "GET") =>
    fetch("http://127.0.0.1:" + port + "/" + name, { headers, method }) };
}

test("accept a single byte range for audio and video, including suffix and open end", async t => {
  const { get } = await fixture(t);
  for (const [file, type, range, body, span] of [
    ["sound.m4a", "audio/mp4", "2-4", "234", "2-4"],
    ["video.mp4", "video/mp4", "-2", "89", "8-9"],
    ["audio.opus", "audio/ogg", "8-", "89", "8-9"],
    ["clip.ogv", "video/ogg", "9-999", "9", "9-9"],
    ["sound.m4a", "audio/mp4", "-999", "0123456789", "0-9"]
  ]) {
    const res = await get(file, { Range: "bytes=" + range });
    assert.equal(res.status, 206);
    assert.equal(res.headers.get("content-type"), type);
    assert.equal(res.headers.get("accept-ranges"), "bytes");
    assert.equal(res.headers.get("content-range"), "bytes " + span + "/10");
    assert.equal(res.headers.get("content-length"), String(body.length));
    assert.equal(res.headers.get("cross-origin-resource-policy"), "same-origin");
    assert.equal(await res.text(), body);
  }
});

test("return 416 for unsatisfiable ranges and full files for unsupported range forms", async t => {
  const { get } = await fixture(t);
  for (const [name, range, size] of [
    ["video.mp4", "10-", 10], ["video.mp4", "-0", 10], ["empty.mp3", "0-1", 0]
  ]) {
    const res = await get(name, { Range: "bytes=" + range });
    assert.equal(res.status, 416);
    assert.equal(res.headers.get("content-range"), "bytes */" + size);
  }
  for (const headers of [{ Range: "bytes=0-1,4-5" }, { Range: "items=1-2" },
    { Range: "bytes=0-2", "If-Range": "unknown" }, { Range: "bytes=x-y" }]) {
    const res = await get("video.mp4", headers);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "0123456789");
  }
  const head = await get("video.mp4", { Range: "bytes=3-5" }, "HEAD");
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), "10");
  assert.equal(await head.text(), "");
  assert.equal((await get("index.html", { Range: "bytes=0-1" })).status, 200);
  assert.equal((await get("字幕.vtt")).headers.get("content-type"), "text/vtt; charset=utf-8");
  assert.equal((await get("notes.mp4", { Range: "bytes=0-1" })).status, 404);
});

test("decline ambiguous headers on the local fixture and keep serving valid requests", async t => {
  const { port, get } = await fixture(t);
  for (const host of ["", "Host: 127.0.0.1:" + port + "\r\nHost: example.invalid\r\n"]) {
    const socket = net.createConnection(port, "127.0.0.1");
    socket.setTimeout(3000, () => socket.destroy(new Error("Timed out")));
    socket.write("GET / HTTP/1.1\r\n" + host + "Connection: close\r\n\r\n");
    let response = "";
    for await (const chunk of socket) response += chunk;
    assert.match(response, /^HTTP\/1\.1 400 /);
    assert.doesNotMatch(response, /0123456789/);
  }
  assert.equal((await get("")).status, 200);
});

test("reject invalid manifest pairs and invalid hash lists at setup", () => {
  assert.throws(() => createStaticServer({ root: ".", files: [["a.txt", "text/plain", "extra"]] }));
  assert.throws(() => createStaticServer({ root: ".", files: [], scriptHashes: "invalid" }));
  assert.throws(() => createStaticServer({ root: "root\0", files: [] }));
});
