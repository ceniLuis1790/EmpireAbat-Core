// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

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
  ".m4a": "audio/mp4",
  ".opus": "audio/ogg",
  ".ogv": "video/ogg",
  ".vtt": "text/vtt; charset=utf-8",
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
    if ((pair && entry.length !== 2) || !validName(name) || result.has(name)) {
      throw new Error("Invalid manifest path or duplicate");
    }
    const type = pair ? entry[1] : mediaTypes.get(path.extname(name).toLowerCase());
    if (typeof type !== "string" || !type.trim()) throw new TypeError("Supply a MIME type for this file");
    http.validateHeaderValue("Content-Type", type);
    result.set(name, type);
  }
  return result;
}

// Keep the lesson tree trusted and read-only while serving. A path check
// cannot isolate a directory that another process can replace concurrently.
async function locateAsset(root, name) {
  const directory = await fs.lstat(root);
  if (!directory.isDirectory() || directory.isSymbolicLink()) return null;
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
  return file;
}

module.exports = { copyManifest, locateAsset, validName };
