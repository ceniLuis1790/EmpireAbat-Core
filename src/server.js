// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { once } = require("node:events");

const HOST = "127.0.0.1";
const mediaTypes = new Map(Object.entries({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
}));

function validName(name) {
  // Keep the manifest portable across POSIX and Windows filesystems.
  return typeof name === "string" && name.isWellFormed() &&
    !/[\\:?#*<>"|\x00-\x1f\x7f]/.test(name) &&
    name.split("/").every(part => part && !part.startsWith(".") &&
      !/[. ]$/.test(part) && !/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])([.]|$)/i.test(part));
}

function copyManifest(files) {
  if (!Array.isArray(files) && !(files instanceof Map)) throw new TypeError("Expected a file list or Map");
  const result = new Map();
  for (const entry of files) {
    const pair = Array.isArray(entry);
    const name = pair ? entry[0] : entry;
    if (!validName(name) || result.has(name)) throw new Error("Invalid manifest path or duplicate");
    const type = pair ? entry[1] : mediaTypes.get(path.extname(name).toLowerCase());
    if (typeof type !== "string" || !type.trim()) throw new TypeError("Supply a MIME type for this file");
    http.validateHeaderValue("Content-Type", type);
    result.set(name, type);
  }
  return result;
}

// Keep the lesson tree trusted and read-only while serving. A path check
// cannot isolate a directory that another process can replace concurrently.
async function readAsset(root, name) {
  let file = root;
  const segments = name.split("/");
  for (let i = 0; i < segments.length; i++) {
    file = path.join(file, segments[i]);
    const info = await fs.lstat(file);
    if (info.isSymbolicLink()) return null;
    if (i < segments.length - 1) {
      if (!info.isDirectory()) return null;
    } else if (!info.isFile() || info.nlink !== 1) {
      return null;
    }
  }
  return fs.readFile(file);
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

function createStaticServer({ root, files, scriptHashes = [], resolveType = type => type }) {
  if (typeof root !== "string" || !root) throw new TypeError("Specify a lesson directory");
  if (typeof resolveType !== "function") throw new TypeError("Invalid type resolver");
  root = path.resolve(root);
  const manifest = copyManifest(files);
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
    "connect-src 'self'", "img-src 'self' data:", "media-src 'self'"
  ].join("; ");

  return new LessonServer(async (req, res) => {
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
      const info = await fs.lstat(root);
      if (!info.isDirectory() || info.isSymbolicLink()) return error(404);
      const data = await readAsset(root, name);
      if (!data) return error(404);
      const type = resolveType(manifest.get(name), data);
      http.validateHeaderValue("Content-Type", type);
      res.writeHead(200, { "Content-Type": type, "Content-Length": data.length });
      res.end(req.method === "HEAD" ? undefined : data);
    } catch {
      error(404);
    }
  });
}

async function listenLesson({ port = 0, host = HOST, ...options }) {
  const server = createStaticServer(options);
  server.listen(port, host);
  await once(server, "listening");
  return server;
}

module.exports = { createStaticServer, listenLesson };
