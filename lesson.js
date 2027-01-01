// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const select = selector => document.querySelector(selector);
const reveal = select("#reveal");
const answer = select("#answer");
const feedback = select("#feedback");
const letters = select("#letters");
const note = select("#note");
const retry = select("#retry");
const language = select("#language");
const labels = [...document.querySelectorAll("[data-ru]")].map(node => [node, node.textContent]);
let russian = false;
let characters = [];
let active = 0;
let loading = false;
const translate = (en, ru) => russian ? ru : en;

select(".static-message").hidden = document.documentElement.dataset.mode !== "static";

function showAnswer() {
  reveal.setAttribute("aria-expanded", String(!answer.hidden));
  reveal.firstElementChild.textContent = answer.hidden
    ? translate("Show answer", "Показать ответ")
    : translate("Hide answer", "Скрыть ответ");
}

reveal.addEventListener("click", () => {
  answer.hidden = !answer.hidden;
  showAnswer();
});

function selectButton(selected) {
  for (const button of selected.parentElement.children) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
}

function showFeedback() {
  const choice = select(".choices [aria-pressed=true]");
  if (!choice) return;
  const correct = choice.hasAttribute("data-correct");
  feedback.classList.toggle("correct", correct);
  feedback.textContent = correct
    ? translate("Correct! U+0041 is one example.", "Верно! Например, U+0041.")
    : translate("Try again. Look at the numbers on the flashcard.", "Попробуйте ещё раз. Подсказка есть в ответе на карточке.");
}

for (const choice of document.querySelectorAll(".choices button")) {
  choice.addEventListener("click", () => {
    selectButton(choice);
    showFeedback();
  });
}

function describe(item, key) {
  return russian && typeof item.ru?.[key] === "string" ? item.ru[key] : item[key];
}

function choose(index) {
  active = index;
  selectButton(letters.children[index]);
  const item = characters[index];
  const hex = item.letter.codePointAt(0).toString(16).toUpperCase();
  select("#point").textContent = "U+" + hex.padStart(4, "0");
  select("#name").textContent = describe(item, "name");
  note.textContent = describe(item, "note");
}

function renderLetters() {
  retry.hidden = loading || characters.length > 0;
  if (!characters.length) {
    note.textContent = loading
      ? translate("Loading the local character list…", "Загружаем список букв…")
      : translate("Cannot load the character list. Check the JSON file.", "Не удалось открыть список букв. Проверьте файл JSON.");
    return;
  }
  // Each lesson string is text, even if the data contains markup.
  letters.replaceChildren();
  characters.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", describe(item, "name"));
    button.title = describe(item, "name");
    const glyph = document.createElement("b");
    glyph.textContent = item.letter;
    glyph.dir = "auto";
    if (["en", "ru", "ce", "ar"].includes(item.lang)) glyph.lang = item.lang;
    button.append(glyph);
    button.addEventListener("click", () => choose(index));
    letters.append(button);
  });
  choose(active);
}

async function loadLetters() {
  loading = true;
  renderLetters();
  try {
    const response = await fetch("./Буквы-Ӏ.json");
    if (!response.ok) throw new Error("Missing character list");
    const items = await response.json();
    if (!Array.isArray(items) || !items.length || !items.every(item =>
      item && typeof item.letter === "string" && [...item.letter].length === 1 &&
      [item.script, item.name, item.note].every(value => typeof value === "string")
    )) throw new Error("Invalid character list");
    characters = items;
  } catch {
    characters = [];
  } finally {
    loading = false;
    renderLetters();
  }
}

language.addEventListener("click", () => {
  russian = !russian;
  document.documentElement.lang = russian ? "ru" : "en";
  document.title = russian
    ? "Знакомство с Юникодом · EmpireAbat Core" : "Meet Unicode · EmpireAbat Core";
  language.lang = russian ? "en" : "ru";
  language.setAttribute("aria-label", translate("RU — переключить на русский", "EN — Switch to English"));
  language.lastElementChild.textContent = translate("RU", "EN");
  for (const [node, en] of labels) node.textContent = translate(en, node.dataset.ru);
  showAnswer();
  showFeedback();
  renderLetters();
});

select("#compare-link").addEventListener("click", event => {
  const index = characters.findIndex(item => item.letter === "Ӏ");
  if (index < 0) return;
  event.preventDefault();
  choose(index);
  select("#lab").scrollIntoView({ block: "center" });
  letters.children[index].focus({ preventScroll: true });
});

retry.addEventListener("click", async () => {
  await loadLetters();
  (letters.firstElementChild || retry).focus();
});
loadLetters();
