// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

"use strict";

const reveal = document.querySelector("#reveal");
const answer = document.querySelector("#answer");
reveal.addEventListener("click", () => {
  answer.hidden = !answer.hidden;
  reveal.setAttribute("aria-expanded", String(!answer.hidden));
  reveal.textContent = answer.hidden ? "Show answer" : "Hide answer";
});

function selectButton(selected) {
  for (const button of selected.parentElement.children) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
}

const feedback = document.querySelector("#feedback");
for (const choice of document.querySelectorAll(".choices button")) {
  choice.addEventListener("click", () => {
    selectButton(choice);
    const correct = choice.hasAttribute("data-correct");
    feedback.classList.toggle("correct", correct);
    feedback.textContent = correct
      ? "Correct! U+0041 is one example."
      : "Try again. Look at the numbers on the flashcard.";
  });
}

const letters = document.querySelector("#letters");
const note = document.querySelector("#note");

async function loadLetters() {
  const response = await fetch("./Буквы-Ӏ.json");
  if (!response.ok) throw new Error("Missing character list");
  const items = await response.json();
  if (!Array.isArray(items) || !items.length || !items.every(item =>
    item && typeof item.letter === "string" && [...item.letter].length === 1 &&
    [item.script, item.name, item.note].every(value => typeof value === "string")
  )) throw new Error("Invalid character list");

  // Keep the content file declarative. All supplied strings are displayed as text.
  for (const item of items) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", item.name);
    const glyph = document.createElement("b");
    glyph.textContent = item.letter;
    button.append(glyph, item.script);
    button.addEventListener("click", () => {
      selectButton(button);
      const hex = item.letter.codePointAt(0).toString(16).toUpperCase();
      document.querySelector("#point").textContent = "U+" + hex.padStart(4, "0");
      document.querySelector("#name").textContent = item.name;
      note.textContent = item.note;
    });
    letters.append(button);
  }
  letters.firstElementChild.click();
}

loadLetters().catch(() => {
  note.textContent = "The character list could not be loaded. Check the local JSON file and reload.";
});
