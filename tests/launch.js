// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { createInterface } = require("node:readline");

// Resolve the address from stdout so each suite can run on a free port.
async function launch(t, command, args, cwd) {
  const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
  const done = once(child, "exit");
  let stderr = "";
  child.stderr.setEncoding("utf8").on("data", data => { stderr += data; });
  const lines = createInterface({ input: child.stdout });
  const timeout = setTimeout(() => child.kill("SIGKILL"), 15000);
  t.after(async () => {
    clearTimeout(timeout);
    lines.close();
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
    await done;
  });
  const address = await Promise.race([
    once(lines, "line").then(([line]) => line),
    done.then(() => { throw new Error("No lesson address: " + stderr); })
  ]);
  assert.match(address, /^http:\/\/127\.0\.0\.1:\d+\/$/);
  return {
    address,
    async stop(signal = "SIGTERM") {
      child.kill(signal);
      const [code, actualSignal] = await done;
      clearTimeout(timeout);
      // Windows terminates a child externally instead of delivering SIGTERM.
      if (process.platform !== "win32") assert.deepEqual([code, actualSignal], [0, null], stderr);
    }
  };
}

module.exports = { launch };
