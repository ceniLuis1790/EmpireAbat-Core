// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const byId = id => document.getElementById(id);
const main = byId("content");
const svg = "http://www.w3.org/2000/svg";
const tab = crypto.randomUUID();
const launch = location.hash.slice(1);
if (launch) history.replaceState(null, "", location.pathname);
let key = /^[0-9a-f]{64}$/.test(launch) ? launch : "";
try {
  if (key) sessionStorage.setItem("desktop-session", key);
  else key = sessionStorage.getItem("desktop-session") || "";
} catch {
  // The key stays in memory if a browser disables session storage.
}

let language = "ru";
let view = "home";
let progress, letters, imported, revision, generation, current, pending;
let sequence = 0, saved = 0, timer, ping, pendingSave;
let closed = false, saving = false;
const blobs = new Set();

function t(ru, en) { return language === "ru" ? ru : en; }
function node(tag, cls, ...children) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.append(...children);
  return el;
}
function icon(name) {
  const el = document.createElementNS(svg, "svg");
  const use = document.createElementNS(svg, "use");
  el.setAttribute("class", "icon");
  el.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#" + name);
  el.append(use);
  return el;
}
function button(label, action, cls = "", symbol) {
  const b = node("button", cls, label);
  b.type = "button";
  if (symbol) b.prepend(icon(symbol));
  b.addEventListener("click", action);
  return b;
}
function labelButton(el, text, symbol) {
  el.replaceChildren(icon(symbol), text);
  el.setAttribute("aria-label", text);
}

async function request(action, fields = {}, leaving = false) {
  const body = JSON.stringify({ action, ...fields });
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch("/session", {
      method: "POST", cache: "no-store", credentials: "omit", redirect: "error", keepalive: leaving,
      headers: { "Content-Type": "application/json", "X-Study-Key": key, "X-Study-Tab": tab }, body
    });
    const data = await response.json();
    if (response.ok) return data;
    if (data.error !== "busy" || leaving) throw new Error(data.error);
    await new Promise(resolve => setTimeout(resolve, 125 * (attempt + 1)));
  }
  throw new Error("busy");
}

function status() {
  const target = byId("save");
  if (sequence === saved) target.replaceChildren(icon("tick"), t("Сохранено на ПК", "Saved on this PC"));
  else target.textContent = saving ? t("Сохранение…", "Saving…") : t("Не сохранено", "Unsaved");
}
function notice(text, retry = false) {
  const target = byId("error");
  target.replaceChildren(text);
  if (retry) target.append(button(t("Сохранить снова", "Retry save"), () => flush().catch(report)));
  target.hidden = !text;
}
function report(error) {
  const messages = {
    duplicate: t("Урок с таким идентификатором уже добавлен.", "A lesson with that ID is already in your library."),
    files: t("Проверьте форматы и точные имена всех файлов из списка.", "Check the formats and exact names of all listed files."),
    limit: t("Превышен размер файла или библиотеки.", "File or library limit exceeded."),
    invalid: t("Проверьте формат урока или резервной копии.", "Check the lesson or backup format."),
    damaged: t("Содержимое копии изменилось. Выберите другой файл.", "Backup integrity check failed. Choose another copy."),
    changed: t("Эта вкладка устарела. Продолжайте в последней открытой вкладке.", "This tab is out of date. Use the most recently opened tab."),
    storage: t("Не удалось записать данные. Проверьте свободное место и права на папку.", "Cannot save. Check free disk space and folder permissions.")
  };
  notice(messages[error.message] || t("Нет связи с приложением. Скопируйте несохранённые заметки перед перезапуском.",
    "Connection lost. Copy any unsaved notes before restarting."), saved !== sequence && error.message !== "changed");
  status();
}
function update(data) {
  ({ progress, letters, revision, generation } = data);
  language = progress.language;
  imported = data.lessons;
  saved = sequence;
  status();
}
function dirty() {
  sequence++;
  clearTimeout(timer);
  status();
  timer = setTimeout(() => flush().catch(report), 240);
}
async function flush() {
  clearTimeout(timer);
  if (pendingSave) return pendingSave;
  pendingSave = (async () => {
    saving = true;
    try {
      while (saved < sequence) {
        const sent = sequence;
        status();
        const result = await request("save", { sequence: sent, progress, generation });
        revision = result.revision;
        saved = sent;
      }
    } finally {
      saving = false;
      status();
    }
  })();
  try { await pendingSave; } finally { pendingSave = null; }
}

function releaseMedia() {
  for (const url of blobs) URL.revokeObjectURL(url);
  blobs.clear();
}
async function quit() {
  try {
    await flush();
    await request("quit", { progress, sequence, generation });
    closed = true;
    clearInterval(ping);
    releaseMedia();
    try { sessionStorage.removeItem("desktop-session"); } catch { /* No storage. */ }
    byId("shell").remove();
    const screen = byId("launch");
    screen.textContent = t("Занятие сохранено. Можно закрыть вкладку.", "Lesson saved. You can close this tab.");
    screen.hidden = false;
  } catch (error) { report(error); }
}

const items = () => [
  { id: "look", type: t("Карточка", "Flashcard"), title: t("Похожие буквы", "Lookalike letters") },
  { id: "quiz", type: t("Викторина", "Quiz"), title: t("Код символа", "A character’s code") },
  { id: "letters", type: t("Лаборатория", "Character lab"), title: t("Алфавиты мира", "Writing systems") },
  ...imported.map(item => ({ ...item, type: t("Мой урок", "My lesson") }))
];
const entry = id => progress.entries.find(row => row.id === id);
const lesson = id => items().find(item => item.id === id);
function titles() {
  return [
    ["home", "book", t("Мои занятия", "My lessons")],
    ["stars", "mark", t("Закладки", "Bookmarks")],
    ["notes", "pencil", t("Заметки", "Notes")],
    ["import", "plus", t("Добавить урок", "Add a lesson")],
    ["backup", "archive", t("Копии данных", "Backups")]
  ];
}

function openLesson(id) {
  if (progress.last !== id) {
    progress.previous = progress.last;
    progress.last = id;
    dirty();
  }
  current = id;
  navigate("study");
}

function navigate(next) {
  view = next;
  render();
  main.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function pin(id) {
  const row = entry(id);
  const el = button("", () => {
    row.starred = !row.starred;
    dirty();
    if (view === "stars") navigate("stars");
    else sync();
  }, "pin", "mark");
  function sync() {
    el.setAttribute("aria-pressed", row.starred);
    const action = row.starred ? t("Убрать закладку", "Remove bookmark") : t("В закладки", "Bookmark");
    el.setAttribute("aria-label", action + " · " + lesson(id).title);
    el.title = action;
  }
  sync();
  return el;
}

function cover(id) {
  const art = document.createElementNS(svg, "svg");
  art.setAttribute("viewBox", "0 0 170 128");
  art.setAttribute("class", "cover-art");
  art.setAttribute("aria-hidden", "true");
  const tile = (x, y, a, fill, glyph) => {
    const g = document.createElementNS(svg, "g");
    g.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + a + " 27 38)");
    for (const offset of [4, 0]) {
      const r = document.createElementNS(svg, "rect");
      for (const [k,v] of Object.entries({ y: offset, width: 54, height: 75, rx: 8,
        fill: offset ? "#173f36" : fill, stroke: "#173f36", "stroke-width": 1.8 })) r.setAttribute(k, v);
      g.append(r);
    }
    const text = document.createElementNS(svg, "text");
    for (const [k,v] of Object.entries({ x: 27, y: 51, fill: "#153e36", "text-anchor": "middle",
      "font-family": "Georgia, serif", "font-size": 39, "font-weight": "bold" })) text.setAttribute(k, v);
    text.textContent = glyph;
    g.append(text);
    art.append(g);
  };
  if (id === "look") {
    tile(31, 26, -13, "#ffc65b", "A");
    tile(83, 25, 12, "#99d6ba", "А");
  } else if (id === "quiz") {
    tile(45, 28, -10, "#8bcdb6", "✓");
    tile(74, 22, 12, "#ff986d", "?");
  } else if (id === "letters") {
    tile(10, 30, -12, "#9cd7bc", "Ӏ");
    tile(105, 30, 12, "#ff9363", "ع");
    tile(58, 18, 1, "#ffe09a", "Ж");
  } else tile(58, 24, 9, "#fff5d0", "Aa");
  return node("span", "cover " + id, art);
}

function card(item) {
  const row = entry(item.id);
  const b = button("", () => openLesson(item.id), "open-lesson");
  b.dataset.id = item.id;
  const message = row.completed ? t("Выполнено", "Completed") :
    row.choice >= 0 || item.id === progress.last ? t("Продолжить", "Continue") : t("Начать", "Start");
  b.replaceChildren(cover(item.id), node("span", "card-body", node("span", "label", item.type),
    node("strong", "", item.title), node("span", row.completed ? "next done" : "next",
      message, icon(row.completed ? "tick" : "right"))));
  return node("article", "card", b, pin(item.id));
}

function home() {
  const total = progress.entries.length;
  const done = progress.entries.filter(row => row.completed).length;
  const meter = node("progress");
  meter.max = total;
  meter.value = done;
  const count = t("Выполнено " + done + " из " + total, done + " of " + total + " completed");
  meter.setAttribute("aria-label", count);
  main.firstChild.append(node("div", "counter", count, meter));
  const recent = progress.last;
  const next = recent && !entry(recent).completed ? recent :
    progress.entries.find(row => !row.completed)?.id || recent || "look";
  const item = lesson(next);
  const resume = recent === next;
  const start = button(done === total ? t("Повторить занятие", "Review lesson") :
    resume ? t("Продолжить", "Continue") : t("Начать занятие", "Start lesson"), () => openLesson(next));
  start.append(icon("right"));
  const heading = done === total ? t("Все задания пройдены", "All activities complete") :
    resume ? t("Последнее занятие", "Last lesson") : t("Следующее занятие", "Up next");
  main.append(node("div", "hero", byId("scene").content.cloneNode(true),
    node("div", "hero-copy", node("p", "label", heading), node("h2", "", item.title), start)));
  main.append(node("div", "section-heading", node("h2", "", t("Библиотека", "Library")),
    node("p", "", t("Демонстрационные уроки и ваши материалы", "Sample lessons and your materials"))));
  main.append(node("div", "grid", ...items().map(card)));
}

function collection() {
  const stars = view === "stars";
  const selected = items().filter(item => stars ? entry(item.id).starred : entry(item.id).note.trim());
  if (!selected.length) {
    main.append(node("div", "panel", node("p", "muted", stars ?
      t("Нажмите на значок закладки в углу урока, чтобы сохранить его здесь.", "Select the bookmark in a lesson corner to keep it here.") :
      t("Откройте занятие и запишите свою мысль. Здесь появятся заметки по урокам.", "Write a note inside a lesson to find it here.")),
    button(t("К занятиям", "Browse lessons"), () => navigate("home"), "primary")));
  } else if (stars) main.append(node("div", "grid", ...selected.map(card)));
  else for (const item of selected) main.append(node("article", "panel",
    node("h2", "", item.title), node("p", "free", entry(item.id).note),
    button(t("Открыть занятие", "Open lesson"), () => openLesson(item.id), "secondary", "pencil")));
}

function flashcard(block, row) {
  const tile = (letter, label, lang) => {
    const glyph = node("b", "", letter);
    glyph.lang = lang;
    return node("div", "tile", glyph, label);
  };
  const answer = node("p", "feedback", t("Нет. У латинской A код U+0041, у кириллической А — U+0410.",
    "No. Latin A has code U+0041 and Cyrillic А has U+0410."));
  answer.id = "answer";
  const reveal = button("", () => {
    row.choice = row.choice === 1 ? 0 : 1;
    if (row.choice === 1) row.completed = true;
    sync();
    dirty();
  }, "primary");
  reveal.setAttribute("aria-controls", "answer");
  function sync() {
    answer.hidden = row.choice !== 1;
    reveal.setAttribute("aria-expanded", !answer.hidden);
    reveal.textContent = answer.hidden ? t("Показать ответ", "Show answer") : t("Скрыть ответ", "Hide answer");
  }
  sync();
  block.append(node("h2", "prompt", t("Это один и тот же символ?", "Are these the same character?")),
    node("div", "pair", tile("A", t("Латиница", "Latin"), "en"), tile("А", t("Кириллица", "Cyrillic"), "ru")), reveal, answer);
}

function quiz(block, row, item) {
  const { question, options, correct, explanation } = item.id === "quiz" ? {
    question: t("Как называется номер символа в Юникоде?", "What does Unicode call the number assigned to a character?"),
    options: [t("Шрифт", "A font"), t("Кодовая точка", "A code point"), t("Сочетание клавиш", "A keyboard shortcut")],
    correct: 1, explanation: t("Например, U+0041 — кодовая точка латинской A.", "For example, U+0041 identifies Latin A.")
  } : item;
  const feedback = node("div", "feedback");
  feedback.setAttribute("role", "status");
  function sync() {
    for (const [i, el] of Array.from(choices.children).entries()) {
      el.setAttribute("aria-pressed", i === row.choice);
      el.classList.toggle("correct", i === correct && i === row.choice);
    }
    const ok = row.choice === correct;
    feedback.classList.toggle("warn", !ok);
    if (row.choice === -1) feedback.replaceChildren();
    else if (ok) feedback.replaceChildren(node("strong", "", t("Верно!", "Correct!")), explanation);
    else feedback.textContent = t("Попробуйте ещё раз. Можно выбрать другой ответ.", "Try again. Pick a different answer.");
  }
  const choices = node("div", "choice-list", ...options.map((opt, index) => button(opt, () => {
    row.choice = index;
    if (index === correct) row.completed = true;
    sync();
    dirty();
  })));
  block.append(node("h2", "prompt", question), choices, feedback);
  sync();
}

function lab(block, row) {
  const result = node("div", "feedback");
  result.setAttribute("role", "status");
  const describe = item => language === "ru" ? item.ru : item;
  function sync() {
    Array.from(list.children).forEach((el, i) => el.setAttribute("aria-pressed", row.choice === i));
    if (row.choice < 0) return;
    const item = letters[row.choice];
    const hex = item.letter.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
    result.replaceChildren(node("code", "", "U+" + hex), node("strong", "", describe(item).name), describe(item).note);
  }
  const list = node("div", "alphabet", ...letters.map((item, index) => {
    const b = button(item.letter, () => {
      row.completed = true;
      row.choice = index;
      sync();
      dirty();
    });
    b.title = describe(item).name;
    b.setAttribute("aria-label", item.letter + " · " + b.title);
    return b;
  }));
  block.append(node("h2", "prompt", t("Выберите букву и узнайте её код", "Choose a letter to see its code point")), list, result);
  sync();
}

async function attachments(panel, item) {
  for (const file of item.files) {
    const { mime, data } = await request("asset", { id: item.id, kind: file.kind });
    if (!panel.isConnected) return;
    const image = file.kind === "image";
    const el = node(image ? "img" : file.kind, "attachment");
    if (image) {
      el.alt = file.label;
      el.src = "data:" + mime + ";base64," + data;
    } else {
      el.controls = true;
      el.preload = "metadata";
      el.setAttribute("aria-label", file.label);
      el.disableRemotePlayback = true;
      const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
      el.src = URL.createObjectURL(new Blob([bytes], { type: mime }));
      blobs.add(el.src);
    }
    el.addEventListener("error", () => {
      if (panel.isConnected) el.replaceWith(node("p", "warn", t("Не удалось открыть этот файл.", "Cannot display this file.")));
    });
    panel.append(el, node("p", "hint description", file.label));
  }
}

function study() {
  const item = lesson(current);
  const row = entry(current);
  const controls = node("div", "row", button(t("К занятиям", "All lessons"), () => navigate("home"), "", "left"));
  if (progress.previous) controls.append(button(t("Вернуться", "Return") + " · " + lesson(progress.previous).title,
    () => openLesson(progress.previous), "secondary"));
  main.insertBefore(controls, main.firstChild);
  main.querySelector(".headrow").append(pin(current));
  const block = node("section", "panel exercise", node("p", "label", item.type));
  const notes = node("textarea");
  notes.id = "note";
  notes.maxLength = 1000;
  notes.spellcheck = false;
  notes.autocomplete = "off";
  notes.setAttribute("autocorrect", "off");
  notes.value = row.note;
  const hint = node("p", "hint");
  const count = () => { hint.textContent = notes.value.length + " / 1000"; };
  count();
  notes.addEventListener("input", () => {
    row.note = notes.value;
    count();
    dirty();
  });
  const label = node("label", "", icon("pencil"), t("Моя заметка", "My note"));
  label.htmlFor = notes.id;
  const pad = node("section", "panel notepad", label, notes, hint, node("p", "hint",
    t("Хранится на этом компьютере. Не записывайте личные данные.", "Stored on this PC. Leave out personal information.")));
  main.append(node("div", "work", block, pad));
  if (current === "look") flashcard(block, row);
  else if (current === "letters") lab(block, row);
  else {
    if (item.files) {
      const media = node("div");
      media.id = "media";
      block.append(node("p", "free", item.text), media);
      attachments(media, item).catch(report);
    }
    quiz(block, row, item);
  }
  const next = items()[items().findIndex(s => s.id === current) + 1];
  const again = button(t("Повторить", "Try again"), () => {
    row.choice = -1;
    dirty();
    navigate("study");
  }, "secondary", "again");
  const forward = button(next ? t("Дальше", "Next lesson") : t("К занятиям", "All lessons"),
    () => next ? openLesson(next.id) : navigate("home"), "primary");
  forward.append(icon("right"));
  block.append(node("div", "controls", again, forward));
  if (item.files) {
    block.append(button(t("Удалить этот урок", "Remove this lesson"), () => inspect(item.id, "remove").catch(report), "remove"));
  }
}

function chooser(text, many, handle) {
  const file = node("input");
  file.type = "file";
  file.multiple = many;
  file.accept = many ? ".json,.jpg,.png,.webp,.mp3,.wav,.mp4,.webm" : ".json";
  file.addEventListener("change", async () => {
    if (!file.files.length) return;
    file.disabled = true;
    try {
      await handle(Array.from(file.files));
    } catch (error) {
      report(error);
    } finally {
      file.value = "";
      file.disabled = false;
    }
  });
  return node("label", "file", icon(many ? "plus" : "archive"), text, file);
}

async function payload(files, mode) {
  const restore = mode === "restore";
  const manifest = restore ? files[0] : files.find(f => f.name === "lesson.json");
  if (!manifest || (restore ? files.length !== 1 : files.length > 4)) throw new Error("files");
  if (manifest.size > (restore ? 18 * 1024 * 1024 : 65536) ||
      (!restore && files.reduce((total, f) => total + f.size, 0) > 12 * 1024 * 1024 + manifest.size)) {
    throw new Error("limit");
  }
  let json;
  try {
    json = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await manifest.arrayBuffer()));
  } catch { throw new Error("invalid"); }
  if (restore) return json;
  if (!Array.isArray(json?.files) || json.files.length !== files.length - 1) throw new Error("files");
  const assets = [];
  for (const f of files) {
    if (f === manifest) continue;
    if (!json.files.some(desc => desc?.name === f.name)) throw new Error("files");
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(reader.result.split(",")[1]));
      reader.addEventListener("error", () => reject(new Error("files")));
      reader.readAsDataURL(f);
    });
    assets.push({ name: f.name, data });
  }
  return { lesson: json, assets };
}

async function inspect(files, mode) {
  notice("");
  const remove = mode === "remove";
  const record = remove ? files : await payload(files, mode);
  await flush();
  const review = { mode, revision, payload: record };
  const result = await request("inspect", review);
  const restore = mode === "restore";
  pending = review;
  byId("confirm-title").textContent = restore ? t("Восстановить копию?", "Restore backup?") : t("Добавить урок?", "Add this lesson?");
  byId("summary").textContent = restore ?
    t("Будут заменены уроки, заметки и прогресс. Перед заменой сохранится файл before-restore.json. Занятий в копии — ",
      "This replaces lessons, notes and progress. Your current copy will be saved as before-restore.json. Lessons in backup — ") + result.count :
    result.title + ". " + t("Убедитесь, что у вас есть право использовать эти материалы.", "Check that you have permission to use these materials.");
  byId("cancel").textContent = t("Отмена", "Cancel");
  byId("accept").textContent = restore ? t("Восстановить", "Restore") : t("Добавить", "Add lesson");
  if (remove) {
    byId("confirm-title").textContent = t("Удалить урок?", "Remove lesson?");
    byId("summary").textContent = lesson(record).title + ". " + t(
      "Урок, его файлы, заметка и отметки будут удалены из библиотеки. Резервная копия сохранится в before-restore.json.",
      "This removes the lesson, its files, note and results from your library. A backup will be saved in before-restore.json.");
    byId("accept").textContent = t("Удалить", "Remove");
  }
  document.querySelector("dialog").showModal();
  byId("cancel").focus();
}

async function confirmImport() {
  if (!pending) return;
  const input = pending;
  pending = null;
  byId("accept").disabled = byId("cancel").disabled = true;
  try {
    const data = await request("commit", input);
    update(data);
    navigate("home");
    notice("");
  } catch (error) {
    report(error);
  } finally {
    byId("accept").disabled = byId("cancel").disabled = false;
    document.querySelector("dialog").close();
  }
}

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  const link = node("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function exportData() {
  try {
    await flush();
    download("EmpireAbat-" + new Date().toISOString().slice(0, 10) + ".json", await request("export"));
  } catch (error) { report(error); }
}

function tools() {
  if (view === "import") {
    const sample = button(t("Скачать пример", "Save sample"), () => download("lesson.json", {
      format: "empireabat-lesson/1", id: "lesson-ce-pair", title: t("Ӏ или I?", "Ӏ or I?"),
      text: t("Сравните коды кириллической Ӏ и латинской I.", "Compare Cyrillic Ӏ and Latin I."),
      question: t("Какой знак относится к кириллице?", "Which character is Cyrillic?"),
      options: ["I · U+0049", "Ӏ · U+04C0"], correct: 1,
      explanation: t("В сочетании кӀ используется кириллическая Ӏ.", "The Chechen combination кӀ contains Cyrillic Ӏ."), files: []
    }), "secondary", "download");
    main.append(node("section", "panel", node("h2", "", t("Файл занятия", "Lesson file")),
      node("p", "", t("Выберите lesson.json вместе с перечисленными в нём файлами. В Windows удерживайте Ctrl. Пример можно скачать и сразу добавить.",
        "Select lesson.json and all files listed in it together. Hold Ctrl on Windows. You can save the sample and import it right away.")),
      node("div", "controls", chooser(t("Выбрать файлы", "Choose files"), true, files => inspect(files, "import")), sample),
      node("p", "hint", t("До 10 своих уроков. На всю библиотеку — 12 МиБ медиа. Для каждого урока можно добавить одно изображение (JPG, PNG, WebP), аудио (WAV, MP3) и видео (WebM, MP4).",
        "Up to 10 imported lessons and 12 MiB of media across the library. One image (JPG, PNG, WebP), audio (WAV, MP3) and video (WebM, MP4) per lesson.")),
      node("p", "hint", t("Берите материалы только у тех, кому доверяете. Приложение не открывает HTML, архивы и скрипты.",
        "Use trusted sources only. Import accepts no HTML, archives or scripts."))));
  } else {
    main.append(node("section", "panel", node("h2", "", t("Экспорт", "Export")),
      node("p", "", t("Сохраните копию занятий, отметок, заметок, закладок и медиафайлов в выбранном вами месте. Копия содержит открытый текст. Храните её в личной папке.",
        "Keep lessons, results, notes, bookmarks and media in a file you control. The backup is unencrypted. Store it in a private folder.")),
      button(t("Сохранить копию", "Download backup"), exportData, "primary", "download")),
    node("section", "panel", node("h2", "", t("Восстановление", "Restore")),
      node("p", "", t("Выберите сохранённую копию JSON. Восстановление заменит текущие данные после подтверждения.",
        "Choose a JSON backup. Restoring it will replace your current data after confirmation.")),
      chooser(t("Выбрать копию", "Choose backup"), false, files => inspect(files, "restore")),
      node("p", "hint", t("В Windows текущая и предыдущая копии находятся в %LOCALAPPDATA%\\EmpireAbat Core Desktop. Для возврата к состоянию перед восстановлением откройте before-restore.json.",
        "Windows keeps current and previous copies in %LOCALAPPDATA%\\EmpireAbat Core Desktop. Choose before-restore.json to undo a restore."))));
  }
}

function render() {
  releaseMedia();
  const menu = titles();
  document.documentElement.lang = language;
  const title = view === "study" ? lesson(current).title : menu.find(item => item[0] === view)[2];
  document.title = title + " · EmpireAbat Core Desktop";
  byId("nav").setAttribute("aria-label", t("Меню", "Menu"));
  byId("nav").replaceChildren(...menu.map(([id, symbol, label]) => {
    const b = button(label, () => navigate(id), "", symbol);
    b.dataset.page = id;
    if (view === id || (id === "home" && view === "study")) b.setAttribute("aria-current", "page");
    return b;
  }));
  labelButton(byId("quit"), t("Сохранить и выйти", "Save and exit"), "exit");
  labelButton(byId("mobile-quit"), t("Сохранить и выйти", "Save and exit"), "exit");
  byId("privacy").replaceChildren(icon("lock"), t("Без интернета. Данные хранятся на этом ПК.", "Offline. Your data stays on this PC."));
  byId("overline").textContent = t("Занятия без интернета", "Offline learning");
  const lang = byId("language");
  lang.lang = t("en", "ru");
  lang.replaceChildren(icon("globe"), t("EN", "RU"));
  lang.setAttribute("aria-label", t("EN · Switch to English", "RU · Переключить на русский"));
  const heading = node("h1", "", title);
  heading.tabIndex = -1;
  main.replaceChildren(node("div", "headrow", heading));
  if (view === "home") home();
  else if (view === "study") study();
  else if (["notes", "stars"].includes(view)) collection();
  else tools();
  status();
}

async function start() {
  if (!key) throw new Error("forbidden");
  const data = await request("open");
  update(data);
  byId("launch").hidden = true;
  byId("shell").hidden = false;
  render();
  if (data.recovered) notice(t("Открыта резервная копия. Проверьте последние записи.",
    "Opened a recovery copy. Please check your most recent changes."));
  clearInterval(ping);
  ping = setInterval(() => {
    if (!closed && !saving) request("ping").catch(report);
  }, 30000);
}

byId("language").addEventListener("click", () => {
  language = language === "ru" ? "en" : "ru";
  progress.language = language;
  dirty();
  render();
});
for (const id of ["quit", "mobile-quit"]) byId(id).addEventListener("click", quit);
byId("cancel").addEventListener("click", () => document.querySelector("dialog").close());
document.querySelector("dialog").addEventListener("cancel", event => {
  if (byId("accept").disabled) event.preventDefault();
});
document.querySelector("dialog").addEventListener("close", () => { pending = null; });
byId("accept").addEventListener("click", confirmImport);

document.addEventListener("visibilitychange", () => {
  if (document.hidden && progress && !closed && saved !== sequence) flush().catch(report);
});
window.addEventListener("pagehide", () => {
  if (closed || !progress) return;
  clearTimeout(timer);
  clearInterval(ping);
  request("close", { progress, sequence: ++sequence, generation }, true).catch(() => {});
});
window.addEventListener("pageshow", event => {
  if (event.persisted && !closed) start().catch(report);
});

start().catch(() => {
  byId("launch").textContent = "Сеанс недоступен. Откройте EmpireAbat Core Desktop заново. / Session unavailable. Reopen EmpireAbat Core Desktop.";
});
