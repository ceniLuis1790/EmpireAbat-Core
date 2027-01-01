// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

// Imports are declarative exercises. Filenames are identifiers in a user's explicit
// selection, never filesystem paths. A lesson cannot name an executable or a URL.
const { validName } = require("../src/files.js");
const { extname } = require("node:path");

const builtins = ["look", "quiz", "letters"];
const maxMedia = 12 * 1024 * 1024;
const maxBackup = 18 * 1024 * 1024;
const maxLessons = 10;
const formats = {
  ".png": ["image", "image/png", b => b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"],
  ".jpg": ["image", "image/jpeg", b => b[0] === 255 && b[1] === 216 && b[2] === 255],
  ".webp": ["image", "image/webp", b => tag(b, 0, "RIFF") && tag(b, 8, "WEBP")],
  ".wav": ["audio", "audio/wav", b => tag(b, 0, "RIFF") && tag(b, 8, "WAVE")],
  ".mp3": ["audio", "audio/mpeg", b => tag(b, 0, "ID3") || (b[0] === 255 && (b[1] & 224) === 224)],
  ".mp4": ["video", "video/mp4", b => tag(b, 4, "ftyp")],
  ".webm": ["video", "video/webm", b => b.readUInt32BE(0) === 0x1a45dfa3]
};

function tag(bytes, start, text) {
  return bytes.toString("latin1", start, start + text.length) === text;
}

function check(condition, reason = "invalid") {
  if (!condition) throw new RangeError(reason);
}

function fields(value, names) {
  check(value && typeof value === "object" && !Array.isArray(value));
  check(Object.keys(value).length === names.length && names.every(k => Object.hasOwn(value, k)));
}

function text(value, limit, required = true) {
  check(typeof value === "string" && value.isWellFormed() && value.length <= limit);
  check(!required || value.trim().length);
  check(!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(value));
}

function integer(value, low, high) {
  check(Number.isSafeInteger(value) && value >= low && value <= high);
}

function validateImport(record) {
  fields(record, ["lesson", "assets"]);
  const { lesson, assets } = record;
  fields(lesson, ["format", "id", "title", "text", "question", "options", "correct", "explanation", "files"]);
  check(lesson.format === "empireabat-lesson/1");
  check(typeof lesson.id === "string" && /^lesson-[a-z0-9][a-z0-9-]{0,39}$/.test(lesson.id));
  text(lesson.title, 100);
  text(lesson.text, 4000);
  text(lesson.question, 500);
  text(lesson.explanation, 1200);
  check(Array.isArray(lesson.options) && lesson.options.length >= 2 && lesson.options.length <= 5);
  for (const option of lesson.options) text(option, 240);
  check(new Set(lesson.options.map(x => x.trim())).size === lesson.options.length);
  integer(lesson.correct, 0, lesson.options.length - 1);
  check(Array.isArray(lesson.files) && lesson.files.length <= 3 && Array.isArray(assets));
  check(assets.length === lesson.files.length, "files");
  const names = new Set();
  const kinds = new Set();
  let total = 0;
  for (const file of lesson.files) {
    fields(file, ["kind", "name", "label"]);
    text(file.name, 120);
    text(file.label, 320);
    const { name, kind } = file;
    check(validName(name) && !name.includes("/") && !name.includes("%") && name === name.normalize("NFC"), "files");
    const format = formats[extname(name).toLowerCase()];
    check(format && format[0] === kind && !kinds.has(kind) && !names.has(name.toLowerCase()), "files");
    kinds.add(kind);
    names.add(name.toLowerCase());
    const asset = assets.find(item => item?.name === name);
    check(asset, "files");
    fields(asset, ["name", "data"]);
    check(typeof asset.data === "string" && asset.data.length <= Math.ceil(maxMedia / 3) * 4, "limit");
    const bytes = Buffer.from(asset.data, "base64");
    total += bytes.length;
    check(total <= maxMedia, "limit");
    check(bytes.length >= 12 && bytes.toString("base64") === asset.data && format[2](bytes), "files");
  }
  return total;
}

function entry(id) {
  return { id, note: "", starred: false, completed: false, choice: -1 };
}

function newState(language = "ru") {
  return {
    format: "empireabat-desktop/1", lessons: [],
    progress: { language, last: null, previous: null, entries: builtins.map(entry) }
  };
}

function validateProgress(progress, lessons) {
  fields(progress, ["language", "last", "previous", "entries"]);
  check(["en", "ru"].includes(progress.language));
  const options = new Map([["look", 2], ["quiz", 3], ["letters", 5]]);
  for (const { lesson } of lessons) options.set(lesson.id, lesson.options.length);
  for (const id of [progress.last, progress.previous]) check(id === null || options.has(id));
  check(Array.isArray(progress.entries) && progress.entries.length === options.size);
  for (const row of progress.entries) {
    fields(row, ["id", "note", "starred", "completed", "choice"]);
    check(options.has(row.id));
    integer(row.choice, -1, options.get(row.id) - 1);
    options.delete(row.id);
    text(row.note, 1000, false);
    check(typeof row.completed === "boolean" && typeof row.starred === "boolean");
  }
  // Leave room for closing the lesson in one bounded keepalive request.
  check(Buffer.byteLength(JSON.stringify(progress)) <= 48 * 1024, "limit");
}

function validateState(state) {
  fields(state, ["format", "lessons", "progress"]);
  check(state.format === "empireabat-desktop/1" && Array.isArray(state.lessons));
  check(state.lessons.length <= maxLessons, "limit");
  const ids = new Set();
  let bytes = 0;
  for (const lesson of state.lessons) {
    bytes += validateImport(lesson);
    check(!ids.has(lesson.lesson.id), "duplicate");
    ids.add(lesson.lesson.id);
  }
  check(bytes <= maxMedia && Buffer.byteLength(JSON.stringify(state)) <= maxBackup - 512, "limit");
  validateProgress(state.progress, state.lessons);
  return state;
}

function addLesson(state, record) {
  validateImport(record);
  const progress = { ...state.progress, entries: [...state.progress.entries, entry(record.lesson.id)] };
  return validateState({ ...state, progress, lessons: [...state.lessons, record] });
}

function removeLesson(state, id) {
  check(state.lessons.some(record => record.lesson.id === id));
  const { progress } = state;
  return validateState({
    ...state,
    lessons: state.lessons.filter(record => record.lesson.id !== id),
    progress: {
      ...progress,
      last: progress.last === id ? null : progress.last,
      previous: progress.previous === id ? null : progress.previous,
      entries: progress.entries.filter(row => row.id !== id)
    }
  });
}

function media(state, id, kind) {
  const record = state.lessons.find(item => item.lesson.id === id);
  const file = record?.lesson.files.find(item => item.kind === kind);
  check(file, "files");
  return { mime: formats[extname(file.name).toLowerCase()][1], data: record.assets.find(item => item.name === file.name).data };
}

module.exports = { newState, validateState, validateProgress, addLesson, removeLesson, media, maxBackup, fields, check };
