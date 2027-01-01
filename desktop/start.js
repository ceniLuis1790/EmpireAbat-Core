// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const os = require("node:os");
const path = require("node:path");
const { startDesktop } = require("./server.js");

async function run() {
  const base = process.platform === "win32" ? process.env.LOCALAPPDATA : path.join(os.homedir(), ".local", "share");
  if (!base || !path.isAbsolute(base)) throw new Error("Missing local profile");
  const directory = path.join(base, "EmpireAbat Core Desktop");
  const language = Intl.DateTimeFormat().resolvedOptions().locale.startsWith("ru") ? "ru" : "en";
  const { stop, url } = await startDesktop({ directory, language });
  if (process.argv[2] === "--check") {
    stop();
    process.stdout.write("READY\n");
    return;
  }
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  // Only the launcher (or a user running from source) receives this one-session link.
  process.stdout.write(url + "\n");
}

run().catch(() => {
  process.stderr.write("Close other Desktop sessions and check the local data folder. "
    + "Закройте другие окна Desktop и проверьте папку данных.\n");
  process.exitCode = 1;
});
