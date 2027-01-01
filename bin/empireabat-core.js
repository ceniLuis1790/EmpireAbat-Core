#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const path = require("node:path");
const { parseArgs } = require("node:util");
const { listenLesson } = require("../src/server.js");
const { copyManifest, locateAsset } = require("../src/files.js");
const { version } = require("../package.json");

const help = `EmpireAbat Core ${version} · local lessons on 127.0.0.1

  empireabat-core [--port 0]
  empireabat-core --root DIR --file index.html [--file FILE ...] [--port 4173]

  --root DIR   Trusted, read-only lesson folder. No automatic file discovery.
  --file FILE  Exact path relative to DIR. Repeat for each public file.
  --port PORT  0 for an available port (default) or 1 to 65535.
  -h, --help   Show this help.
  -v, --version

Run without --root to try the included lesson. Stop with Ctrl+C.`;

function parse() {
  const { values, tokens } = parseArgs({
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      port: { type: "string" },
      root: { type: "string" },
      file: { type: "string", multiple: true }
    },
    tokens: true
  });
  for (const name of ["root", "port"]) {
    if (tokens.filter(token => token.name === name).length > 1) {
      throw new Error("Specify --" + name + " only once.");
    }
  }
  return values;
}

async function lesson({ root, file: files }) {
  if (root === undefined && !files) return require("../examples/start.js");
  if (!root || !files?.includes("index.html")) {
    throw new Error("For your own lesson supply --root DIR and --file index.html.");
  }
  root = path.resolve(root);
  // Match the request handler's checks before advertising an address.
  // Never read a file, run a script or enumerate a directory to build the list.
  for (const name of copyManifest(files).keys()) {
    if (!await locateAsset(root, name)) throw new Error("Expected an ordinary, unlinked file.");
  }
  return { root, files };
}

async function main() {
  const options = parse();
  if (options.help) return console.log(help);
  if (options.version) return console.log(version);
  const port = options.port ?? "0";
  if (!/^\d{1,5}$/.test(port) || Number(port) > 65535) {
    throw new Error("Expected a decimal port from 0 to 65535.");
  }
  const server = await listenLesson({ ...await lesson(options), port: Number(port) });
  function stop() {
    server.close();
    setTimeout(() => server.closeAllConnections(), 2000).unref();
  }
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  console.log("http://127.0.0.1:" + server.address().port + "/");
}

main().catch(error => {
  const message = {
    EADDRINUSE: "Port in use. Try --port 0.",
    EACCES: "Permission denied. Check the directory and port.",
    EPERM: "Permission denied. Check the directory and port.",
    ENOENT: "Lesson directory or listed file not found.",
    ENOTDIR: "Expected a lesson directory."
  }[error.code];
  console.error("EmpireAbat Core: " + (message || (error.code ? "Check arguments and file access." : error.message)));
  console.error("Run empireabat-core --help for usage.");
  process.exitCode = 1;
});
