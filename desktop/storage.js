// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

// Files are private to the current OS profile. This is a local, single-writer
// store, not a way to isolate users sharing an unlocked account.
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID, createHash } = require("node:crypto");
const { check, fields, newState, validateState, maxBackup } = require("./library.js");

function digest(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function encode(state) {
  return JSON.stringify({ format: "empireabat-backup/1", sha256: digest(state), state });
}

function decode(record) {
  fields(record, ["format", "sha256", "state"]);
  check(record.format === "empireabat-backup/1");
  const state = validateState(record.state);
  check(record.sha256 === digest(state), "damaged");
  return state;
}

function regular(file) {
  const info = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!info) return false;
  if (!info.isFile() || info.nlink !== 1 || info.isSymbolicLink()) throw new Error("Unsafe local data file");
  return info;
}

function write(file, data) {
  regular(file);
  const temp = path.join(path.dirname(file), randomUUID() + ".tmp");
  const fd = fs.openSync(temp, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, data, "utf8");
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temp, file);
  } catch (error) {
    fs.rmSync(temp, { force: true });
    throw error;
  }
}

function acquire(file) {
  const info = regular(file);
  if (info) {
    if (info.size > 16) throw new Error("Invalid session file");
    const pid = Number(fs.readFileSync(file, "utf8"));
    if (!Number.isSafeInteger(pid) || pid <= 0) throw new Error("Cannot verify other session");
    try {
      process.kill(pid, 0);
      throw new Error("Another session is open");
    } catch (e) {
      if (e.code !== "ESRCH") throw e;
    }
    fs.unlinkSync(file);
  }
  fs.writeFileSync(file, String(process.pid), { flag: "wx", mode: 0o600 });
  const held = regular(file);
  return () => {
    const current = regular(file);
    return current && current.dev === held.dev && current.ino === held.ino &&
      current.birthtimeMs === held.birthtimeMs && current.size <= 16 &&
      fs.readFileSync(file, "utf8") === String(process.pid);
  };
}

function openStore(folder, language) {
  const dir = path.resolve(folder);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const stat = fs.lstatSync(dir);
  if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error("Invalid data folder");
  const main = path.join(dir, "state.json");
  const previous = path.join(dir, "previous.json");
  const undo = path.join(dir, "before-restore.json");
  const lock = path.join(dir, "session.lock");
  const ownsLock = acquire(lock);
  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    if (ownsLock()) fs.unlinkSync(lock);
  }
  try {
    let state, recovered = false;
    const copies = [main, previous, undo].filter(file => regular(file));
    for (const file of copies) {
      if (regular(file).size > maxBackup) continue;
      const bytes = fs.readFileSync(file, "utf8");
      try {
        state = decode(JSON.parse(bytes));
        recovered = file !== main;
        break;
      } catch {
        // Try only the known backup slots. Leave damaged data for recovery.
      }
    }
    if (copies.length && !state) throw new Error("No readable progress backup");
    state ??= newState(language);
    if (recovered && regular(main)) fs.renameSync(main, path.join(dir, "damaged-" + randomUUID() + ".json"));
    return {
      get state() { return state; },
      recovered, close,
      save(next, restoring = false) {
        if (closed || !ownsLock()) throw new Error("Closed");
        validateState(next);
        const old = encode(state);
        if (restoring) write(undo, old);
        write(previous, old);
        write(main, encode(next));
        state = next;
      }
    };
  } catch (err) {
    close();
    throw err;
  }
}

module.exports = { openStore, encode, decode };
