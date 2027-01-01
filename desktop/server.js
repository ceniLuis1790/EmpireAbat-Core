// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const http = require("node:http");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const { once } = require("node:events");
const { createStaticHandler } = require("../src/server.js");
const { check, validateProgress, addLesson, removeLesson, media, maxBackup, fields } = require("./library.js");
const { openStore, encode, decode } = require("./storage.js");

const host = "127.0.0.1";
const api = "/session";
const letters = require("../examples/site/Буквы-Ӏ.json");
const kinds = ["invalid", "files", "limit", "duplicate", "damaged"];

async function readJson(req) {
  const size = Number(req.headers["content-length"]);
  check(Number.isSafeInteger(size) && size > 0 && size <= maxBackup, "limit");
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    check(total <= size, "limit");
    chunks.push(chunk);
  }
  check(total === size);
  try {
    return JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(Buffer.concat(chunks)));
  } catch {
    throw new RangeError("invalid");
  }
}

async function startDesktop({ directory, language = "ru", port = 0, idle = 240000,
  grace = 4000, startup = 90000 }) {
  const serve = createStaticHandler({
    root: path.join(__dirname, "ui"),
    files: ["index.html", "study.css", "study.js"],
    localMediaBlobs: true
  });
  check(Number.isSafeInteger(port) && port >= 0 && port <= 65535);
  const store = openStore(directory, language);
  const key = randomBytes(32).toString("hex");
  let timer, active, stopped = false;
  let revision = 0;
  let sequence = 0;
  let small = 0, large = 0, generation = 0;

  function view() {
    return {
      progress: store.state.progress, lessons: store.state.lessons.map(item => item.lesson),
      recovered: store.recovered, revision, generation, letters
    };
  }

  function expire(ms) {
    clearTimeout(timer);
    timer = setTimeout(stop, ms);
    timer.unref();
  }

  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    server.close();
    server.closeAllConnections();
    store.close();
  }

  const server = http.createServer({ requestTimeout: 20000, headersTimeout: 8000, maxHeaderSize: 8192 },
    async (req, res) => {
      if (req.url !== api) return serve(req, res);
      res.setHeader("Content-Type", "application/json");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Referrer-Policy", "no-referrer");
      res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
      res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
      function reply(status, obj) {
        res.statusCode = status;
        res.end(JSON.stringify(obj));
      }
      const address = host + ":" + req.socket.localPort;
      const one = (h, value) => req.headersDistinct[h]?.length === 1 && req.headers[h] === value;
      const tab = req.headers["x-study-tab"];
      if (stopped || req.method !== "POST" || req.socket.localAddress !== host ||
          req.socket.remoteAddress !== host || !one("host", address) || !one("origin", "http://" + address) ||
          !one("content-type", "application/json") || !one("x-study-key", key) ||
          !one("x-study-tab", tab) || !/^[a-f0-9-]{36}$/.test(tab) ||
          (req.headers["sec-fetch-site"] && !one("sec-fetch-site", "same-origin"))) {
        return reply(403, { error: "forbidden" });
      }
      // Keep space for a final small save even during a large import or export.
      // All state changes after readJson are synchronous and ordered by generation.
      const big = Number(req.headers["content-length"]) > 64 * 1024;
      if (big ? large >= 1 : small >= 4) return reply(409, { error: "busy" });
      if (big) large++;
      else small++;
      try {
        const input = await readJson(req);
        check(!stopped && typeof input?.action === "string");
        if (input.action === "open") {
          fields(input, ["action"]);
          active = tab;
          sequence = 0;
          expire(idle);
          return reply(200, view());
        }
        if (tab !== active) return reply(409, { error: "changed" });
        expire(idle);
        switch (input.action) {
          case "ping":
            fields(input, ["action"]);
            return reply(200, { revision });
          case "asset":
            fields(input, ["action", "id", "kind"]);
            return reply(200, media(store.state, input.id, input.kind));
          case "export":
            fields(input, ["action"]);
            res.end(encode(store.state));
            return;
          case "close":
          case "quit":
          case "save": {
            fields(input, ["action", "progress", "sequence", "generation"]);
            check(Number.isSafeInteger(input.sequence) && input.sequence >= 0);
            if (input.generation !== generation || input.sequence < sequence) return reply(409, { error: "changed" });
            validateProgress(input.progress, store.state.lessons);
            if (JSON.stringify(input.progress) !== JSON.stringify(store.state.progress)) {
              if (input.sequence === sequence) return reply(409, { error: "changed" });
              store.save({ ...store.state, progress: input.progress });
              revision++;
            }
            sequence = input.sequence;
            if (input.action !== "save") {
              active = undefined;
              expire(input.action === "quit" ? 350 : grace);
            }
            return reply(200, { revision });
          }
          case "inspect":
          case "commit": {
            fields(input, ["action", "mode", "revision", "payload"]);
            if (input.revision !== revision) return reply(409, { error: "changed" });
            check(["import", "restore", "remove"].includes(input.mode));
            const next = input.mode === "restore" ? decode(input.payload) :
              input.mode === "remove" ? removeLesson(store.state, input.payload) : addLesson(store.state, input.payload);
            if (input.action === "inspect") {
              return reply(200, { count: next.progress.entries.length,
                title: input.mode === "import" ? input.payload.lesson.title : "" });
            }
            store.save(next, input.mode !== "import");
            generation++;
            revision++;
            return reply(200, view());
          }
          default:
            return reply(400, { error: "invalid" });
        }
      } catch (error) {
        const known = error instanceof RangeError && kinds.includes(error.message);
        reply(known ? 400 : 500, { error: known ? error.message : "storage" });
      } finally {
        if (big) large--;
        else small--;
      }
    });
  server.maxConnections = 12;
  server.setTimeout(30000, socket => socket.destroy());
  try {
    server.listen(port, host);
    await once(server, "listening");
    expire(startup);
    return { server, stop, url: "http://" + host + ":" + server.address().port + "/#" + key };
  } catch (error) {
    stop();
    throw error;
  }
}

module.exports = { startDesktop };
