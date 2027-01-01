// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { once } = require("node:events");

const { copyManifest, locateAsset, validName } = require("./files.js");

const HOST = "127.0.0.1";
// Support a single byte range for seeking in small audio and video clips.
// No validators are issued. Fall back to the full file for conditional,
// multipart, malformed or unsupported ranges (RFC 9110, section 14).
function mediaRange(req, type, size) {
  if (req.method !== "GET" || req.headers["if-range"] !== undefined ||
      !/^(?:audio|video)\//i.test(type)) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(req.headers.range || "");
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return { start, end };
}

class LessonServer extends http.Server {
  listen(port = 0, host = HOST, callback) {
    if (typeof host === "function") {
      callback = host;
      host = HOST;
    }
    if (host !== HOST) throw new RangeError("Lessons must use IPv4 loopback");
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new RangeError("Invalid port");
    return super.listen(port, HOST, callback);
  }
}

function createStaticHandler({ root, files, scriptHashes = [], resolveType = type => type, localMediaBlobs = false }) {
  if (typeof root !== "string" || !root || root.includes("\0")) throw new TypeError("Specify a lesson directory");
  if (typeof localMediaBlobs !== "boolean") throw new TypeError("Expected a boolean for localMediaBlobs");
  if (typeof resolveType !== "function") throw new TypeError("Invalid type resolver");
  root = path.resolve(root);
  const manifest = copyManifest(files);
  if (!Array.isArray(scriptHashes)) throw new TypeError("Expected a list of inline script hashes");
  const sources = scriptHashes.map(hash => {
    if (typeof hash !== "string" || !/^sha256-[a-zA-Z0-9+/]{43}=$/.test(hash)) {
      throw new Error("Invalid inline script hash");
    }
    return "'" + hash + "'";
  });
  const policy = [
    "default-src 'none'", "frame-ancestors 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'none'",
    "script-src 'self'" + sources.map(source => " " + source).join(""),
    "worker-src 'self'", "style-src 'self' 'unsafe-inline'", "font-src 'self'",
    "connect-src 'self'", "img-src 'self' data:", "media-src 'self'" + (localMediaBlobs ? " blob:" : "")
  ].join("; ");

  return async function serve(req, res) {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Content-Security-Policy", policy);
    res.setHeader("Cache-Control", "no-store");

    function error(status) {
      res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(http.STATUS_CODES[status]);
    }

    if (req.socket.localAddress !== HOST || req.socket.remoteAddress !== HOST) return error(403);
    if (req.headersDistinct.host?.length !== 1) return error(400);
    const port = req.socket.localPort;
    if (req.headers.host !== HOST + ":" + port && !(port === 80 && req.headers.host === HOST)) {
      return error(403);
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      res.setHeader("Allow", "GET, HEAD");
      return error(405);
    }

    const raw = req.url.split("?", 1)[0];
    if (!raw.startsWith("/") || /%2f/i.test(raw)) return error(400);
    let name;
    try {
      name = raw === "/" ? "index.html" : decodeURIComponent(raw.substring(1));
    } catch {
      return error(400);
    }
    if (!validName(name)) return error(400);
    if (!manifest.has(name)) return error(404);

    try {
      const file = await locateAsset(root, name);
      if (!file) return error(404);
      const data = await fs.readFile(file);
      const type = resolveType(manifest.get(name), data);
      if (typeof type !== "string" || !type.trim()) return error(404);
      http.validateHeaderValue("Content-Type", type);
      if (/^(?:audio|video)\//i.test(type)) res.setHeader("Accept-Ranges", "bytes");
      const range = mediaRange(req, type, data.length);
      let body = data;
      if (range) {
        const { start, end } = range;
        if (start > end) {
          res.setHeader("Content-Range", "bytes */" + data.length);
          return error(416);
        }
        res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + data.length);
        body = data.subarray(start, end + 1);
      }
      res.writeHead(range ? 206 : 200, { "Content-Type": type, "Content-Length": body.length });
      res.end(req.method === "HEAD" ? undefined : body);
    } catch {
      error(404);
    }
  };
}

function createStaticServer(options) {
  return new LessonServer(createStaticHandler(options));
}

async function listenLesson({ port = 0, host = HOST, ...options }) {
  const server = createStaticServer(options);
  server.listen(port, host);
  await once(server, "listening");
  return server;
}

module.exports = { createStaticHandler, createStaticServer, listenLesson };
